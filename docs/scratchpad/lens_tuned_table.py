"""The six kinds of tank lens, each searched per layer, on test items the search never saw.

Read-only. Reads each `<lens>-tuned/search.json` (the /cluster skill's OP-L7) and prints, per kind:
the tuned lens's test kappa and its source lens's (untuned, k as built) on the same test items,
over every draw the search made, with raw space's lines and the ceiling beside them.

A third line asks what a search across the kinds would give: at each layer the kind whose winner
scored best on the selection folds (the search's own measure, held-out AMI), scored on the test
items. With a chart path as the first argument after the folder, it draws the table.

Run:  .venv/bin/python docs/scratchpad/lens_tuned_table.py data/lake/session_1434a9be/lenses \
          docs/scratchpad/lens_tuned_table_tank.png \
          tank-k5-n15 tank-k5-n15-spectral tank-k5-n15-kmeans tank-k5-pca50 tank-k5-pca50-spectral tank-k5-pca50-kmeans
"""
import json
import sys
from pathlib import Path

import numpy as np


def main() -> None:
    folder, chart, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
    first, table, drawn = {}, {}, {}
    print("mean test kappa over the layers; tuned and untuned are scored on the same test items of each draw")
    print(f'{"searched from":26s} draws   tuned (lowest..highest draw)   untuned (lowest..highest)   gain   layers gained (draw 1)   raw Ward  raw spectral  ceiling')
    for name in names:
        search = json.loads((folder / f"{name}-tuned" / "search.json").read_text())
        tuned, source, lines = [], [], {"raw_ward": [], "raw_spectral": [], "ceiling": []}
        for draw in search["draws"]:
            winners = sorted(draw["winners"], key=lambda w: w["layer"])
            tuned.append([w["test"]["kappa"] for w in winners])
            source.append([b["kappa"] for b in draw["baseline"]])
            for key in lines:
                lines[key].append([c[key]["kappa"] for c in draw["comparison"]])
        tuned, source = np.array(tuned), np.array(source)
        per_draw_t, per_draw_s = tuned.mean(1), source.mean(1)
        first[name], table[name], drawn[name] = tuned[0], search, (per_draw_s, per_draw_t)
        ceiling = float(np.mean(lines["ceiling"]))
        print(f'{name:26s} {len(tuned):3d}     {per_draw_t.mean():.3f} ({per_draw_t.min():.3f}..{per_draw_t.max():.3f})          '
              f'{per_draw_s.mean():.3f} ({per_draw_s.min():.3f}..{per_draw_s.max():.3f})      {per_draw_t.mean() - per_draw_s.mean():+.3f}   '
              f'{int((tuned[0] > source[0]).sum()):2d} of {tuned.shape[1]}                 '
              + "     ".join(f"{np.mean(lines[key]):.3f}" for key in lines))
    stack = np.stack([first[name] for name in names])
    print("\ndraw 1 (the same 100 test items for every kind):")
    print("   best tuned kind at each layer, mean over the layers: %.3f; a layer's best kind: " % stack.max(0).mean()
          + ", ".join(f"{name} {int((stack.argmax(0) == i).sum())}" for i, name in enumerate(names)))
    picked = []
    for layer in range(stack.shape[1]):
        scores = [sorted(table[name]["draws"][0]["winners"], key=lambda w: w["layer"])[layer]["selection"]["ami"] for name in names]
        picked.append(int(np.argmax(scores)))
    print("   the kind picked at each layer by its selection score (no test items seen): %.3f; picked: " % np.mean([stack[kind, layer] for layer, kind in enumerate(picked)])
          + ", ".join(f"{name} {picked.count(i)}" for i, name in enumerate(names)))
    print("   best single tuned kind: %.3f; best single untuned kind: %.3f" % (stack.mean(1).max(), max(drawn[name][0][0] for name in names)))
    print("   best layer of each: " + ", ".join(f"{name} {first[name].max():.3f} (L{int(first[name].argmax())})" for name in names))
    print("\nwhat each search chose (L0 to L23):")
    for name in names:
        winners = sorted(table[name]["winners"], key=lambda w: w["layer"])
        settings = [" ".join(str(v) for key, v in sorted(w["settings"].items()) if key in ("components", "dimensions", "n_neighbors")) for w in winners]
        print(f"   {name:26s} k {[w['k'] for w in winners]}")
        print(f"   {'':26s} settings (components, or dimensions and neighbours) {settings}")

    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    fig, ax = plt.subplots(figsize=(8.6, 3.7), dpi=160)
    for row, name in enumerate(reversed(names)):
        untuned, tuned = drawn[name]
        ax.plot([untuned.mean(), tuned.mean()], [row, row], color="#b9bec6", lw=2, zorder=1)
        ax.plot([tuned.min(), tuned.max()], [row + 0.16, row + 0.16], color="#257de0", lw=1.2, zorder=1)
        ax.plot([untuned.min(), untuned.max()], [row - 0.16, row - 0.16], color="#7b828c", lw=1.2, zorder=1)
        ax.scatter(untuned.mean(), row, s=46, facecolor="white", edgecolor="#4d5560", linewidth=1.6, zorder=3)
        ax.scatter(tuned.mean(), row, s=46, color="#257de0", zorder=3)
        ax.text(tuned.max() + 0.006, row + 0.16, f"{tuned.mean():.2f}" + ("  (one draw)" if len(tuned) == 1 else ""), va="center", fontsize=7.5, color="#1c5fb0")
    ax.axvline(ceiling, color="#4d5560", ls=":", lw=1.2)
    ax.text(ceiling - 0.004, len(names) - 0.42, "the ceiling\n(logistic regression)", ha="right", va="top", fontsize=7.5, color="#4d5560")
    ax.set_yticks(range(len(names)), [n for n in reversed(names)], fontsize=8)
    ax.set_ylim(-0.6, len(names) - 0.4)
    ax.set_xlim(0.38, 0.82)
    ax.set_xlabel("held-out kappa on test items the search never saw, mean over the 24 layers", fontsize=8)
    ax.tick_params(axis="x", labelsize=8)
    ax.grid(axis="x", color="#e6e8eb", lw=0.6)
    ax.set_axisbelow(True)
    for side in ("top", "right", "left"):
        ax.spines[side].set_visible(False)
    ax.scatter([], [], s=46, facecolor="white", edgecolor="#4d5560", linewidth=1.6, label="as built (one setting, k 5 at every layer)")
    ax.scatter([], [], s=46, color="#257de0", label="searched (settings and k per layer)")
    ax.plot([], [], color="#7b828c", lw=1.2, label="lowest to highest of the draws")
    ax.legend(loc="lower right", bbox_to_anchor=(0.9, 0.0), fontsize=7.5, frameon=False)
    ax.set_title("Six kinds of tank lens, as built and searched per layer", fontsize=10, loc="left")
    fig.tight_layout()
    fig.savefig(chart)
    print(f"\nchart: {chart}")


if __name__ == "__main__":
    main()
