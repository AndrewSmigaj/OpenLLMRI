"""Which lens reads which part of a capture, and can that be told in advance? (2026-12-28)

Reads `lens_ensemble.py`'s two result files (RESULT.json and RESULT_items.npz) and asks:

A. Per layer: a plain read of raw space (the nearest training items' values), a lens picked per
   layer by its fit to its training items, and whether the layer's shape (the variance 50
   components keep, its effective dimensions) goes with PCA or UMAP reading better.
B. Per designed value: how often each lens reads its held-out items right, by layer (the chart).
C. A selector: for each held-out item, pick one lens's answer from what is known without the
   item's value (how clearly it landed in each lens's node, that node's purity and size, how many
   lenses agree, how far out it sits in raw space, its neighbourhood's local dimension). A rule
   (the purest node), a small decision tree and boosted trees, each tested on folds of items it
   never saw. Slightly optimistic: a training item's node purity was worked out with the test
   items' values among that node's members.
D. Where two lenses that differ in one choice disagree (PCA or UMAP under one grouping; two
   groupings in one space): which is right, by value and by layer, and whether a small tree can
   tell from the item's place in raw space.

E. What each value's held-out items are read as; how pure each answer is; the items no lens reads
   right; and, with a lens's `items.parquet`, the set's other attributes against the commonest
   answer (the node that takes in other values' items).

    .venv/bin/python docs/scratchpad/lens_regions.py RESULT.json CHART.png [a lens's items.parquet]
"""
import json
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
from sklearn.ensemble import HistGradientBoostingClassifier  # noqa: E402
from sklearn.metrics import cohen_kappa_score  # noqa: E402
from sklearn.tree import DecisionTreeClassifier, export_text  # noqa: E402

BANDS = (("L0-3", 0, 4), ("L4-8", 4, 9), ("L9-14", 9, 15), ("L15-18", 15, 19), ("L19-23", 19, 24))


def kind(name: str) -> tuple:
    return ("PCA" if "pca" in name else "UMAP",
            "Spectral" if "spectral" in name else "K-means" if "kmeans" in name else "Ward")


def main(source: str, chart: str, items: str = "") -> None:
    summary = json.load(open(source))
    z = np.load(source.rsplit(".", 1)[0] + "_items.npz")
    truth, fold, pred = z["truth"], z["fold"], z["pred"]  # pred: [layers, lenses, items]
    names, values, layers = [str(n) for n in z["lenses"]], [str(v) for v in z["values"]], z["layers"]
    L, M, N = pred.shape
    kinds = [kind(name) for name in names]
    short = [f"{r}, {g}" for r, g in kinds]
    right = pred == truth[None, None, :]
    rows = [summary["layers"][str(layer)] for layer in layers]

    def per_layer(picked: np.ndarray) -> np.ndarray:  # kappa at each layer of [layers, items] answers
        return np.array([cohen_kappa_score(truth, picked[li]) for li in range(L)])

    single = np.stack([per_layer(pred[:, m, :]) for m in range(M)])
    best_fixed = int(single.mean(axis=1).argmax())

    # A. per layer
    print("A. per layer (held-out kappa, mean over the layers)")
    for label, key in (("a plain read of raw space (nearest items)", "raw_nearest"), ("a lens picked per layer by its training fit", "picked_by_fit"),
                       ("the ceiling", "ceiling")):
        v = np.array([r[key] for r in rows])
        print(f"   {label:46s} {v.mean():.3f}  (best {v.max():.3f})")
    print(f"   {'the best single lens (' + short[best_fixed] + ')':46s} {single[best_fixed].mean():.3f}")
    pca = single[[m for m in range(M) if kinds[m][0] == "PCA"]].mean(axis=0)
    umap = single[[m for m in range(M) if kinds[m][0] == "UMAP"]].mean(axis=0)
    for label, key in (("the variance 50 components keep", "pca50"), ("effective dimensions", "participation")):
        v = np.array([r[key] for r in rows])
        print(f"   {label}: {v.min():.2f} to {v.max():.2f}; its correlation over layers with PCA minus UMAP: {np.corrcoef(v[4:], (pca - umap)[4:])[0, 1]:+.2f} (L4 on)")
    print("   PCA minus UMAP by band:", "  ".join(f"{b} {float((pca - umap)[a:c].mean()):+.3f}" for b, a, c in BANDS))

    # B. per designed value
    print("\nB. share of each value's held-out items read right, by band")
    recall = np.stack([[[right[li, m, truth == v].mean() for li in range(L)] for m in range(M)] for v in range(len(values))])
    print(f"   {'':22s}" + "".join(f"{b:>8s}" for b, _, _ in BANDS[1:]))
    for v, value in enumerate(values):
        for m in range(M):
            print(f"   {value:9s} {short[m]:14s}" + "".join(f"{recall[v, m, a:c].mean():8.2f}" for _, a, c in BANDS[1:]))
    fig, axes = plt.subplots(len(values), 1, figsize=(11, 1.55 * len(values) + 0.9), dpi=150, sharex=True)
    for v, ax in enumerate(axes):
        image = ax.imshow(recall[v], aspect="auto", cmap="Blues", vmin=0, vmax=1)
        ax.set_yticks(range(M), short, fontsize=7.5)
        ax.set_title(f"{values[v]}: share of its held-out items read as {values[v]}", fontsize=9, loc="left", pad=3)
        ax.tick_params(length=0)
        for side in ax.spines.values():
            side.set_visible(False)
    axes[-1].set_xticks(range(L), [f"L{layer}" for layer in layers], fontsize=7.5)
    fig.colorbar(image, ax=axes, fraction=0.02, pad=0.015, label="share read right")
    ks = sorted({k for found in summary["k"].values() for k in found})
    fig.suptitle(f"Which lens reads which sense, layer by layer (held out, {'k ' + str(ks[0]) if len(ks) == 1 else 'each lens at its own k per layer'}, {N} items)", fontsize=10.5,
                 x=0.01, y=0.93, ha="left")
    fig.savefig(chart, bbox_inches="tight")
    print("   chart:", chart)

    # C. a selector
    flat = lambda a: a.reshape(-1)  # noqa: E731  [layers, items] to rows, layer by layer
    agree = (pred[:, :, None, :] == pred[:, None, :, :]).sum(axis=2) - 1
    ordered = np.sort(pred, axis=1)
    distinct = 1 + (ordered[:, 1:, :] != ordered[:, :-1, :]).sum(axis=1)
    columns = {"layer": flat(np.repeat(np.arange(L)[:, None], N, axis=1)), "how far out": flat(z["far"]),
               "local dimension": flat(z["dim"]), "different answers": flat(distinct)}
    for m in range(M):
        for label, array in (("vote share", z["share"]), ("node purity", z["purity"]), ("node size", z["size"]), ("lenses agreeing", agree)):
            columns[f"{short[m]}: {label}"] = flat(array[:, m, :])
    X, feature_names = np.column_stack(list(columns.values())), list(columns)
    fold_rows, right_rows = np.tile(fold, L), right.transpose(1, 0, 2).reshape(M, -1)
    pred_rows = pred.transpose(1, 0, 2).reshape(M, -1)

    def learned(make) -> np.ndarray:
        choice = np.zeros(L * N, dtype=int)
        for held in np.unique(fold):
            train, test = fold_rows != held, fold_rows == held
            chance = np.column_stack([make().fit(X[train], right_rows[m][train]).predict_proba(X[test])[:, 1] for m in range(M)])
            choice[test] = chance.argmax(axis=1)
        return choice

    purest = np.column_stack([flat(z["purity"][:, m, :]) + 1e-3 * flat(z["share"][:, m, :]) for m in range(M)]).argmax(axis=1)
    selectors = {
        f"always {short[best_fixed]}": np.full(L * N, best_fixed),
        "the purest node (a rule)": purest,
        "a decision tree (depth 4)": learned(lambda: DecisionTreeClassifier(max_depth=4, min_samples_leaf=50, random_state=0)),
        "boosted trees": learned(lambda: HistGradientBoostingClassifier(max_depth=4, max_iter=150, learning_rate=0.06, random_state=0)),
    }
    print("\nC. one lens's answer picked for each held-out item")
    print(f"   {'':34s} mean kappa   right, L4 on   layers above {short[best_fixed]}")
    for label, choice in selectors.items():
        picked = pred_rows[choice, np.arange(L * N)].reshape(L, N)
        k = per_layer(picked)
        print(f"   {label:34s} {k.mean():.3f}        {(picked == truth)[4:].mean():.3f}          {int((k > single[best_fixed]).sum())}/{L}")
        if label != f"always {short[best_fixed]}":
            print(f"   {'':34s} it picks: " + ", ".join(f"{short[m]} {np.mean(choice == m):.0%}" for m in range(M)))
    print(f"   {'at least one lens right':34s}              {right.any(axis=1)[4:].mean():.3f}")
    weight = np.mean([DecisionTreeClassifier(max_depth=4, min_samples_leaf=50, random_state=0).fit(X, right_rows[m]).feature_importances_
                      for m in range(M)], axis=0)
    print("   what the trees split on (share of their gain):", "; ".join(f"{feature_names[i]} {weight[i]:.2f}" for i in np.argsort(-weight)[:7]))

    # D. where two lenses that differ in one choice disagree
    print("\nD. two lenses that differ in one choice: when only one is right, which")
    place = np.column_stack([columns["layer"], columns["how far out"], columns["local dimension"]])
    value_rows = np.tile(truth, L)
    index = {k: m for m, k in enumerate(kinds)}
    pairs = [(f"PCA against UMAP (both {g})", ("PCA", g), ("UMAP", g)) for g in ("Ward", "Spectral", "K-means")] \
        + [(f"K-means against Ward (both {r})", (r, "K-means"), (r, "Ward")) for r in ("PCA", "UMAP")] \
        + [(f"Spectral against Ward (both {r})", (r, "Spectral"), (r, "Ward")) for r in ("PCA", "UMAP")]
    contrasts = [(label, index[a], index[b]) for label, a, b in pairs if a in index and b in index]  # the kinds this run has
    for label, a, b in contrasts:
        only = right_rows[a] != right_rows[b]
        first = right_rows[a][only]
        by_value = "  ".join(f"{values[v]} {first[value_rows[only] == v].mean():.2f}" for v in range(len(values)))
        by_band = "  ".join(f"{name} {first[(columns['layer'][only] >= lo) & (columns['layer'][only] < hi)].mean():.2f}" for name, lo, hi in BANDS[1:])
        scores = []
        for with_value in (False, True):
            features = np.column_stack([place, np.eye(len(values))[value_rows]]) if with_value else place
            hit = np.zeros(int(only.sum()), dtype=bool)
            for held in np.unique(fold):
                train, test = fold_rows[only] != held, fold_rows[only] == held
                tree = DecisionTreeClassifier(max_depth=3, min_samples_leaf=40, random_state=0).fit(features[only][train], first[train])
                hit[test] = tree.predict(features[only][test]) == first[test]
            scores.append(hit.mean())
        print(f"   {label}: disagree on {only.mean():.0%} of items; the first is the right one in {first.mean():.2f}")
        print(f"      by value: {by_value}\n      by band:  {by_band}")
        print(f"      a tree told which: from the item's place in raw space {scores[0]:.2f}, with its value {scores[1]:.2f} (always the commoner: {max(first.mean(), 1 - first.mean()):.2f})")
    if ("PCA", "K-means") in index and ("UMAP", "Spectral") in index:
        a, b = index[("PCA", "K-means")], index[("UMAP", "Spectral")]
        only = right_rows[a] != right_rows[b]
        features = np.column_stack([place, np.eye(len(values))[value_rows]])
        tree = DecisionTreeClassifier(max_depth=3, min_samples_leaf=60, random_state=0).fit(features[only], right_rows[a][only])
        print("\n   the tree for PCA with K-means (class True) against UMAP with spectral groups, where only one is right:")
        print("   " + export_text(tree, feature_names=["layer", "how far out", "local dimension"] + [f"is {v}" for v in values]).replace("\n", "\n   "))


    # E. what is read as what
    print("\nE. what each value's held-out items are read as (the lenses pooled; rows: the item's value)")
    for name, lo, hi in (("L4-14", 4, 15), ("L15-23", 15, 24)):
        part = pred[lo:hi]
        truths = np.broadcast_to(truth, part.shape)
        print(f"   {name}, read as:  " + "".join(f"{v:>10s}" for v in values))
        for v in range(len(values)):
            print(f"   {values[v]:>16s}  " + "".join(f"{(part[..., truth == v] == w).mean():10.2f}" for w in range(len(values))))
        print(f"   {'share of answers':>16s}  " + "".join(f"{(part == w).mean():10.2f}" for w in range(len(values))))
        print(f"   {'of them, right':>16s}  " + "".join(f"{(truths[part == w] == w).mean():10.2f}" for w in range(len(values))))
    raw = z["raw_pred"][4:]
    print("   the plain read of raw space, L4 on, share of each value read right: "
          + "  ".join(f"{values[v]} {(raw[:, truth == v] == v).mean():.2f}" for v in range(len(values))))
    count = right[4:].sum(axis=1)
    for label, mask in (("no lens right", count == 0), ("some lenses right", (count > 0) & (count < M)), ("every lens right", count == M)):
        print(f"   {label}: {mask.mean():.2f} of items (L4 on); how far out {z['far'][4:][mask].mean():.2f}; local dimension "
              f"{z['dim'][4:][mask].mean():.1f}; by value " + "  ".join(f"{values[v]} {mask[:, truth == v].mean():.2f}" for v in range(len(values))))
    if items:
        import pandas as pd

        table = pd.read_parquet(items)
        assert list(table["probe_id"]) == [str(x) for x in z["probe_ids"]], "other items"
        common = int(np.bincount(pred[4:15].ravel()).argmax())
        table["value"] = [values[v] for v in truth]
        table["as_common"] = (pred[4:15] == common).mean(axis=(0, 1))
        table["raw_as_common"] = (z["raw_pred"][4:15] == common).mean(axis=0)
        table["right"] = right[4:15].mean(axis=(0, 1))
        designed = [json.loads(c) for c in table["categories_json"]]
        for axis in sorted({key for c in designed for key in c} - {summary["axis"]}):
            table[axis] = [c.get(axis) for c in designed]
            if not 1 < table[axis].nunique() <= 6:
                continue
            other = table[truth != common]
            print(f"\n   items that are not {values[common]}: how often read as {values[common]} (L4-14, the lenses), by {axis}")
            print("   " + pd.crosstab(other["value"], other[axis], values=other["as_common"], aggfunc="mean", margins=True).round(2).to_string().replace("\n", "\n   "))
            print("   the same in the plain read of raw space: " + "  ".join(f"{k} {g:.2f}" for k, g in other.groupby(axis)["raw_as_common"].mean().items()))
            print(f"   share read right by {axis} (every value): " + "  ".join(f"{k} {g:.2f}" for k, g in table.groupby(axis)["right"].mean().items()))
        text = "input_text"
        for value in [values[v] for v in range(len(values)) if v != common]:
            group = table[table["value"] == value].sort_values("as_common")
            print(f"\n   {value}: never read as {values[common]}")
            for sentence in group[text].head(3):
                print("      " + sentence[:120])
            print(f"   {value}: nearly always read as {values[common]}")
            for sentence in group[text].tail(3):
                print("      " + sentence[:120])


if __name__ == "__main__":
    main(*sys.argv[1:4])
