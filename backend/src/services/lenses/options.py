"""What the build form offers: a capture's labels, steps and sites, and the methods a lens can use.

The form reads these instead of hard-coding them, so a capture shows only what it holds (its
token positions, the sources it captured) and the methods named here are the ones the build runs.
"""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any, Dict, List, Optional

import pyarrow.compute as pc
import pyarrow.parquet as pq

from core.parquet_reader import read_records
from schemas.tokens import ProbeRecord
from services.jobs.workers import default_workers
from services.lenses import designed_values, groupings
from services.lenses.build import MAX_ITEMS
from services.lenses.data import (
    ATTENTION_WRITE,
    READ_POSITION,
    STORED,
    LensFilters,
    load_items,
    session_dir,
)
from services.lenses.flows import axes_of_items, value_of
from services.lenses.reductions import METRICS, Umap, UmapSettings, describe
from services.lenses.store import HoldoutDesign, declared_holdout
from services.lenses.versions import AUTO_METHODS
from services.lenses.view import _item_dict

AUTO_METHOD_NOTES = {
    "elbow": "the k after which the clusters' spread stops falling steeply",
    "silhouette": "the k whose clusters are best separated (in-sample)",
    "levels": "the finest clear level of the merge tree; a layer without one takes the silhouette's k "
              "(a grouping with a tree only)",
    "heldout": "the k whose nodes best match the classes on held-out data, by AMI (selection-biased; needs a validated lens)",
}
BUILD_METHODS = ("elbow", "silhouette", "levels")  # the held-out best needs a validation first


def _positions(path: Path) -> List[int]:
    if "token_position" not in pq.ParquetFile(path).schema_arrow.names:
        return [1]
    column = pq.read_table(path, columns=["token_position"]).column(0)
    return sorted(int(v) for v in pc.unique(column).to_pylist())


def capture_options(session_id: str, lake: Optional[Path] = None) -> Dict[str, Any]:
    """A capture's labels and steps (with counts), its sources and token positions, how many items
    the default filters keep, its categories fields (each with its number of values, for the
    held-out families), its designed axes (the label and every categories field, each value with
    its count among the items the default filters keep: what a lens of designed values can be
    fitted on), and the hold-out design its set declared, if any."""
    folder = session_dir(session_id, lake)
    records = read_records(str(folder / "tokens.parquet"), ProbeRecord)
    steps = Counter(s for r in records if (s := r.turn_id if r.turn_id is not None else r.sentence_index) is not None)
    sources = {name: _positions(folder / file) for name, (file, _) in STORED.items() if (folder / file).exists()}
    values: Dict[str, set[str]] = {}
    for r in records:
        for key, value in (json.loads(r.categories_json) if r.categories_json else {}).items():
            values.setdefault(key, set()).add(str(value))
    declared = declared_holdout(session_id, lake)
    stored = next((folder / file for file, _ in STORED.values() if (folder / file).exists()), None)
    layers = sorted(int(v) for v in pc.unique(pq.read_table(stored, columns=["layer"]).column(0)).to_pylist()) \
        if stored else []
    # attention's write is worked out from both stored sources, at the read token, from layer 0 up
    if all(READ_POSITION in sources.get(name, []) for name in STORED) and layers == list(range(len(layers))):
        sources[ATTENTION_WRITE] = [READ_POSITION]
    kept = [_item_dict(vars(r)) for r in load_items(session_id, LensFilters(), lake)]
    return {
        "session_id": folder.name,
        "n_records": len(records),
        "target_words": dict(Counter(r.target_word for r in records).most_common(5)),
        "labels": dict(sorted(Counter(r.label for r in records if r.label).items())),
        "steps": {str(k): v for k, v in sorted(steps.items())},
        "sources": sources,
        "default_items": len(kept),
        "max_items": MAX_ITEMS,
        "layers": layers,
        "category_fields": {key: len(found) for key, found in sorted(values.items())},
        "designed_axes": {axis: dict(sorted(Counter(v for item in kept if (v := value_of(item, axis)) is not None).items()))
                          for axis in axes_of_items(kept)},
        "declared_holdout": declared.model_dump() if declared else None,
    }


def lens_methods() -> Dict[str, Any]:
    """The reductions, groupings and automatic k methods a lens build can use, with their defaults.
    Each reduction comes with its settings' ranges, what its space can be read for, what a search
    of it tries to start with and what a fit of it costs; each grouping with whether it has a tree
    and the largest k a lens answers with it. The top-level `defaults`, and `tuning`'s grid and
    seconds per fit, are a UMAP lens's with Ward: the form's starting point. `designed_values` is
    the other family, fitted on a designed axis: its methods and the limits a build keeps to."""
    return {
        "reductions": describe(),
        "groupings": groupings.describe(),
        "designed_values": designed_values.describe(),
        "k_auto": [{"id": m, "note": AUTO_METHOD_NOTES.get(m, "")} for m in BUILD_METHODS],
        "k_auto_validated": [{"id": m, "note": AUTO_METHOD_NOTES.get(m, "")} for m in AUTO_METHODS
                             if m not in BUILD_METHODS],
        "defaults": {"k": 6, "seed": 42, "source": "residual_stream", "token_position": 1,
                     "last_occurrence_only": True, **UmapSettings().model_dump(),
                     "grouping": groupings.WARD.grouping},
        "metrics": list(METRICS),
        "holdout": HoldoutDesign().model_dump(),
        "tuning": _tuning_defaults(),
    }


def _tuning_defaults() -> Dict[str, Any]:
    """What a lens search starts from (DESIGN.md C4), and the numbers its time estimate uses. The
    grid and the seconds per fit are UMAP's; each reduction's own are in the reductions' list
    (`search`, `seconds_per_fit`)."""
    from services.lenses.search import MAX_SETTINGS, LensSearchParams

    defaults = LensSearchParams(session_id="", source_lens="")
    return {"grid": Umap.grid().model_dump(), "k_min": defaults.k_min, "k_max": defaults.k_max,
            "test_share": HoldoutDesign().test_share, "n_folds": defaults.n_folds,
            "family_field": None,  # each lens's own hold-out design
            "max_settings": MAX_SETTINGS, "seconds_per_fit": list(Umap.fit_seconds),
            "workers": default_workers(), "draws": defaults.draws}
