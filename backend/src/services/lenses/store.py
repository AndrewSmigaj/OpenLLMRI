"""Where a lens lives and what its records hold.

A lens is a folder in its capture's session: `<session>/lenses/<name>/`.
- `lens.json`: the manifest (capture, site, filters, settings, k suggestions, versions,
  provenance). The only file that changes after the build, and only by atomic replacement.
- `items.parquet`: the calibration items, in capture order.
- `fit/`: what does not depend on k, written once by the build: each layer's reduction without
  its training rows (`umap_LXX.joblib` or `pca_LXX.npz`: services/lenses/reductions.py), the
  embeddings (`embed.npz`), what the grouping keeps so that a new k needs no refit (the Ward trees,
  `ward.npz`, or the cuts of a grouping without a tree, `cuts.npz`: services/lenses/groupings.py)
  and the model's own top-4 routing (`top4.npz`).
- `v1/`, `v2/`, ...: one folder per choice of k, each with `version.json` and `assign.npz`.
  A saved version never changes, and is also copied into the repo under `data/lenses/`.

A lens fitted on the designed values has no reduction or grouping to keep: a mass-mean lens holds
its contrast's axes (services/lenses/massmean.py), and a lens of designed values each value's
direction with its one version, v1 (services/lenses/designed_values.py).
"""

from __future__ import annotations

import functools
import json
import os
import re
import subprocess
from pathlib import Path
from typing import Annotated, Any, Dict, List, Literal, Optional, Sequence, Union

from pydantic import BaseModel, Discriminator, Field, RootModel, Tag, model_validator

from api import config
from api.config import PROJECT_ROOT
from services.jobs.store import now_iso
from services.lenses.data import LensFilters, session_dir
from services.lenses.groupings import GroupingSettings, grouping, largest_k
from services.lenses.reductions import (
    LayerSettings,
    PcaSettings,
    UmapSettings,
    layer_settings,
    reduction,
    reduction_of,
)

FORMAT_VERSION = 1
_NAME = re.compile(r"^[a-z0-9][a-z0-9_\-]{0,63}$")


def valid_name(name: str) -> bool:
    return bool(_NAME.match(name))


class LensSite(BaseModel):
    source: str = "residual_stream"
    token_position: int = 1


# Where a layer's settings came from: the form's lens-wide values, the per-layer table, a preview
# (in-sample, or held out), or a search. Held-out previews and searches chose them on held-out
# scores, so the lens's own validation is selection-biased.
SettingsSource = Literal["form", "table", "preview", "preview held out", "tuned"]
CHOSEN_ON_HELDOUT = ("preview held out", "tuned")


class _LensSettings(GroupingSettings):
    """What every lens's settings hold beside its reduction's own (the classes below add those,
    flat): its grouping, which is the lens's and not a layer's, and its seed. A lens tuned or set
    by hand per layer keeps each layer's own reduction settings in `per_layer` (aligned
    with the manifest's layers), and where each came from in `sources`; the lens-wide values record
    where it started. Lenses built before `sources` existed read as tuned when they have settings
    per layer (only a search made those), else as the form's."""
    seed: int = 42
    per_layer: Optional[Sequence[LayerSettings]] = None  # each class below: its own reduction's
    sources: Optional[List[SettingsSource]] = None

    @model_validator(mode="after")
    def _one_source_per_setting(self) -> "_LensSettings":
        wanted = len(self.per_layer) if self.per_layer is not None else 1
        if self.sources is not None and len(self.sources) != wanted:
            raise ValueError(f"sources has {len(self.sources)} entries for {wanted} settings: one per layer of "
                             "per_layer, or one for the lens-wide settings")
        return self

    def at(self, li: int) -> LayerSettings:
        """The settings of the li-th layer."""
        if self.per_layer is not None:
            return self.per_layer[li]
        return layer_settings(self)

    def source_at(self, li: int) -> str:
        if self.sources is not None:
            return self.sources[li]
        return "tuned" if self.per_layer is not None else "form"

    def origin(self) -> str:
        """"tuned" when a search chose every layer's settings, "form" when they are the form's,
        else "by hand"."""
        n = len(self.per_layer) if self.per_layer is not None else 1
        found = {self.source_at(li) for li in range(n)}
        return "tuned" if found == {"tuned"} else "form" if found == {"form"} else "by hand"

    def chosen_on_heldout(self) -> bool:
        """Whether any layer's settings were chosen on held-out scores of these items."""
        n = len(self.per_layer) if self.per_layer is not None else 1
        return any(self.source_at(li) in CHOSEN_ON_HELDOUT for li in range(n))


class UmapLensSettings(UmapSettings, _LensSettings):
    """A UMAP lens's settings: UMAP's own lens-wide, and each layer's own when they differ."""
    per_layer: Optional[List[UmapSettings]] = None


class PcaLensSettings(PcaSettings, _LensSettings):
    """A PCA lens's settings: PCA's own lens-wide, and each layer's own when they differ."""
    per_layer: Optional[List[PcaSettings]] = None


# A lens has one reduction: its settings are that reduction's, lens-wide and per layer. Settings
# written before reductions were named are UMAP's.
LensSettings = Annotated[
    Union[Annotated[UmapLensSettings, Tag("umap")], Annotated[PcaLensSettings, Tag("pca")]],
    Discriminator(reduction_of)]


class _AnyLens(RootModel[LensSettings]):
    """A lens's settings, read as those of the reduction they name."""


def lens_settings(settings: Any) -> LensSettings:
    """A lens's settings as held in a record's dict or in any object that extends them (a build's
    request): those of its own reduction, with whatever else the object holds left behind."""
    return _AnyLens.model_validate(settings.model_dump() if isinstance(settings, BaseModel) else dict(settings)).root


class HoldoutDesign(BaseModel):
    """How a lens is held out, recorded so that later jobs on it use it (DESIGN.md C4).

    Whole families named by a categories field (none: stratified folds, marked weaker); the names
    whole or by their first two underscore parts; at most `max_folds` family folds, more merging
    round-robin (none: one fold per family index, as before); and the share of families a search's
    test portion takes, drawn by the lens's seed, which previews leave out too."""
    family_field: Optional[str] = "scene"
    whole_families: bool = False
    max_folds: Optional[int] = Field(default=12, ge=2, le=50)
    test_share: float = Field(default=0.2, ge=0.1, le=0.5)


class Provenance(BaseModel):
    commit: Optional[str] = None
    dirty: bool = False
    job_id: Optional[str] = None
    created_by: str = "unknown"
    created_at: str = Field(default_factory=now_iso)
    seconds: Optional[float] = None
    libraries: Dict[str, str] = Field(default_factory=dict)


class FittedOn(BaseModel):
    """What a lens of designed values was fitted on: one designed axis (the label, or a field of
    the items' categories), its values in the order of the lens's nodes, and how each value's
    direction was fitted. The seed and the fold count made the folds its own items were held out
    on (stratified folds draw with the seed; family folds do not)."""
    axis: str
    values: List[str]
    method: Literal["mass_mean", "logistic"]
    seed: int = 42
    n_folds: int = 5


# The kinds fitted on the designed values: validated as they are built, with no settings to search;
# and what a refusal calls a lens of each
SUPERVISED_KINDS = {"mass_mean": "a mass-mean lens", "designed_values": "a lens of designed values"}


class LensManifest(BaseModel):
    format_version: int = FORMAT_VERSION
    name: str
    # the instrument: a reduction's name, one contrast, or one direction for each value of an axis
    kind: Literal["umap", "pca", "mass_mean", "designed_values"] = "umap"
    contrast: Optional[Dict[str, str]] = None  # mass-mean lenses: {"label_a": ..., "label_b": ...}
    fitted_on: Optional[FittedOn] = None  # lenses of designed values: the axis, its values, the method
    session_id: str
    capture: Dict[str, Any] = Field(default_factory=dict)
    site: LensSite = Field(default_factory=LensSite)
    filters: LensFilters = Field(default_factory=LensFilters)
    settings: LensSettings = Field(default_factory=UmapLensSettings)
    n_items: int = 0
    layers: List[int] = Field(default_factory=list)
    suggestions: Dict[str, Dict[str, Any]] = Field(default_factory=dict)
    versions: List[str] = Field(default_factory=list)
    current: Optional[str] = None
    provenance: Provenance = Field(default_factory=Provenance)
    self_check: Optional[Dict[str, Any]] = None  # planted and null layers, with the build's settings
    holdout: Optional[HoldoutDesign] = None  # lenses built before the record: see `holdout_of`

    @property
    def has_settings(self) -> bool:
        """A lens that finds its own groups has its reduction's and its grouping's settings. A lens
        fitted on the designed values (one contrast, or one direction per value) has nothing to
        set: its `settings` field holds the starting values only because every record has the
        field, and it is never read, written to disk or served."""
        return self.kind not in SUPERVISED_KINDS

    @property
    def seed(self) -> int:
        """The seed whatever reads the lens draws with (permutations, folds): the one its own
        folds were drawn with, else its settings'."""
        return self.fitted_on.seed if self.fitted_on is not None else self.settings.seed

    def record(self) -> Dict[str, Any]:
        """The record as it is written and served: without settings when the lens has none."""
        return self.model_dump(exclude=None if self.has_settings else {"settings"})

    def made_with(self) -> Dict[str, Any]:
        """What made the lens, for a figure's recipe and an atlas entry: its settings, or what it
        was fitted on."""
        if self.has_settings:
            return self.settings.model_dump()
        return {} if self.fitted_on is None else {"fitted_on": self.fitted_on.model_dump()}

    def width(self, li: int) -> int:
        """The dimensions of the lens's own space at its li-th layer: its reduction's, or one for
        each value it was fitted on."""
        return self.settings.at(li).width if self.fitted_on is None else len(self.fitted_on.values)

    @model_validator(mode="after")
    def _kind_names_the_reduction(self) -> "LensManifest":
        """A lens of nodes is named by its reduction, which its settings name too; a lens of
        designed values says what it was fitted on, and no other kind does."""
        if self.has_settings and self.settings.reduction != self.kind:
            raise ValueError(f"a {self.kind} lens with {self.settings.reduction} settings")
        if (self.kind == "designed_values") != (self.fitted_on is not None):
            raise ValueError(f"a {self.kind} lens {'without' if self.fitted_on is None else 'with'} "
                             "the designed values it was fitted on")
        return self


class VersionRecord(BaseModel):
    version: str
    k_per_layer: List[int]
    k_source: List[str]
    state: Literal["draft", "saved"] = "draft"
    keywords: List[str] = Field(default_factory=list)
    created_at: str = Field(default_factory=now_iso)
    saved_at: Optional[str] = None


def lenses_root(session_id: str, lake: Optional[Path] = None) -> Path:
    return session_dir(session_id, lake) / "lenses"


def lens_dir(session_id: str, name: str, lake: Optional[Path] = None) -> Path:
    if not valid_name(name):
        raise ValueError(f"not a lens name: {name!r} (lowercase letters, digits, '_' and '-')")
    return lenses_root(session_id, lake) / name


def _write_text_atomic(path: Path, text: str) -> None:
    tmp = path.with_name(f".{path.name}.tmp")
    tmp.write_text(text, encoding="utf-8")
    os.replace(tmp, path)


def read_manifest(folder: Path) -> LensManifest:
    return LensManifest.model_validate_json((folder / "lens.json").read_text(encoding="utf-8"))


def write_manifest(folder: Path, manifest: LensManifest) -> None:
    """A lens's record. One fitted on the designed values is written without settings: it has none."""
    without = None if manifest.has_settings else {"settings"}
    _write_text_atomic(folder / "lens.json", manifest.model_dump_json(indent=2, exclude=without))


def read_version(folder: Path, version: str) -> VersionRecord:
    path = folder / version / "version.json"
    return VersionRecord.model_validate_json(path.read_text(encoding="utf-8"))


def write_version(folder: Path, record: VersionRecord) -> None:
    (folder / record.version).mkdir(parents=True, exist_ok=True)
    _write_text_atomic(folder / record.version / "version.json", record.model_dump_json(indent=2))


def declared_holdout(session_id: str, lake: Optional[Path] = None) -> Optional[HoldoutDesign]:
    """The hold-out design a capture's sentence set declared (its `metadata.holdout`, kept in the
    session file by the capture), or None."""
    folder = session_dir(session_id, lake)
    path = folder.parent / "_sessions" / f"{folder.name}.json"
    if not path.exists():
        return None
    declared = json.loads(path.read_text(encoding="utf-8")).get("holdout")
    return HoldoutDesign.model_validate(declared) if declared else None


def default_holdout(session_id: str, lake: Optional[Path] = None) -> HoldoutDesign:
    """A new lens's hold-out design: the one its capture's set declared, else the defaults (whole
    families by `scene`, which become stratified folds when the items name none)."""
    return declared_holdout(session_id, lake) or HoldoutDesign()


def holdout_of(folder: Path, manifest: LensManifest) -> HoldoutDesign:
    """A lens's hold-out design: its own record. A lens built before records existed takes the
    families field its validation used, else its capture's declaration, else the defaults, always
    without a fold cap, so its folds stay as they were."""
    if manifest.holdout is not None:
        return manifest.holdout
    path = folder / "validation.json"
    if path.exists():
        folds = json.loads(path.read_text(encoding="utf-8")).get("folds") or {}
        if folds.get("field"):
            return HoldoutDesign(family_field=folds["field"], whole_families=bool(folds.get("whole")), max_folds=None)
    declared = declared_holdout(manifest.session_id)
    return (declared or HoldoutDesign()).model_copy(update={"max_folds": None})


def resolve_holdout(folder: Path, manifest: LensManifest, family_field: Optional[str] = None,
                    whole_families: Optional[bool] = None) -> HoldoutDesign:
    """The design a job on a lens uses: what the request names, over the lens's own. An empty
    families field asks for no families (stratified folds)."""
    update: Dict[str, Any] = {}
    if family_field is not None:
        update["family_field"] = family_field or None
    if whole_families is not None:
        update["whole_families"] = whole_families
    return holdout_of(folder, manifest).model_copy(update=update)


def list_lenses(session_id: str, lake: Optional[Path] = None) -> List[LensManifest]:
    root = lenses_root(session_id, lake)
    if not root.exists():
        return []
    return [read_manifest(p) for p in sorted(root.iterdir())
            if p.is_dir() and valid_name(p.name) and (p / "lens.json").exists()]


@functools.lru_cache(maxsize=1)
def git_state() -> tuple[Optional[str], bool]:
    """The repo's commit, and whether the working tree has uncommitted changes."""
    try:
        commit = subprocess.run(["git", "-C", str(PROJECT_ROOT), "rev-parse", "HEAD"],
                                capture_output=True, text=True, check=True, timeout=10).stdout.strip()
        status = subprocess.run(["git", "-C", str(PROJECT_ROOT), "status", "--porcelain"],
                                capture_output=True, text=True, check=True, timeout=10).stdout
        return commit, bool(status.strip())
    except (OSError, subprocess.SubprocessError):
        return None, False


def save_version(session_id: str, name: str, version: str, keywords: List[str],
                 lake: Optional[Path] = None, records_root: Optional[Path] = None) -> VersionRecord:
    """Freeze a version and copy its records into the repo (`data/lenses/<session>/<name>/`).

    A saved version never changes; a different k makes a new version.
    """
    import shutil

    folder = lens_dir(session_id, name, lake)
    record = read_version(folder, version)
    if record.state == "saved":
        raise ValueError(f"{name} {version} is already saved")
    record = record.model_copy(update={"state": "saved", "keywords": keywords, "saved_at": now_iso()})
    write_version(folder, record)
    manifest = read_manifest(folder)
    write_manifest(folder, manifest.model_copy(update={"current": version}))
    target = (records_root or config.LENS_RECORDS_PATH) / session_id / name
    (target / version).mkdir(parents=True, exist_ok=True)
    shutil.copy2(folder / "lens.json", target / "lens.json")
    shutil.copy2(folder / version / "version.json", target / version / "version.json")
    return record


def supervised_name(manifest: LensManifest) -> Optional[str]:
    """What a refusal calls a lens fitted on the designed values ("a mass-mean lens", "a lens of
    designed values"); None for a lens that found its own groups."""
    return SUPERVISED_KINDS.get(manifest.kind)


def answers(manifest: LensManifest) -> Dict[str, Any]:
    """What a lens can answer, worked out from its record in this one place (DESIGN.md C, LENS-61).
    Whatever reads a lens asks this, in place of testing which kind it is.

    - `nodes`, `flows`: it groups its items at every layer, so it has nodes and the flows between them;
    - `places`: another capture can be placed in its space, item by item (the `lens_read` job);
    - `versions`: a new k is a new version with no refit, for any k up to `k_max` (the items, or
      the cuts a grouping without a tree keeps); `levels` says whether its grouping has a tree
      whose clear levels can suggest k. None: it has no k;
    - `position`: it reads any capture as a position on one contrast, with no job, and has no nodes;
    - `values`: it reads any capture, with no job, as a position on every value of one designed
      axis, and its nodes are those values: the axis, its values in the nodes' order, and the
      method that fitted them. None: its nodes, if it has any, are groups it found;
    - `supervised`: it was fitted on the designed values and validated as it was built, so there
      is nothing to validate again, search, or check against the design (the axes analysis, the
      marks against raw space, the cards);
    - `seeded`: another seed gives another lens (its reduction's chance, or its grouping's), so
      agreement across seeds says something. False: it is the same lens on every run.
    """
    if manifest.kind == "mass_mean":
        return {"nodes": False, "flows": False, "places": False, "versions": None, "position": True,
                "values": None, "supervised": True, "seeded": False}
    if manifest.fitted_on is not None:
        fitted = manifest.fitted_on
        return {"nodes": True, "flows": True, "places": False, "versions": None, "position": False,
                "values": {"axis": fitted.axis, "values": fitted.values, "method": fitted.method},
                "supervised": True, "seeded": False}
    name = manifest.settings.grouping
    return {"nodes": True, "flows": True, "places": True,
            "versions": {"k_max": largest_k(name, manifest.n_items), "levels": grouping(name).has_tree},
            "position": False, "values": None, "supervised": False,
            "seeded": reduction(manifest.settings.reduction).seeded or grouping(name).seeded}


# a legacy schema: its stored nodes and nothing more
LEGACY_ANSWERS: Dict[str, Any] = {"nodes": True, "flows": True, "places": False, "versions": None,
                                  "position": False, "values": None, "supervised": False, "seeded": True}


def summary(manifest: LensManifest, folder: Path) -> Dict[str, Any]:
    """What a lens list shows: name, kind, what it can answer, settings, items, versions and the
    current k, and what has been worked out for it (its validation headline; the versions with node
    details). A lens fitted on the designed values has no settings: they are served empty, with
    no origin; a lens of designed values says what it was fitted on."""
    current = read_version(folder, manifest.current) if manifest.current else None
    settings = manifest.settings if manifest.has_settings else None
    return {
        "name": manifest.name, "kind": manifest.kind, "legacy": False, "contrast": manifest.contrast,
        "fitted_on": manifest.fitted_on.model_dump() if manifest.fitted_on is not None else None,
        "answers": answers(manifest),
        "session_id": manifest.session_id, "n_items": manifest.n_items,
        "settings": settings.model_dump() if settings is not None else {}, "site": manifest.site.model_dump(),
        "settings_origin": settings.origin() if settings is not None else None,
        "selection_biased": settings is not None and settings.chosen_on_heldout(),
        "holdout": holdout_of(folder, manifest).model_dump(),
        "filters": manifest.filters.model_dump(),
        "versions": manifest.versions, "current": manifest.current,
        "state": current.state if current else None,
        "k_per_layer": current.k_per_layer if current else None,
        "created_at": manifest.provenance.created_at, "created_by": manifest.provenance.created_by,
        "self_check": manifest.self_check,
        "validation": validation_headline(folder, manifest, current),
        "tuning": _tuning(folder),
        "details": sorted(path.stem for path in (folder / "details").glob("*.json")),
        "readings": _readings(folder),
        "axes": (folder / "axes.json").exists(),
    }


def _readings(folder: Path) -> List[Dict[str, Any]]:
    from services.lenses.readout import list_readings

    return list_readings(folder)


def _tuning(folder: Path) -> Optional[Dict[str, Any]]:
    from services.lenses.search import tuning_headline

    return tuning_headline(folder)


def validation_headline(folder: Path, manifest: LensManifest, current: Optional[VersionRecord]) -> Optional[Dict[str, Any]]:
    """Whether the lens is validated, and its best held-out layer at its own k: on the label, or
    on the axis a lens of designed values was fitted on (`axis` says which)."""
    import json

    path = folder / "validation.json"
    if not path.exists():
        return None
    record = json.loads(path.read_text(encoding="utf-8"))
    best: Optional[Dict[str, Any]] = None
    if answers(manifest)["position"]:  # one axis per layer: its best held-out layer
        for layer, scores in record["layers"].items():
            if best is None or scores["accuracy"] > best["accuracy"]:
                best = {"layer": int(layer), **{key: scores[key] for key in ("accuracy", "kappa", "worst_fold")}}
        return {"folds": record["folds"], "best": best, "created_at": record["provenance"]["created_at"]}
    axis = manifest.fitted_on.axis if manifest.fitted_on is not None else "label"
    for li, layer in enumerate(manifest.layers):
        k = current.k_per_layer[li] if current else None
        scores = record["layers"].get(str(layer), {}).get(str(k), {}).get("heldout", {}).get(axis)
        if scores and (best is None or scores["kappa"] > best["kappa"]):
            best = {"layer": layer, "k": k, **scores}
    return {"folds": record["folds"], "best": best, "axis": axis, "created_at": record["provenance"]["created_at"]}
