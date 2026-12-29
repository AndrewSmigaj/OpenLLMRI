"""The first lenses of designed values on a capture, beside its lenses with nodes (2026-12-28;
step 5 of docs/plans/designed-value-lenses.md).

Read-only: it builds no lens and writes only its own two result files.

1. Each named lens of designed values, from its own records: what it was fitted on, the seconds
   its fits took, its size on disk, its held-out kappa at every layer; compared, layer by layer,
   with the read-only check made before any such lens was built (designed_values_check.py's JSON)
   and, for logistic regression, with the ceiling stored in each lens with nodes' validation
   (kappa, accuracy, worst fold and AMI, all four).
2. The named lenses with nodes, from their validations: mean held-out kappa over the layers at
   each lens's own k, on every designed axis. A stored ceiling equal to the logistic lens's line
   at every layer says the two were held out on the same folds.
3. With DRAWS above 1: the designed reads again on other draws of the folds (seeds 42, 43, ...),
   with the module's own `plan_build`, `fit_layer` and `score_layer`, to say how far one draw of
   the folds moves a mean. Draw 1 is the built lens's own seed.

Run from backend/src:
    PYTHONPATH=. ../../.venv/bin/python ../../docs/scratchpad/designed_values_first_lenses.py \
        SESSION CHECK_JSON OUT_STEM DRAWS --values LENS,LENS --nodes LENS,LENS
"""
import argparse
import json
import time
from pathlib import Path
from typing import Any, Dict, List

import numpy as np

WORKERS = 2
SCORES = ("kappa", "accuracy", "worst_fold", "ami")


def size_mb(folder: Path) -> float:
    return round(sum(f.stat().st_size for f in folder.rglob("*") if f.is_file()) / 1e6, 1)


def run_layer(states: np.ndarray, codes: np.ndarray, folds: List[np.ndarray], axis: str, n_values: int,
              method: str, seed: int) -> float:
    from services.lenses.designed_values import fit_layer, score_layer

    fitted = fit_layer(states, codes, folds, n_values, method, seed)
    return float(score_layer(fitted["answers"], codes, folds, axis, n_values, {axis: codes})["heldout"][axis]["kappa"])


def main() -> None:
    from services.lenses.store import lens_dir, read_manifest, summary

    parser = argparse.ArgumentParser()
    parser.add_argument("session")
    parser.add_argument("check_json")
    parser.add_argument("stem")
    parser.add_argument("draws", type=int)
    parser.add_argument("--values", required=True)
    parser.add_argument("--nodes", required=True)
    args = parser.parse_args()
    started = time.time()
    with open(args.check_json, encoding="utf-8") as f:
        check = {(run["axis"], run["method"]): run for run in json.load(f)["runs"]}

    def opened(name: str) -> Dict[str, Any]:
        folder = lens_dir(args.session, name)
        manifest = read_manifest(folder)
        return {"folder": folder, "manifest": manifest, "entry": summary(manifest, folder),
                "validation": json.loads((folder / "validation.json").read_text())}

    result: Dict[str, Any] = {"session": args.session, "values": [], "nodes": [], "draws": []}
    lines: List[str] = []

    # 1. the lenses of designed values
    designed = {name: opened(name) for name in args.values.split(",")}
    for name, lens in designed.items():
        v, fitted = lens["validation"], lens["manifest"].fitted_on
        layers = sorted(v["layers"], key=int)
        k = str(len(fitted.values))
        scores = [v["layers"][layer][k]["heldout"][fitted.axis] for layer in layers]
        kappa = [s["kappa"] for s in scores]
        before = check[(fitted.axis, fitted.method)]
        equal = int(sum(abs(a - b) < 5e-5 for a, b in zip(kappa, before["kappa"])))
        best = int(np.argmax(kappa))
        entry = {"lens": name, "axis": fitted.axis, "method": fitted.method, "values": list(fitted.values),
                 "items": lens["entry"]["n_items"], "folds": v["folds"], "kappa": kappa,
                 "mean_kappa": round(float(np.mean(kappa)), 3), "best": {"layer": int(layers[best]), **scores[best]},
                 "check": {"mean_kappa": before["mean_kappa"], "layers_equal": equal, "of": len(layers)},
                 "fit_seconds": lens["manifest"].provenance.seconds, "mb": size_mb(lens["folder"])}
        lens["scores"] = scores
        result["values"].append(entry)
        lines.append(f"{name}: {fitted.method} on '{fitted.axis}' ({len(fitted.values)} values), {entry['items']} items, "
                     f"{v['folds']['kind']}; mean kappa {entry['mean_kappa']:.3f} (the check before any build: "
                     f"{before['mean_kappa']:.3f}), equal at {equal} of {len(layers)} layers; best {kappa[best]:.3f} at "
                     f"L{layers[best]} (accuracy {scores[best]['accuracy']:.3f}); fits {entry['fit_seconds']} s; "
                     f"{entry['mb']} MB")
    lines.append("")

    # 2. the lenses with nodes, on the same items and folds
    logistic = next((lens for lens in designed.values() if lens["manifest"].fitted_on.method == "logistic"
                     and lens["manifest"].fitted_on.axis == "label"), None)
    for name in args.nodes.split(","):
        lens = opened(name)
        v, entry = lens["validation"], lens["entry"]
        layers = sorted(v["layers"], key=int)
        ks = entry["k_per_layer"]
        means = {}
        for axis in v["axes"]:
            row = [v["layers"][layer][str(k)]["heldout"][axis]["kappa"] for layer, k in zip(layers, ks)]
            means[axis] = round(float(np.mean(row)), 3)
        ceiling = [v["comparison"][layer]["ceiling"] for layer in layers]
        same = None
        if logistic is not None:
            same = int(sum(all(abs(top[s] - own[s]) < 5e-5 for s in SCORES) for top, own in zip(ceiling, logistic["scores"])))
        settings = entry["settings"]
        kind = f"{settings['reduction']}, {settings['grouping']}"
        result["nodes"].append({"lens": name, "kind": kind, "items": entry["n_items"], "folds": v["folds"],
                                "k": sorted(set(ks)), "mean_kappa": means,
                                "ceiling_mean_kappa": round(float(np.mean([top["kappa"] for top in ceiling])), 3),
                                "ceiling_equal_to_the_logistic_lens": same, "of": len(layers)})
        lines.append(f"{name}: {kind}, k {sorted(set(ks))}, {entry['n_items']} items, {v['folds']['kind']}; mean kappa "
                     + ", ".join(f"{axis} {mean:.3f}" for axis, mean in means.items())
                     + f"; its stored ceiling equals the logistic lens on all four scores at {same} of {len(layers)} layers")
    lines.append("")

    # 3. other draws of the folds
    if args.draws > 1:
        from joblib import Parallel, delayed

        from services.lenses.data import load_states
        from services.lenses.designed_values import DesignedValuesParams, plan_build

        states = None
        for name, lens in designed.items():
            fitted = lens["manifest"].fitted_on
            means = []
            for draw in range(args.draws):
                seed = fitted.seed + draw
                plan = plan_build(DesignedValuesParams(session_id=args.session, name="draw", axis=fitted.axis,
                                                       method=fitted.method, values=list(fitted.values), seed=seed))
                if states is None:
                    states = load_states(args.session, [r.probe_id for r in plan.items])
                kappa = Parallel(n_jobs=WORKERS, backend="loky")(
                    delayed(run_layer)(states[layer], plan.codes, plan.folds, fitted.axis, len(plan.values),
                                       fitted.method, seed) for layer in sorted(states))
                means.append(round(float(np.mean(kappa)), 3))
            built = next(e for e in result["values"] if e["lens"] == name)["mean_kappa"]
            assert abs(means[0] - built) < 5e-4, f"{name}: draw 1 gives {means[0]}, the built lens {built}"
            result["draws"].append({"lens": name, "seeds": [fitted.seed + d for d in range(args.draws)], "mean_kappa": means,
                                    "mean": round(float(np.mean(means)), 3), "lowest": min(means), "highest": max(means)})
            lines.append(f"{name}: mean kappa over the layers on {args.draws} draws of the folds: "
                         + ", ".join(f"{m:.3f}" for m in means)
                         + f"; mean {np.mean(means):.3f}, {min(means):.3f} to {max(means):.3f} (draw 1 is the built lens)")
        lines.append("")

    result["wall_seconds"] = round(time.time() - started, 1)
    lines.append(f"wall {result['wall_seconds']} s")
    with open(f"{args.stem}.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=1)
    with open(f"{args.stem}.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
