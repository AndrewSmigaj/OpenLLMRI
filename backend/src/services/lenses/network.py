"""The network of latent space (DESIGN.md C7 and E8): the cluster pipelines and cluster hubs of one
version of a lens, found by the experts' finder (`routes.py`) given each item's node in place of
its experts.

- A **cluster pipeline** (CP1, CP2, ...) is a chain of nodes over three layers or more that a
  group of items (5% of the lens, 10 at least) stays in, followed from each node toward the one
  most of its members go to next. It replicates when both halves of the folds find it again.
- A **cluster hub** (CH1, CH2, ...) is a node whose items arrive from several nodes of the layer
  before: the effective number of source nodes, two at least, the strongest fifteen kept. Each
  lists the cluster pipelines that run into it (a pipeline alive at the layer before, with ten of
  its members or more in the hub) and the node each comes from, which tells a meeting of streams
  from a layer whose nodes simply don't follow from the layer before.
- A **cluster meeting** (CM1, CM2, ...) is a node that cluster pipelines run into from two nodes
  or more of the layer before, whether or not the hub rule keeps it: the merging counterpart of a
  split point. The hub rule misses most of them (an uneven merge of two streams has fewer than
  two effective sources), so they are listed on their own, the larger second stream first.
- The **cross-reading**: for each cluster pipeline, the share of its members that keep each
  expert pipeline, beside the share of all items that keep it.

Worked out when asked and not stored: it takes well under a second, and it follows the version's
nodes, which never change once the version is cut (the experts' routes are the same for every
version, so those are kept in `routes.json`).
"""

from __future__ import annotations

import json
from typing import Any, Dict, List, Optional, Sequence, Tuple

import numpy as np

from services.lenses.routes import (
    HUB_SOURCES,
    MAX_HUBS,
    MAX_PIPELINES,
    MIN_ITEMS,
    MIN_LENGTH,
    MIN_SHARE,
    described_axes,
    expert_pipelines,
    find_hubs,
    find_pipelines,
    halves,
    makeup,
    min_items,
    replicates,
)
from services.lenses.view import Array, LensView

FORMAT_VERSION = 1


def onehot(nodes: Array) -> Array:
    """[N, L, K]: 1 where each item sits at each layer (K: the most nodes any layer has). The
    finder reads it as it reads the experts' weights."""
    n, layers = nodes.shape
    grid = np.zeros((n, layers, int(nodes.max()) + 1), dtype=np.float64)
    grid[np.arange(n)[:, None], np.arange(layers)[None, :], nodes.astype(int)] = 1.0
    return grid


def _mask(view: LensView, member_ids: Sequence[str]) -> Array:
    index = {item["probe_id"]: i for i, item in enumerate(view.items)}
    mask = np.zeros(len(view.items), dtype=bool)
    mask[[index[m] for m in member_ids if m in index]] = True
    return mask


def compute_network(view: LensView, experts: Optional[Sequence[Dict[str, Any]]] = None,
                    family_field: Optional[str] = "scene", seed: int = 42, whole: bool = False) -> Dict[str, Any]:
    """The version's cluster pipelines and hubs (layers by number). `experts` are the lens's expert
    pipelines as `routes.json` holds them, for the cross-reading; without them there is none."""
    grid = onehot(view.nodes)
    n, layers = view.nodes.shape
    floor = min_items(n)
    axes = list(described_axes(view, family_field))
    both = halves(view.items, family_field, seed, whole)
    kept = [(str(p["id"]), _mask(view, p["member_ids"])) for p in experts or []]

    def neighbours(mask: Array, li: int) -> List[Dict[str, Any]]:
        if not 0 <= li < layers:
            return []
        counts = np.bincount(view.nodes[mask, li])
        return [{"layer": view.layers[li], "node": int(c), "share": round(float(counts[c] / mask.sum()), 3)}
                for c in np.argsort(-counts)[:3] if counts[c] > 0]

    pipelines: List[Dict[str, Any]] = []
    found: List[Tuple[List[int], List[int], Array]] = []  # each pipeline's layer indices, nodes and members
    for chain, members, _ in find_pipelines(grid, floor)[:MAX_PIPELINES]:
        lis, nodes = [li for li, _ in chain], [node for _, node in chain]
        size = int(members.sum())
        found.append((lis, nodes, members))
        pipelines.append({
            "id": f"CP{len(pipelines) + 1}", "layers": [view.layers[li] for li in lis], "nodes": nodes,
            "members": size, "makeup": makeup(view.items, axes, members),
            "replicated": replicates(grid, chain, both, floor),
            "before": neighbours(members, lis[0] - 1), "after": neighbours(members, lis[-1] + 1),
            "experts": [{"id": pid, "members": int((members & mask).sum()),
                         "share": round(float((members & mask).sum() / size), 3)} for pid, mask in kept],
            "member_ids": [view.items[int(i)]["probe_id"] for i in np.flatnonzero(members)],
        })

    def arriving(li: int, node: int) -> List[Dict[str, Any]]:
        """The cluster pipelines running into a node: alive at the layer before, with ten of their
        members or more in the node; each with the node it comes from."""
        inside = view.nodes[:, li] == node
        return [{"id": pipeline["id"], "items": int((inside & members).sum()), "from": nodes[lis.index(li - 1)]}
                for pipeline, (lis, nodes, members) in zip(pipelines, found)
                if li - 1 in lis and int((inside & members).sum()) >= MIN_ITEMS]

    hubs: List[Dict[str, Any]] = []
    for hub in find_hubs(grid, floor):  # the finder's "expert" is the column: here, the node
        li, node = int(hub["li"]), int(hub["expert"])
        hubs.append({"id": f"CH{len(hubs) + 1}", "layer": view.layers[li], "node": node, "items": hub["items"],
                     "sources": hub["sources"],
                     "from": [{"node": f["expert"], "share": f["share"]} for f in hub["from"] if f["share"] > 0],
                     "to": [{"node": t["expert"], "share": t["share"]} for t in hub["to"] if t["share"] > 0],
                     "pipelines": arriving(li, node)})

    kept_as = {(hub["layer"], hub["node"]): hub["id"] for hub in hubs}
    met: List[Dict[str, Any]] = []
    for li in range(1, layers):
        for node in np.unique(view.nodes[:, li]):
            streams = arriving(li, int(node))
            if len({stream["from"] for stream in streams}) < 2:
                continue
            met.append({"layer": view.layers[li], "node": int(node), "items": int((view.nodes[:, li] == node).sum()),
                        "pipelines": streams, "hub": kept_as.get((view.layers[li], int(node)))})

    def second(meeting: Dict[str, Any]) -> int:
        """The second-largest stream into a meeting, counting the largest pipeline from each node."""
        largest: Dict[int, int] = {}
        for stream in meeting["pipelines"]:
            largest[stream["from"]] = max(largest.get(stream["from"], 0), stream["items"])
        return sorted(largest.values())[-2]

    # a meeting is as strong as its second stream: the larger second stream first, then by layer
    met.sort(key=lambda m: (-second(m), m["layer"], m["node"]))
    meetings = [{"id": f"CM{i + 1}", **meeting} for i, meeting in enumerate(met)]

    return {"format_version": FORMAT_VERSION, "version": view.version, "n_items": n, "layers": view.layers,
            "min_items": floor, "base": makeup(view.items, axes, np.ones(n, dtype=bool)),
            "pipelines": pipelines, "hubs": hubs, "meetings": meetings,
            "expert_pipelines": [{"id": pid, "members": int(mask.sum()), "share": round(float(mask.mean()), 3)}
                                 for pid, mask in kept],
            "rules": {"min_share": MIN_SHARE, "min_items": MIN_ITEMS, "min_length": MIN_LENGTH,
                      "hub_sources": HUB_SOURCES, "max_hubs": MAX_HUBS, "family_field": family_field,
                      "whole_families": whole}}


def lens_network(view: LensView) -> Dict[str, Any]:
    """The network of a lens's version, on the lens's own hold-out design, read against the expert
    pipelines its `routes.json` holds. A legacy schema's expert pipelines are worked out here."""
    if view.legacy:
        return compute_network(view, expert_pipelines(view))
    from services.lenses.store import lens_dir, read_manifest, resolve_holdout

    folder = lens_dir(view.session_id, view.name)
    manifest = read_manifest(folder)
    design = resolve_holdout(folder, manifest)
    path = folder / "routes.json"
    routes = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}
    return compute_network(view, routes.get("pipelines"), design.family_field, manifest.settings.seed,
                           design.whole_families)
