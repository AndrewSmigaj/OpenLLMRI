"""Brought by attention (DESIGN.md C5, LENS-56): which of a lens's items their own attention
brought to their experts, from the routing worked out again on the CPU.

At layer L the router reads RMSNorm(h_(L-1) + attn_L) and picks four experts. Captures store the
layer's output h_L and the experts' write at the read token, so what the router read is h_L minus
the experts' write, and the state before that layer's attention is h_(L-1) (the read token's
embedding row before layer 0). With each layer's router and the norm before it read from the
model's files, the four experts are worked out twice at every layer:
- as the model chose them, which is checked against the captured routing;
- without the item's own attention at L: attention's write replaced by its mean over the lens's
  items, so what attention adds to every item alike stays and what it adds to this item goes.

An item was brought to an expert by its own attention when the expert is among its experts as
captured and would not be without it. The count is left to the reader of this record (the app
counts for any node, rank and narrowed view): the record holds, for each item and layer, the four
experts it would have without its own attention. Where the routing worked out here differs from
the captured one (fp16 rounding near a tie; at most 1.2% of a layer's items in the October
study), the record lists the four it worked out, so the reader can set the item apart at that
layer and rank and not call it brought.

This is the router alone, worked out again. Nothing downstream of layer L changes, so it says
which items' context decided their experts at a layer, and nothing about what the model would do
with that attention removed.

Written to `<lens>/brought.json`, the same for every version of the lens.
"""

from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence, Tuple

import numpy as np

from services.lenses.data import READ_POSITION, load_states, read_token_embeddings, session_dir
from services.lenses.view import LensView

Array = np.ndarray[Any, Any]

FORMAT = 1
BASELINE = "each item's attention at a layer replaced by its mean over the lens's items"


def first_four(logits: Array) -> Array:
    """[N, 4]: each row's four highest, the highest first (ties by expert number, as the captured routing's)."""
    four: Array = np.argsort(-logits, axis=1, kind="stable")[:, :4]
    return four


def routed(outputs: Dict[int, Array], experts: Dict[int, Array], embedding: Optional[Array],
           layers: Sequence[int], weights: Any) -> Tuple[Array, Array]:
    """([N, L, 4], [N, L, 4]): each item's four experts at each layer as the router picks them from
    the stored states, and the four it would pick with the item's own attention at that layer
    replaced by the items' mean. `embedding` is the state before layer 0."""
    from services.lenses.model_weights import rms_norm

    own: List[Array] = []
    without: List[Array] = []
    for layer in layers:
        weight, bias = (np.asarray(t, dtype=np.float64) for t in weights.router(layer))
        gain = np.asarray(weights.pre_router_norm(layer), dtype=np.float64)
        if layer == 0:
            if embedding is None:
                raise ValueError("layer 0's routing needs the read tokens' embedding rows")
            before = embedding
        elif layer - 1 in outputs:
            before = outputs[layer - 1].astype(np.float64)
        else:
            raise ValueError(f"layer {layer}'s routing needs layer {layer - 1}'s output, which this capture does not hold")
        read = outputs[layer].astype(np.float64) - experts[layer].astype(np.float64)  # h_(L-1) + attn_L
        attention = read - before
        own.append(first_four(rms_norm(read, gain, weights.eps) @ weight.T + bias))
        without.append(first_four(rms_norm(before + attention.mean(axis=0), gain, weights.eps) @ weight.T + bias))
    return np.stack(own, axis=1), np.stack(without, axis=1)


def _by_rank(captured: Array, own: Array, without: Array) -> List[Dict[str, Any]]:
    """Per rank, over the items and layers whose expert at that rank is worked out as captured:
    the share whose expert at that rank would be another without the item's own attention, and of
    those the share that would still hold the expert among their four (a change of order, not of
    company)."""
    rows = []
    for rank in range(4):
        kept = own[:, :, rank] == captured[:, :, rank]
        changed = (captured[:, :, rank] != without[:, :, rank]) & kept
        among = (captured[:, :, rank][:, :, None] == without).any(axis=2)
        rows.append({"rank": rank + 1, "changed": round(float(changed.sum() / max(int(kept.sum()), 1)), 4),
                     "still_among_four": round(float((changed & among).sum() / max(int(changed.sum()), 1)), 4)})
    return rows


def compute_brought(view: LensView, lake: Optional[Path] = None, weights: Any = None) -> Dict[str, Any]:
    """The record for a lens's items (see the module's words). `weights` stands in for the model's
    files in tests."""
    from services.lenses.model_weights import ModelWeights

    position = int((view.settings.get("site") or {}).get("token_position", READ_POSITION))
    if position != READ_POSITION:
        raise ValueError(f"brought by attention is worked out at the read token only (token position {READ_POSITION}); "
                         f"this lens reads position {position}")
    started = time.time()
    ids = [str(item["probe_id"]) for item in view.items]
    layers = [int(layer) for layer in view.layers]
    with_before = sorted({*layers, *(layer - 1 for layer in layers if layer > 0)})
    outputs = load_states(view.session_id, ids, "residual_stream", position, with_before, lake)
    experts = load_states(view.session_id, ids, "expert_output", position, layers, lake)
    embedding = read_token_embeddings(session_dir(view.session_id, lake), ids) if 0 in layers else None
    own, without = routed(outputs, experts, embedding, layers, weights if weights is not None else ModelWeights())
    captured = np.asarray(view.experts, dtype=np.int64)
    differs = (own != captured).any(axis=2)
    match = [{"layer": layer,
              "four": round(float(np.mean([set(a) == set(b) for a, b in zip(own[:, li].tolist(), captured[:, li].tolist())])), 4),
              "first": round(float((own[:, li, 0] == captured[:, li, 0]).mean()), 4),
              "in_order": round(float(1.0 - differs[:, li].mean()), 4)}
             for li, layer in enumerate(layers)]
    apart = [{"item": int(i), "layer": layers[int(li)], "worked_out": own[i, li].astype(int).tolist()}
             for i, li in zip(*np.nonzero(differs))]
    return {
        "format": FORMAT, "session_id": view.session_id, "name": view.name, "n_items": len(ids),
        "layers": layers, "baseline": BASELINE, "probe_ids": ids,
        # per item, one row of four experts per layer, rank 1 first, the layers in the order of `layers`
        "without": [row.reshape(-1).tolist() for row in without.astype(int)],
        # the few items and layers where the four worked out from the stored states are not the captured four, in order
        "apart": apart,
        "match": match,
        "summary": {"match_four_min": min(m["four"] for m in match), "match_first_min": min(m["first"] for m in match),
                    "in_order_min": min(m["in_order"] for m in match), "apart": len(apart),
                    "by_rank": _by_rank(captured, own, without)},
        "seconds": round(time.time() - started, 2),
    }


def write_brought(session_id: str, name: str, lake: Optional[Path] = None) -> Dict[str, Any]:
    """Work out a lens's record and write `brought.json` (atomically); returns what was written."""
    from services.lenses.store import lens_dir
    from services.lenses.view import open_lens

    folder = lens_dir(session_id, name, lake)
    record = compute_brought(open_lens(session_id, name, lake=lake), lake)
    tmp = folder / ".brought.json.tmp"
    tmp.write_text(json.dumps(record), encoding="utf-8")
    os.replace(tmp, folder / "brought.json")
    return record


def try_write_brought(session_id: str, name: str) -> Dict[str, Any]:
    """`write_brought` for a build or the routes job, where the lens is already whole: a failure
    (the model's files missing, a capture without the experts' write) is printed to the job's log
    and told in the result, and the job goes on."""
    import traceback

    try:
        record = write_brought(session_id, name)
    except Exception as error:
        traceback.print_exc()
        return {"written": False, "why": f"{type(error).__name__}: {error}"}
    return {"written": True, "match_four_min": record["summary"]["match_four_min"], "seconds": record["seconds"]}


def is_of(view: LensView, record: Dict[str, Any]) -> bool:
    """Whether the record is of this lens as it is now: the same items in the same order, at the same layers."""
    return (record.get("probe_ids") == [str(item["probe_id"]) for item in view.items]
            and record.get("layers") == [int(layer) for layer in view.layers])


def serve_brought(view: LensView, record: Dict[str, Any]) -> Dict[str, Any]:
    """The record with each item's four experts as captured beside the four it would have, so
    the reader can count for any node and rank."""
    if not is_of(view, record):
        raise FileNotFoundError(f"Lens '{view.name}' has an older record of what attention brought: POST its routes to work it out again")
    captured = np.asarray(view.experts, dtype=int)
    return {**record, "experts": [row.reshape(-1).tolist() for row in captured]}


def brought_to(view: LensView, record: Dict[str, Any], layer: int, expert: int, rank: int) -> Optional[Dict[str, int]]:
    """The count for one expert at a layer and a rank (1 to 4), by the rule the app's card follows
    (frontend/src/utils/brought.ts): of the items whose expert at that rank it is (`items`), those
    for which it would not be without their own attention (`brought`), and of those the ones that
    would still have it among their four (`still_among_four`: a change of order, not of company).
    An item whose routing worked out from the stored states differs from the captured one at that
    rank is set apart (`apart`) and not called brought. `layer_brought` of `layer_items` is the
    same count over every item of the layer, each at its own expert of that rank. None when the
    record is not of this lens as it is now, or the lens does not hold the layer."""
    layers = [int(at) for at in view.layers]
    if not is_of(view, record) or layer not in layers:
        return None
    li, slot = layers.index(layer), rank - 1
    captured = np.asarray(view.experts, dtype=np.int64)[:, li]
    without = np.asarray(record["without"], dtype=np.int64).reshape(len(captured), len(layers), -1)[:, li]
    worked_out = captured.copy()
    for entry in record["apart"]:
        if entry["layer"] == layer:
            worked_out[entry["item"]] = entry["worked_out"]
    own = captured[:, slot]
    as_captured = worked_out[:, slot] == own
    moved = as_captured & (without[:, slot] != own)  # every item brought to its own expert of that rank
    members = own == expert
    brought = members & moved
    return {"items": int(members.sum()), "brought": int(brought.sum()),
            "still_among_four": int((brought & (without == expert).any(axis=1)).sum()),
            "apart": int((members & ~as_captured).sum()),
            "layer_items": len(captured), "layer_brought": int(moved.sum())}
