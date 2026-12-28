"""What would a lens made of designed directions read? (2026-12-28; a question before a plan.)

Read-only: it builds nothing and writes only its own result files. On one capture, with the
folds a lens's validation uses, it scores four reads of a designed axis at every layer, each
fitted on a fold's training items and scored on its held-out ones (Cohen's kappa over all
held-out items, as services/lenses/validate.py scores a lens):

- **mass-mean, each value against the rest:** one axis per value, the value's mean minus the mean
  of all the other items; an item's answer is the value whose axis it sits highest on. Each axis
  is scaled as services/lenses/fit.py scales the two-value lens (the value's mean at +1, the
  others' at -1), so with two values the answer is that lens's sign;
- **the same, the rest balanced:** the others' side is the mean of the other values' means, so a
  value with many items does not weigh more;
- **the nearest class mean:** what the two-value lens's sign is, said for many values;
- **logistic regression** on the standardized states (services/lenses/raw.py `ceiling`, the
  model behind a validation's ceiling line), on the axes named with --logistic.

It also reads each model fitted on every item back on those same items (would a lens's own items
simply get their own values?), counts how often an item's answer changes from one layer to the
next (would such a lens have flows?), and times the fits. The logistic line on the label must
equal the stored validation's ceiling: the script counts the layers where it does.

Run from backend/src:
    PYTHONPATH=. ../../.venv/bin/python ../../docs/scratchpad/lens_linear_reads.py SESSION LENS OUT_STEM [--logistic label,...]
LENS gives the items, the site, the seed and the folds; its own held-out line is drawn for scale.
"""
import json
import sys
import time
from typing import Any, Dict, List, Tuple

import numpy as np

WORKERS = 2
MASS_MEAN = ("mass-mean, each value against the rest", "mass-mean, the rest balanced", "nearest class mean")
LOGISTIC = "logistic regression"


def directions(states: np.ndarray, codes: np.ndarray, values: int, balanced: bool) -> Tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Each value's axis (its mean minus the rest's), midpoint and squared length."""
    means = np.stack([states[codes == v].mean(axis=0) for v in range(values)])
    axes, mids = [], []
    for v in range(values):
        rest = np.delete(means, v, axis=0).mean(axis=0) if balanced else states[codes != v].mean(axis=0)
        axes.append(means[v] - rest)
        mids.append((means[v] + rest) / 2)
    axis, mid = np.stack(axes), np.stack(mids)
    return axis, mid, (axis * axis).sum(axis=1)


def positions(states: np.ndarray, axis: np.ndarray, mid: np.ndarray, norm2: np.ndarray) -> np.ndarray:
    """[N, V]: each item's position on every value's axis, 2 (x - mid) . axis / |axis|^2."""
    return 2.0 * (states @ axis.T - (mid * axis).sum(axis=1)) / np.maximum(norm2, 1e-12)


def mass_mean_answers(train: np.ndarray, codes: np.ndarray, test: np.ndarray, values: int) -> Dict[str, np.ndarray]:
    means = np.stack([train[codes == v].mean(axis=0) for v in range(values)])
    return {MASS_MEAN[0]: positions(test, *directions(train, codes, values, False)).argmax(axis=1),
            MASS_MEAN[1]: positions(test, *directions(train, codes, values, True)).argmax(axis=1),
            MASS_MEAN[2]: (test @ means.T - 0.5 * (means * means).sum(axis=1)).argmax(axis=1)}


def layer_run(states: np.ndarray, folds: List[np.ndarray], codes: Dict[str, np.ndarray],
              logistic: List[str], seed: int) -> Dict[str, Any]:
    """One layer: per axis and method, every item's held-out answer and its answer from the
    model fitted on every item; and the seconds the fits took."""
    from services.lenses.raw import ceiling

    n = len(states)
    states = states.astype(np.float64)
    out: Dict[str, Any] = {"seconds": {"mass-mean": 0.0, LOGISTIC: 0.0}, "axes": {}}
    for axis, truth in codes.items():
        values = int(truth.max()) + 1
        methods = list(MASS_MEAN) + ([LOGISTIC] if axis in logistic else [])
        held = {method: np.full(n, -1) for method in methods}
        for test in folds:
            train = np.setdiff1d(np.arange(n), test)
            started = time.time()
            for method, answer in mass_mean_answers(states[train], truth[train], states[test], values).items():
                held[method][test] = answer
            out["seconds"]["mass-mean"] += time.time() - started
            if axis in logistic:
                started = time.time()
                held[LOGISTIC][test] = ceiling(states[train], truth[train], states[test], seed)
                out["seconds"][LOGISTIC] += time.time() - started
        own = mass_mean_answers(states, truth, states, values)
        if axis in logistic:
            started = time.time()
            own[LOGISTIC] = ceiling(states, truth, states, seed)
            out["seconds"][LOGISTIC] += time.time() - started
        out["axes"][axis] = {"held": held, "own": own}
    return out


def changes(answers: np.ndarray) -> Dict[str, float]:
    """[N, L] answers: how often an item's answer moves between consecutive layers."""
    moved = answers[:, 1:] != answers[:, :-1]
    return {"moves_per_item": round(float(moved.sum(axis=1).mean()), 2),
            "items_that_never_move": round(float((~moved.any(axis=1)).mean()), 3),
            "share_of_steps_moved": round(float(moved.mean()), 3)}


def main(session: str, name: str, stem: str, logistic: List[str]) -> None:
    from joblib import Parallel, delayed
    from sklearn.metrics import cohen_kappa_score

    from services.lenses.data import load_states
    from services.lenses.flows import axes_of
    from services.lenses.store import lens_dir, read_manifest, resolve_holdout
    from services.lenses.validate import axis_codes, make_folds
    from services.lenses.view import open_lens

    started = time.time()
    view, folder = open_lens(session, name), lens_dir(session, name)
    manifest = read_manifest(folder)
    axes = {axis: found for axis, found in axes_of(view).items() if len(found) >= 2}
    codes = axis_codes(view.items, axes)
    for axis, truth in codes.items():
        assert (truth >= 0).all(), f"{axis}: items without a value"
    design = resolve_holdout(folder, manifest, None, None)
    folds, folding = make_folds(view.items, design.family_field, 5, manifest.settings.seed,
                                design.whole_families, design.max_folds)
    stored = json.loads((folder / "validation.json").read_text())
    ks = json.loads((folder / str(view.version) / "version.json").read_text())["k_per_layer"]
    states = load_states(session, [item["probe_id"] for item in view.items], manifest.site.source,
                         manifest.site.token_position)
    done = Parallel(n_jobs=WORKERS, backend="loky")(
        delayed(layer_run)(states[layer], folds, codes, logistic, manifest.settings.seed) for layer in view.layers)

    result: Dict[str, Any] = {
        "session": session, "items": len(view.items), "layers": view.layers, "folds": folding,
        "site": manifest.site.model_dump(), "seed": manifest.settings.seed, "axes": {},
        "seconds": {key: round(sum(run["seconds"][key] for run in done), 1) for key in ("mass-mean", LOGISTIC)},
        "fits_per_layer": {"mass-mean": (len(folds) + 1) * len(codes), LOGISTIC: (len(folds) + 1) * len(logistic)}}
    for axis, truth in codes.items():
        methods = list(done[0]["axes"][axis]["held"])
        entry: Dict[str, Any] = {"values": axes[axis], "methods": {}}
        for method in methods:
            held = np.stack([run["axes"][axis]["held"][method] for run in done], axis=1)
            own = np.stack([run["axes"][axis]["own"][method] for run in done], axis=1)
            kappa = [round(float(cohen_kappa_score(truth, held[:, li])), 4) for li in range(len(view.layers))]
            entry["methods"][method] = {
                "kappa": kappa, "mean_kappa": round(float(np.mean(kappa)), 3),
                "best": {"layer": view.layers[int(np.argmax(kappa))], "kappa": max(kappa)},
                "own_items_accuracy": [round(float((own[:, li] == truth).mean()), 4) for li in range(len(view.layers))],
                "held_out_answers": changes(held), "own_answers": changes(own)}
        entry["truth_never_moves"] = True  # an item's designed value is the same at every layer
        result["axes"][axis] = entry
    lens_line = [stored["layers"][str(layer)].get(str(k), {}).get("heldout", {}).get("label", {}).get("kappa")
                 for layer, k in zip(view.layers, ks)]
    result["lens"] = {"name": name, "kappa": lens_line,
                      "mean_kappa": round(float(np.mean([v for v in lens_line if v is not None])), 3)}
    if "label" in logistic:
        ceiling_line = [stored["comparison"][str(layer)]["ceiling"]["kappa"] for layer in view.layers]
        mine = result["axes"]["label"]["methods"][LOGISTIC]["kappa"]
        result["ceiling_check"] = {"layers_equal": int(sum(abs(a - b) < 5e-5 for a, b in zip(mine, ceiling_line))),
                                   "of": len(view.layers), "stored_mean": round(float(np.mean(ceiling_line)), 3)}
    result["wall_seconds"] = round(time.time() - started, 1)
    with open(f"{stem}.json", "w", encoding="utf-8") as f:
        json.dump(result, f, indent=1)

    lines = [f"{session}: {len(view.items)} items, {len(view.layers)} layers, folds: {folding['kind']}",
             f"the lens drawn for scale: {name}, held-out kappa on the label {result['lens']['mean_kappa']} (mean over layers)", ""]
    for axis, entry in result["axes"].items():
        lines.append(f"axis '{axis}' ({len(entry['values'])} values: {', '.join(entry['values'])})")
        lines.append(f"  {'read':<42}{'mean kappa':>11}{'best (layer)':>15}{'own items right':>17}{'moves per item, held out / own':>33}")
        for method, found in entry["methods"].items():
            own_right = float(np.mean(found["own_items_accuracy"]))
            lines.append(f"  {method:<42}{found['mean_kappa']:>11.3f}{found['best']['kappa']:>9.3f} (L{found['best']['layer']})"
                         f"{own_right:>15.3f}{found['held_out_answers']['moves_per_item']:>20.2f} / {found['own_answers']['moves_per_item']:.2f}")
        lines.append("")
    if "ceiling_check" in result:
        check = result["ceiling_check"]
        lines.append(f"logistic regression on the label equals the stored ceiling at {check['layers_equal']} of {check['of']} layers "
                     f"(stored mean {check['stored_mean']})")
    lines.append(f"seconds for all layers: mass-mean {result['seconds']['mass-mean']} ({result['fits_per_layer']['mass-mean']} fits a layer, "
                 f"three reads each), logistic regression {result['seconds'][LOGISTIC]} ({result['fits_per_layer'][LOGISTIC]} fits a layer); "
                 f"wall {result['wall_seconds']} with {WORKERS} workers")
    with open(f"{stem}.txt", "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines))
    chart(result, f"{stem}.png")


def chart(result: Dict[str, Any], path: str) -> None:
    """Held-out kappa on the label at every layer: the designed reads and one lens with nodes."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    layers, found = result["layers"], result["axes"]["label"]["methods"]
    drawn = [(LOGISTIC, "#257de0", "-"), (MASS_MEAN[0], "#c2570c", "-"), (MASS_MEAN[2], "#7a4bc4", "--")]
    fig, ax = plt.subplots(figsize=(8.6, 3.9), dpi=160)
    ends: List[Tuple[float, str, str]] = []
    for method, colour, style in drawn:
        if method not in found:
            continue
        ax.plot(layers, found[method]["kappa"], color=colour, lw=2, ls=style, marker="o", ms=3)
        ends.append((found[method]["kappa"][-1], f"{method} ({found[method]['mean_kappa']:.2f})", colour))
    lens = result["lens"]
    ax.plot(layers, [np.nan if v is None else v for v in lens["kappa"]], color="#7b828c", lw=2, ls=":", marker="o", ms=3)
    ends.append((lens["kappa"][-1] or 0.0, f"{lens['name']}, a lens with nodes ({lens['mean_kappa']:.2f})", "#4d5560"))
    ends.sort()
    placed = -1.0
    for value, text, colour in ends:  # labels at the lines' ends, kept apart
        placed = max(value, placed + 0.055)
        ax.text(layers[-1] + 0.4, placed, text, va="center", fontsize=7.5, color="#1f2328")
        ax.plot([layers[-1] + 0.1, layers[-1] + 0.35], [value, placed], color=colour, lw=1)
    ax.set_xlim(layers[0] - 0.5, layers[-1] + 12.5)
    ax.set_ylim(0, 1)
    ax.set_xticks(layers[::2])
    ax.set_xlabel("layer", fontsize=8)
    ax.set_ylabel("held-out kappa on the label", fontsize=8)
    ax.tick_params(labelsize=7.5)
    ax.grid(axis="y", color="#e6e8eb", lw=0.6)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    ax.set_title(f"Designed reads of the label, held out ({result['items']} items; mean over layers in brackets)",
                 fontsize=9, loc="left")
    fig.tight_layout()
    fig.savefig(path)


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    wanted = ["label"]
    if "--logistic" in sys.argv:
        wanted = [a for a in sys.argv[sys.argv.index("--logistic") + 1].split(",") if a]
        args = [a for a in args if a != sys.argv[sys.argv.index("--logistic") + 1]]
    main(args[0], args[1], args[2], wanted)
