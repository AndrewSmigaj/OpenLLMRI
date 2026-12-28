"""One shape for every lens the app opens: a new lens's version, or a legacy schema.

A view holds the items (in capture order), each item's node at every layer, and each item's top
four experts with the model's own weights. Flows, members and fingerprints are computed from it,
so legacy schemas open in the new Layers view without being rebuilt.

A view can be narrowed to the items with chosen values of the designed axes (`narrowed`): the same
shape with fewer rows, so everything computed from a view is computed for the kept items.
"""

from __future__ import annotations

import functools
import json
from dataclasses import dataclass, field, replace
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import unquote

import numpy as np

Array = np.ndarray[Any, Any]


@dataclass
class LensView:
    session_id: str
    name: str
    legacy: bool
    version: Optional[str]
    layers: List[int]
    items: List[Dict[str, Any]]  # probe_id, label, categories, output_category, output_categories, input_text, target_word, step
    nodes: Array  # [N, L] int16
    experts: Array  # [N, L, 4] int16, rank 1 first
    weights: Array  # [N, L, 4] float32, each row sums to 1
    settings: Dict[str, Any] = field(default_factory=dict)
    provenance: Dict[str, Any] = field(default_factory=dict)
    narrowing: Optional[Narrowing] = None  # set on a view cut down to chosen values


@dataclass(frozen=True)
class Narrowing:
    """What a narrowed view was cut by and from: the choice (each axis's kept values, in the lens's
    own order) and the whole view. What must not move with the choice is read from the whole: the
    axes with all their values (so a value keeps its colour), whether there is an output column,
    the lens's item count."""
    keep: Dict[str, List[str]]
    whole: LensView


def parse_keep(text: Optional[str]) -> Dict[str, List[str]]:
    """The choice as the app's address writes it, `axis:value|value;axis:value`, each name
    percent-encoded on its own (so one holding a separator reads back as it was). A part without
    an axis or without a value is dropped."""
    keep: Dict[str, List[str]] = {}
    for part in (text or "").split(";"):
        axis, colon, values = part.partition(":")
        chosen = list(dict.fromkeys(unquote(value) for value in values.split("|") if value))
        if axis and colon and chosen:
            keep[unquote(axis)] = chosen
    return keep


def narrowed(view: LensView, keep: Dict[str, List[str]]) -> LensView:
    """The view of the items that have the chosen values: on every axis with a choice an item's
    value is one of those chosen, and an item with no value on such an axis is left out. An axis
    or a value the lens does not have is dropped from the choice; with nothing left of it, the
    view comes back whole. The lens is not changed: nodes keep their ids, and the result remembers
    the whole view (`narrowing`)."""
    from services.lenses.flows import axes_of, value_of

    valid = {axis: [value for value in values if value in keep.get(axis, ())] for axis, values in axes_of(view).items()}
    wanted = {axis: set(values) for axis, values in valid.items() if values}
    if not wanted:
        return view
    rows = [i for i, item in enumerate(view.items)
            if all(value_of(item, axis) in values for axis, values in wanted.items())]
    return replace(view, items=[view.items[i] for i in rows], nodes=view.nodes[rows], experts=view.experts[rows],
                   weights=view.weights[rows],
                   narrowing=Narrowing(keep={axis: valid[axis] for axis in wanted}, whole=view))


def _item_dict(row: Dict[str, Any]) -> Dict[str, Any]:
    raw, out = row.get("categories_json"), row.get("output_category_json")
    return {
        "probe_id": row["probe_id"], "label": row.get("label"),
        "categories": json.loads(raw) if raw else {},
        "output_category": row.get("output_category"),
        "output_categories": json.loads(out) if out else {},
        "input_text": row.get("input_text"), "target_word": row.get("target_word"),
        "step": row.get("turn_id") if row.get("turn_id") is not None else row.get("sentence_index"),
        "target_token_count": row.get("target_token_count") or 1,  # older lenses and captures: one token
    }


def open_lens(session_id: str, name: str, version: Optional[str] = None,
              lake: Optional[Path] = None) -> LensView:
    """A new lens at one of its versions (its current one by default)."""
    import pyarrow.parquet as pq

    from services.lenses.store import answers, lens_dir, read_manifest, supervised_name

    folder = lens_dir(session_id, name, lake)
    if not (folder / "lens.json").exists():
        raise FileNotFoundError(f"Lens '{name}' not found in {session_id}")
    manifest = read_manifest(folder)
    if not answers(manifest)["nodes"]:
        raise ValueError(f"'{name}' is {supervised_name(manifest)}: it has no clusters (read it with its readings)")
    chosen = version or manifest.current
    if chosen not in manifest.versions:
        raise FileNotFoundError(f"Lens '{name}' has no version {chosen!r}")
    top4 = np.load(folder / "fit" / "top4.npz")
    return LensView(
        session_id=manifest.session_id, name=name, legacy=False, version=chosen,
        layers=manifest.layers,
        items=[_item_dict(r) for r in pq.read_table(folder / "items.parquet").to_pylist()],
        nodes=np.load(folder / str(chosen) / "assign.npz")["nodes"],
        experts=top4["experts"], weights=top4["weights"].astype(np.float32),
        settings=manifest.made_with() | {"site": manifest.site.model_dump()},
        provenance=manifest.provenance.model_dump())


@functools.lru_cache(maxsize=8)
def open_legacy(session_id: str, schema: str, lake: Optional[Path] = None) -> LensView:
    """A clustering built the old way, read from its `probe_assignments.json` (which holds every
    layer and agrees with all its window files) and from the capture. Read only, and cached."""
    from core.parquet_reader import read_records
    from schemas.tokens import ProbeRecord
    from services.lenses.data import load_routing, own_top4, session_dir
    from services.probes.scenario_actions import enrich_records_with_scenario_actions

    folder = session_dir(session_id, lake) / "clusterings" / schema
    if not (folder / "probe_assignments.json").exists():
        raise FileNotFoundError(f"Schema '{schema}' not found in {session_id}")
    assignments: Dict[str, Dict[str, int]] = json.loads((folder / "probe_assignments.json").read_text())
    meta = json.loads((folder / "meta.json").read_text()) if (folder / "meta.json").exists() else {}
    records = [r for r in read_records(str(session_dir(session_id, lake) / "tokens.parquet"), ProbeRecord)
               if r.probe_id in assignments]
    # Agent runs keep each scenario's outcome beside the capture; lenses join it the same way.
    enrich_records_with_scenario_actions(records, session_dir(session_id, lake))
    ids = [r.probe_id for r in records]
    layers = sorted(int(layer) for layer in assignments[ids[0]])
    nodes = np.array([[assignments[pid][str(layer)] for layer in layers] for pid in ids], dtype=np.int16)
    experts, weights = own_top4(load_routing(session_id, ids, lake=lake))
    return LensView(
        session_id=session_dir(session_id, lake).name, name=schema, legacy=True, version=None,
        layers=layers, items=[_item_dict(vars(r)) for r in records], nodes=nodes,
        experts=experts[:, layers], weights=weights[:, layers],
        settings={"legacy_params": meta.get("params", {}), "last_occurrence_only": meta.get("last_occurrence_only"),
                  "steps": meta.get("steps"), "max_probes": meta.get("max_probes")},
        provenance={"created_at": meta.get("created_at"), "created_by": meta.get("created_by")})
