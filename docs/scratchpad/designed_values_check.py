"""Does the module for lenses of designed values give the numbers already on record? (2026-12-28;
step 1 of docs/plans/designed-value-lenses.md.)

Read-only: it builds no lens and writes only its own two result files. On one capture it plans a
build as the route would (services/lenses/designed_values.py `plan_build`: the items, the values,
the folds), fits and scores every layer with the module's own `fit_layer` and `score_layer`, and
compares, layer by layer:

- mass-mean on every designed axis with the calculation made before the plan
  (docs/scratchpad/lens_linear_reads.py, its JSON): held-out kappa, to four decimals;
- logistic regression on the label with that calculation, and with the ceiling stored in a
  lens's validation of the same capture (kappa, accuracy, worst fold and AMI, all four).

Run from backend/src:
    PYTHONPATH=. ../../.venv/bin/python ../../docs/scratchpad/designed_values_check.py SESSION LENS CALCULATION_JSON OUT_STEM
LENS is a validated lens of the capture built with the usual seed and folds: its stored ceiling
is the line to equal.
"""
import json
import sys
import time
from typing import Any, Dict, List

import numpy as np

WORKERS = 2
CALCULATED = {"mass_mean": "mass-mean, each value against the rest", "logistic": "logistic regression"}


def run_layer(states: np.ndarray, codes: np.ndarray, folds: List[np.ndarray], axis: str, n_values: int,
              method: str, seed: int) -> Dict[str, Any]:
    from services.lenses.designed_values import fit_layer, score_layer

    started = time.time()
    fitted = fit_layer(states, codes, folds, n_values, method, seed)
    entry = score_layer(fitted["answers"], codes, folds, axis, n_values, {axis: codes})
    return {"scores": entry["heldout"][axis], "answers": fitted["answers"], "seconds": time.time() - started}


def main(session: str, lens: str, calculation: str, stem: str) -> None:
    from joblib import Parallel, delayed

    from services.lenses.data import load_states
    from services.lenses.designed_values import DesignedValuesParams, plan_build
    from services.lenses.flows import axes_of_items
    from services.lenses.store import lens_dir

    started = time.time()
    with open(calculation, encoding="utf-8") as f:
        calculated = json.load(f)
    stored = json.loads((lens_dir(session, lens) / "validation.json").read_text())
    first = plan_build(DesignedValuesParams(session_id=session, name="check", method="mass_mean"))
    axes = [axis for axis, values in axes_of_items(first.shown).items() if len(values) >= 2]
    states = load_states(session, [r.probe_id for r in first.items])
    layers = sorted(states)
    result: Dict[str, Any] = {"session": session, "items": len(first.items), "layers": layers, "folds": first.folding,
                              "lens": lens, "runs": []}
    lines = [f"{session}: {len(first.items)} items, {len(layers)} layers, folds: {first.folding['kind']}", ""]
    for axis, method in [(axis, "mass_mean") for axis in axes] + [("label", "logistic")]:
        plan = plan_build(DesignedValuesParams(session_id=session, name="check", axis=axis, method=method))
        assert [r.probe_id for r in plan.items] == [r.probe_id for r in first.items], "every axis takes the same items here"
        done = Parallel(n_jobs=WORKERS, backend="loky")(
            delayed(run_layer)(states[layer], plan.codes, plan.folds, axis, len(plan.values), method, 42) for layer in layers)
        kappa = [run["scores"]["kappa"] for run in done]
        answers = np.stack([run["answers"] for run in done], axis=1)
        moves = round(float((answers[:, 1:] != answers[:, :-1]).sum(axis=1).mean()), 2)
        before = calculated["axes"][axis]["methods"][CALCULATED[method]]
        equal = int(sum(abs(a - b) < 5e-5 for a, b in zip(kappa, before["kappa"])))
        run: Dict[str, Any] = {
            "axis": axis, "method": method, "values": plan.values, "kappa": kappa,
            "mean_kappa": round(float(np.mean(kappa)), 3), "best": {"layer": layers[int(np.argmax(kappa))], "kappa": max(kappa)},
            "moves_per_item": moves, "seconds": round(sum(r["seconds"] for r in done), 1),
            "calculation": {"mean_kappa": before["mean_kappa"], "layers_equal": equal, "of": len(layers),
                            "moves_per_item": before["held_out_answers"]["moves_per_item"]}}
        line = (f"{method} on '{axis}' ({len(plan.values)} values): mean kappa {run['mean_kappa']:.3f} "
                f"(the calculation: {before['mean_kappa']:.3f}), equal at {equal} of {len(layers)} layers; best "
                f"{run['best']['kappa']:.3f} at L{run['best']['layer']}; an answer moves {moves} times "
                f"(the calculation: {before['held_out_answers']['moves_per_item']}); {run['seconds']} s of fits")
        if method == "logistic":
            ceiling = [stored["comparison"][str(layer)]["ceiling"] for layer in layers]
            whole = int(sum(run_["scores"] == top for run_, top in zip(done, ceiling)))
            run["ceiling"] = {"lens": lens, "mean_kappa": round(float(np.mean([top["kappa"] for top in ceiling])), 3),
                              "layers_equal_on_all_four_scores": whole, "of": len(layers)}
            line += (f"\n  and the ceiling stored in {lens}'s validation (mean kappa {run['ceiling']['mean_kappa']:.3f}): "
                     f"kappa, accuracy, worst fold and AMI all equal at {whole} of {len(layers)} layers")
        result["runs"].append(run)
        lines.append(line)
    result["wall_seconds"] = round(time.time() - started, 1)
    lines += ["", f"wall {result['wall_seconds']} s with {WORKERS} workers"]
    with open(f"{stem}.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=1)
    with open(f"{stem}.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main(*sys.argv[1:5])
