"""The table and the chart for `lens_ensemble.py`'s result file (2026-12-28).

    .venv/bin/python docs/scratchpad/lens_ensemble_report.py RESULT.json CHART.png [stem to drop from names]
"""
import json
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402

HOWS = ("plain", "by lens", "by node", "soft")


def main(source: str, chart: str, stem: str = "") -> None:
    d = json.load(open(source))
    rows, names = d["layers"], d["lenses"]
    layers = sorted(rows, key=int)

    def col(read):  # one number per layer
        return np.array([read(rows[layer]) for layer in layers])

    single = {name: col(lambda r, name=name: r["single"][name]) for name in names}
    best = np.max(np.stack(list(single.values())), axis=0)
    lines = {f"single  {name.replace(stem, '')}": values for name, values in single.items()}
    for group in d["groups"]:
        for how in HOWS:
            lines[f"vote of {group}, {how}"] = col(lambda r, group=group, how=how: r["vote"][group][how])
    lines["consensus lens"] = col(lambda r: r["consensus_lens"])
    lines["ceiling (logistic regression)"] = col(lambda r: r["ceiling"])
    lines["best single at each layer (picked after the fact)"] = best

    print("layers matching the stored validations:", d["layers_matching_the_stored_validation"], "of", len(layers))
    print(f'{"held-out kappa on " + d["axis"]:52s} best   at   mean  L4-8  L19-23  above the best single: layers, mean gap')
    for label, v in lines.items():
        gap = v - best
        print(f"{label:52s} {v.max():.3f}  L{layers[int(v.argmax())]:>2s}  {v.mean():.3f}  {v[4:9].mean():.3f}  {v[19:24].mean():.3f}"
              f"   {int((gap > 0).sum()):2d}/{len(layers)}  {gap.mean():+.3f}")

    def right(key):
        return col(lambda r: r["right"][key])

    for title, part in (("all layers", slice(None)), ("from L4 on", slice(4, None))):
        print(f"share of held-out items right, {title}: every lens {right('every lens')[part].mean():.3f} | "
              f"best single {right('best single')[part].mean():.3f} | the vote {right('the vote (soft, all)')[part].mean():.3f} | "
              f"at least one lens {right('at least one')[part].mean():.3f} | two lenses give the same answer "
              f"{col(lambda r: r['same answer'])[part].mean():.3f}")

    x = np.arange(len(layers))
    stack = np.stack(list(single.values()))
    fig, ax = plt.subplots(figsize=(11, 5.2), dpi=150)
    ax.fill_between(x, stack.min(axis=0), stack.max(axis=0), color="#8a8f98", alpha=0.22, linewidth=0,
                    label=f"the {len(names)} single lenses (range)")
    for values in stack:
        ax.plot(x, values, color="#8a8f98", linewidth=0.8, alpha=0.7)
    drawn = [("ceiling (logistic regression)", "#4a4f57", dict(linestyle=":", linewidth=1.6)),
             ("vote of all, soft", "#257de0", dict(linewidth=2, marker="o", markersize=3.5)),
             ("consensus lens", "#f47230", dict(linewidth=2, marker="o", markersize=3.5))]
    for label, colour, style in drawn:
        ax.plot(x, lines[label], color=colour, label=label, **style)
        ax.annotate(f"{lines[label][-1]:.2f}", (x[-1], lines[label][-1]), xytext=(6, 0), textcoords="offset points",
                    va="center", fontsize=8, color="#1f2328")
    ax.set_xticks(x, [f"L{layer}" for layer in layers], fontsize=8)
    ax.set_ylim(0, 0.9)
    ax.set_ylabel("held-out κ on the label")
    ax.set_title(f"Six lenses of the tank capture and two ways to combine them ({len(names)} lenses, k 5, 499 items, 5 folds)",
                 fontsize=10.5, loc="left")
    ax.grid(axis="y", color="#d9d6cd", linewidth=0.6)
    ax.set_axisbelow(True)
    for side in ("top", "right"):
        ax.spines[side].set_visible(False)
    ax.legend(loc="lower right", frameon=False, fontsize=8.5)
    fig.tight_layout()
    fig.savefig(chart)
    print("chart:", chart)


if __name__ == "__main__":
    main(*sys.argv[1:4])
