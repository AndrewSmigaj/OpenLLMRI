"""Lenses of designed values: at each layer one direction for each value of one designed axis
(DESIGN.md C: LENS-62, LENS-63).

The lens is told the design. From the items' values on one axis (the label, or a field of their
categories) it fits a direction per value at every layer, reads an item as its position on every
direction, and answers with the value the item sits highest on. Two methods fit the directions,
behind one shape, a weight and an offset per value, so that a position is `state . weight + offset`
whichever made them:

- `mass_mean`: the value's items against all the other items, fitted as the two-value lens fits
  its contrast (fit.mass_mean_axis): the value's mean sits at +1 and the others' mean at -1. With
  two values the answer is that lens's sign.
- `logistic`: logistic regression on the standardized states, the model behind a validation's
  ceiling (raw.ceiling_model); a position is its decision score, written on the raw states.

A node is one value, the same nodes at every layer, so the lens has flows and opens wherever a
lens with nodes opens. **No item of the lens is ever placed by a fit that saw it:** the items are
split into the folds every lens of the capture is validated on, and each item's positions, its
node and its place in the lens's space come from the fit on the other folds. (Fitted on all of
them, logistic regression hands nearly every item its own value at every layer, and the flows
would show the design and nothing of the model.) The directions fitted on all the items are kept
for reading everything else: any capture at the lens's site, at once, with no job.

A lens folder holds `lens.json` (kind "designed_values", and what it was fitted on),
`items.parquet`, `fit/values.npz` (the all-items directions: `weight` [layers, values, neurons]
and `offset` [layers, values]), `fit/embed.npz` (the items' held-out positions, [layers, items,
values]: the lens's own space, which the 3-D view draws), `fit/top4.npz`, its one version `v1/`
(k is the number of values at every layer) and `validation.json`, written by the build in the
shape a lens with nodes has, at its one k.
"""

from __future__ import annotations

import json
import os
import shutil
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, Final, List, Literal, Optional, Tuple

import numpy as np
from pydantic import BaseModel, Field

from services.jobs.workers import default_workers
from services.lenses.data import LensFilters
from services.lenses.store import HoldoutDesign

Array = np.ndarray[Any, Any]

KIND: Final = "designed_values"
VERSION = "v1"  # the lens's one version: it has no k to choose
MIN_VALUES, MAX_VALUES = 2, 20
MIN_PER_VALUE = 10  # items a value needs: each fold's fit is then left with several of them
Method = Literal["mass_mean", "logistic"]
METHODS: Dict[str, Dict[str, str]] = {
    "mass_mean": {"name": "Mass-mean",
                  "note": "each value's mean against the mean of all the other items (the two-value "
                          "lens's contrast, once per value): the value's mean sits at +1, the others' at -1"},
    "logistic": {"name": "Logistic regression",
                 "note": "logistic regression on the standardized states, the model behind a validation's "
                         "ceiling: a position is its score for the value"},
}


class DesignedValuesParams(BaseModel):
    session_id: str
    name: str
    axis: str = "label"  # the label, or a field of the items' categories
    method: Method
    values: Optional[List[str]] = None  # some of the axis's values; all of them when not given
    source: str = "residual_stream"
    token_position: int = 1
    filters: LensFilters = Field(default_factory=LensFilters)
    family_field: Optional[str] = None  # the capture's declared hold-out design, else "scene"
    whole_families: Optional[bool] = None  # family names as they are, not their first two tokens
    n_folds: int = Field(default=5, ge=2, le=20)  # stratified folds, used when the items name no families
    seed: int = 42  # a lens's default seed, so the folds are the ones the capture's other lenses are validated on
    workers: Optional[int] = None


def fit_mass_mean(states: Array, codes: Array, n_values: int) -> Tuple[Array, Array]:
    """Each value's direction as a weight [values, neurons] and an offset [values]: the two-value
    lens's reading, 2 (x - mid) . axis / |axis|^2, with the value as one side and every other item
    as the other, written as x . weight + offset."""
    from services.lenses.fit import mass_mean_axis

    weights, offsets = [], []
    for value in range(n_values):
        axis32, mid32, norm2 = mass_mean_axis(states, codes == value)
        axis, mid = axis32.astype(np.float64), mid32.astype(np.float64)
        scale = 2.0 / max(norm2, 1e-12)
        weights.append(scale * axis)
        offsets.append(-scale * float(mid @ axis))
    return np.stack(weights), np.array(offsets)


def fit_logistic(states: Array, codes: Array, n_values: int, seed: int) -> Tuple[Array, Array]:
    """The ceiling's model, its decision scores written on the raw states: the scaler's mean and
    scale folded into each value's weight and offset. With two values the model has one
    direction, kept as a pair of opposite ones, so the answer is still the highest."""
    from services.lenses.raw import ceiling_model

    scaler, model = ceiling_model(states, codes, seed)
    if list(model.classes_) != list(range(n_values)):
        raise ValueError(f"a fit saw the values {list(model.classes_)} of {n_values}")
    coef, intercept = model.coef_.astype(np.float64), model.intercept_.astype(np.float64)
    if n_values == 2:
        coef, intercept = np.vstack([-coef, coef]), np.concatenate([-intercept, intercept])
    weight = coef / scaler.scale_
    return weight, intercept - weight @ scaler.mean_


def fit_values(states: Array, codes: Array, n_values: int, method: str, seed: int) -> Tuple[Array, Array]:
    """One layer's directions by the lens's method: weight [values, neurons], offset [values]."""
    if method == "mass_mean":
        return fit_mass_mean(states, codes, n_values)
    if method == "logistic":
        return fit_logistic(states, codes, n_values, seed)
    raise ValueError(f"not a method of a lens of designed values: {method!r} ({', '.join(METHODS)})")


def positions(states: Array, weight: Array, offset: Array) -> Array:
    """[items, values]: each item's position on every value's direction."""
    found: Array = states.astype(np.float64) @ weight.astype(np.float64).T + offset
    return found


def fit_layer(states: Array, codes: Array, folds: List[Array], n_values: int, method: str, seed: int) -> Dict[str, Array]:
    """One layer of a lens: every item's position from the fold's fit that did not see it
    (`heldout` [items, values]) and the value it sits highest on there (`answers`), and the
    directions fitted on all the items (`weight`, `offset`), which read everything else."""
    n = len(states)
    held = np.full((n, n_values), np.nan)
    for test in folds:
        train = np.setdiff1d(np.arange(n), test)
        weight, offset = fit_values(states[train], codes[train], n_values, method, seed)
        held[test] = positions(states[test], weight, offset)
    weight, offset = fit_values(states, codes, n_values, method, seed)
    return {"heldout": held.astype(np.float32), "answers": held.argmax(axis=1).astype(np.int16),
            "weight": weight.astype(np.float32), "offset": offset.astype(np.float32)}


def score_layer(answers: Array, codes: Array, folds: List[Array], axis: str, n_values: int,
                designed: Dict[str, Array]) -> Dict[str, Any]:
    """One layer's entry in the validation, in the shape a lens with nodes has at one k: the
    held-out scores on the lens's own axis (scored as a validation scores its ceiling), the
    answers' agreement (AMI) with every designed axis, and the confusion counts (a row per true
    value, a column per answer)."""
    from sklearn.metrics import adjusted_mutual_info_score as ami

    from services.lenses.validate import _scores

    fold_acc = [float((answers[test] == codes[test]).mean()) for test in folds]
    fold_ami = [(float(ami(codes[test], answers[test])), len(test)) for test in folds]
    confusion = np.zeros((n_values, n_values), dtype=int)
    np.add.at(confusion, (codes, answers), 1)
    return {"heldout": {axis: _scores(codes, answers, fold_acc, fold_ami)},
            "agreement": {name: round(float(ami(known[known >= 0], answers[known >= 0])), 4)
                          for name, known in designed.items() if (known >= 0).any()},
            "confusion": confusion.tolist()}


@dataclass
class BuildPlan:
    """What a build will fit, worked out from the request before anything is fitted."""
    items: List[Any]  # the capture's records the lens takes, in capture order
    shown: List[Dict[str, Any]]  # the same items as every reader of a lens sees them
    values: List[str]  # the axis's values the lens has a node for, in the nodes' order
    codes: Array  # each item's value, as its index in `values`
    design: HoldoutDesign
    folds: List[Array]
    folding: Dict[str, Any]


def chosen_values(shown: List[Dict[str, Any]], axis: str, asked: Optional[List[str]]) -> List[str]:
    """The values a lens gets a node for: the axis's own among the items, or those of them asked
    for, always in the axis's order. Refused in words when the items have no such axis or value,
    or when the count is outside what a lens takes."""
    from services.lenses.flows import axes_of_items

    axes = axes_of_items(shown)
    if axis not in axes:
        raise ValueError(f"the items have no designed axis called {axis!r} (they have: {', '.join(axes) or 'none'})")
    found = axes[axis]
    if asked is not None:
        unknown = [value for value in asked if value not in found]
        if unknown:
            raise ValueError(f"the axis {axis!r} has no value {', '.join(map(repr, unknown))} among these items "
                             f"(it has: {', '.join(found)})")
        found = [value for value in found if value in asked]
    if not MIN_VALUES <= len(found) <= MAX_VALUES:
        raise ValueError(f"{len(found)} value{'' if len(found) == 1 else 's'} of {axis!r}; a lens of designed "
                         f"values takes {MIN_VALUES} to {MAX_VALUES} (name the ones to take in `values`)")
    return found


def plan_build(p: DesignedValuesParams) -> BuildPlan:
    """The items, values and folds of a build, or the reason it cannot be built, in words: read by
    the route (so a request is refused at once) and by the job."""
    from services.lenses.build import MAX_ITEMS
    from services.lenses.data import load_items
    from services.lenses.flows import value_of
    from services.lenses.store import default_holdout
    from services.lenses.validate import make_folds
    from services.lenses.view import _item_dict

    loaded = load_items(p.session_id, p.filters)
    every = [_item_dict(vars(r)) for r in loaded]
    values = chosen_values(every, p.axis, p.values)
    keep = [i for i, item in enumerate(every) if value_of(item, p.axis) in values]
    items, shown = [loaded[i] for i in keep], [every[i] for i in keep]
    codes = np.array([values.index(str(value_of(item, p.axis))) for item in shown])
    counts = np.bincount(codes, minlength=len(values))
    few = [f"{value!r} ({int(count)})" for value, count in zip(values, counts) if count < MIN_PER_VALUE]
    if few:
        raise ValueError(f"each value needs {MIN_PER_VALUE} items or more; too few: {', '.join(few)} "
                         "(leave a value out by naming the others in `values`)")
    if len(items) > MAX_ITEMS:
        raise ValueError(f"{len(items)} items with a value of {p.axis!r}; a lens takes up to {MAX_ITEMS} "
                         "(set filters.max_items to subsample a larger capture)")
    design = default_holdout(p.session_id)
    if p.family_field is not None:
        design = design.model_copy(update={"family_field": p.family_field or None})
    if p.whole_families is not None:
        design = design.model_copy(update={"whole_families": p.whole_families})
    folds, folding = make_folds(shown, design.family_field, p.n_folds, p.seed, design.whole_families, design.max_folds)
    check_folds(folds, codes, values)
    return BuildPlan(items, shown, values, codes, design, folds, folding)


def check_folds(folds: List[Array], codes: Array, values: List[str]) -> None:
    """Every item is held out exactly once, and every fold's fit still sees every value: otherwise
    some item could not be placed by a fit that did not see it, or a fit could never answer with
    a value. Refused in words."""
    held = np.bincount(np.concatenate(folds), minlength=len(codes)) if folds else np.zeros(len(codes), dtype=int)
    if len(folds) < 2 or (held != 1).any():
        raise ValueError(f"the folds hold out {int((held == 1).sum())} of {len(codes)} items exactly once, in "
                         f"{len(folds)} fold{'' if len(folds) == 1 else 's'}; every item must be held out once")
    for i, test in enumerate(folds):
        left = np.bincount(np.delete(codes, test), minlength=len(values))
        gone = [repr(value) for value, count in zip(values, left) if count == 0]
        if gone:
            raise ValueError(f"fold {i + 1} of {len(folds)} holds out every item of {', '.join(gone)}, so its fit "
                             "would never see that value (its items share one held-out family: name another "
                             "families field, or none for stratified folds, or leave the value out)")


def _fit_one(folder: str, layer: int, codes: Array, folds: List[Array], n_values: int, method: str,
             seed: int) -> Dict[str, Any]:
    """One layer, in a worker process: its states come from the job's work folder."""
    states = np.load(Path(folder) / "work" / f"X_L{layer:02d}.npy")
    return {"layer": layer, **fit_layer(states, codes, folds, n_values, method, seed)}


def build_designed_values(params: Dict[str, Any], ctx: Any) -> Dict[str, Any]:
    """The `designed_values_build` job: every layer's directions, every item placed held out, the
    lens with its one version and its validation. Written into a temporary folder and renamed
    into place, so a lens is either whole or absent; its pipes and hubs follow, as for any lens
    with nodes."""
    import sklearn
    from joblib import Parallel, delayed

    from services.lenses.build import _session_info, _write_brought, _write_items, _write_routes
    from services.lenses.data import load_routing, load_states, own_top4, session_dir
    from services.lenses.flows import axes_of_items
    from services.lenses.store import (
        FittedOn,
        LensManifest,
        LensSite,
        Provenance,
        VersionRecord,
        git_state,
        lens_dir,
        write_manifest,
        write_version,
    )
    from services.lenses.validate import axis_codes

    started = time.time()
    p = DesignedValuesParams.model_validate(params)
    final = lens_dir(p.session_id, p.name)
    if final.exists():
        raise FileExistsError(f"lens {p.name!r} already exists in {p.session_id}")
    ctx.progress("loading", 0, 1)
    plan = plan_build(p)
    n_values = len(plan.values)
    ids = [r.probe_id for r in plan.items]
    states = load_states(p.session_id, ids, p.source, p.token_position)
    layers = sorted(states)
    tmp = final.parent / f".tmp-{p.name}-{ctx.job_id}"
    ctx.add_temp_path(tmp)
    (tmp / "work").mkdir(parents=True)
    (tmp / "fit").mkdir()
    for layer in layers:
        np.save(tmp / "work" / f"X_L{layer:02d}.npy", states[layer])
    del states
    ctx.check_cancelled()

    ctx.progress("fitting", 0, len(layers))
    fits: Dict[int, Dict[str, Any]] = {}
    jobs = (delayed(_fit_one)(str(tmp), layer, plan.codes, plan.folds, n_values, p.method, p.seed) for layer in layers)
    for fitted in Parallel(n_jobs=p.workers or default_workers(), backend="loky", return_as="generator_unordered")(jobs):
        fits[int(fitted["layer"])] = fitted
        ctx.progress("fitting", len(fits), len(layers))
        ctx.check_cancelled()

    ctx.progress("writing", 0, 1)
    np.savez_compressed(tmp / "fit" / "values.npz", weight=np.stack([fits[layer]["weight"] for layer in layers]),
                        offset=np.stack([fits[layer]["offset"] for layer in layers]))
    # the lens's own space: the 3-D view draws it (frame.py), so the points agree with the nodes
    np.savez_compressed(tmp / "fit" / "embed.npz", embedding=np.stack([fits[layer]["heldout"] for layer in layers]))
    experts, weights = own_top4(load_routing(p.session_id, ids, p.token_position))
    np.savez_compressed(tmp / "fit" / "top4.npz", experts=experts, weights=weights.astype(np.float16))
    _write_items(tmp / "items.parquet", plan.items)

    fitted_on = FittedOn(axis=p.axis, values=plan.values, method=p.method, seed=p.seed, n_folds=p.n_folds)
    commit, dirty = git_state()
    provenance = Provenance(commit=commit, dirty=dirty, job_id=ctx.job_id,
                            created_by=ctx.store.load(ctx.job_id).created_by,
                            seconds=round(time.time() - started, 1),
                            libraries={"scikit-learn": sklearn.__version__, "numpy": np.__version__})
    write_manifest(tmp, LensManifest(
        name=p.name, kind=KIND, fitted_on=fitted_on, session_id=session_dir(p.session_id).name,
        capture=_session_info(p.session_id), site=LensSite(source=p.source, token_position=p.token_position),
        filters=p.filters, n_items=len(plan.items), layers=layers, versions=[VERSION], current=VERSION,
        provenance=provenance, holdout=plan.design))
    write_version(tmp, VersionRecord(version=VERSION, k_per_layer=[n_values] * len(layers),
                                     k_source=["designed"] * len(layers)))
    nodes = np.stack([fits[layer]["answers"] for layer in layers], axis=1)  # [items, layers]
    np.savez_compressed(tmp / VERSION / "assign.npz", nodes=nodes)

    # the families field groups the items for holding out; it describes none of them
    axes = {axis: found for axis, found in axes_of_items(plan.shown).items() if axis != plan.design.family_field}
    designed = axis_codes(plan.shown, axes)
    scores = {str(layer): {str(n_values): score_layer(fits[layer]["answers"], plan.codes, plan.folds, p.axis,
                                                      n_values, designed)} for layer in layers}
    record = {"format": 1, "kind": KIND, "fitted_on": fitted_on.model_dump(), "folds": plan.folding,
              "axes": {p.axis: plan.values}, "seeds": None, "holdout": plan.design.model_dump(),
              "selection_biased": False, "layers": scores,
              "provenance": {"commit": commit, "dirty": dirty, "job_id": ctx.job_id,
                             "seconds": provenance.seconds, "created_at": provenance.created_at}}
    (tmp / "validation.json").write_text(json.dumps(record), encoding="utf-8")
    shutil.rmtree(tmp / "work")
    os.replace(tmp, final)
    _write_routes(p.session_id, p.name, ctx)
    _write_brought(p.session_id, p.name, ctx)
    best = max(layers, key=lambda layer: scores[str(layer)][str(n_values)]["heldout"][p.axis]["kappa"])
    return {"session_id": session_dir(p.session_id).name, "name": p.name, "version": VERSION,
            "n_items": len(plan.items), "values": plan.values, "best_layer": best,
            "best_kappa": scores[str(best)][str(n_values)]["heldout"][p.axis]["kappa"],
            "seconds": round(time.time() - started, 1)}


def readings(lens_folder: Path, target_session: str, position: Optional[int] = None,
             filters: Optional[LensFilters] = None) -> Dict[str, Any]:
    """Any capture read through a lens of designed values at its site, at once: each item's
    position on every value's direction at every layer (`positions` [items][layers][values]) and
    the value it sits highest on (`answers`, as an index into `values`).

    The lens's own items, read at its own site, keep the held-out positions the build gave them
    (`held_out` true): no item of the lens is read by a fit that saw it. Every other item is read
    by the directions fitted on all the lens's items."""
    import pyarrow.parquet as pq

    from services.lenses.data import load_items, load_states, session_dir
    from services.lenses.store import read_manifest
    from services.lenses.view import _item_dict

    manifest = read_manifest(lens_folder)
    if manifest.fitted_on is None:
        raise ValueError(f"'{manifest.name}' is a {manifest.kind} lens: it has no designed values to read by")
    fitted = np.load(lens_folder / "fit" / "values.npz")
    items = load_items(target_session, filters or LensFilters())
    at = manifest.site.token_position if position is None else position
    states = load_states(target_session, [r.probe_id for r in items], manifest.site.source, at)
    at_layers = [(li, layer) for li, layer in enumerate(manifest.layers) if layer in states]
    found = np.stack([positions(states[layer], fitted["weight"][li], fitted["offset"][li]) for li, layer in at_layers],
                     axis=1) if at_layers else np.zeros((len(items), 0, len(manifest.fitted_on.values)))
    held_out = np.zeros(len(items), dtype=bool)
    if session_dir(target_session).name == manifest.session_id and at == manifest.site.token_position:
        own = pq.read_table(lens_folder / "items.parquet", columns=["probe_id"]).column("probe_id").to_pylist()
        row = {probe_id: i for i, probe_id in enumerate(own)}
        mine = [(j, row[r.probe_id]) for j, r in enumerate(items) if r.probe_id in row]
        if mine and at_layers:
            embedding = np.load(lens_folder / "fit" / "embed.npz")["embedding"]  # [layers, items, values]
            here, there = np.array([j for j, _ in mine]), np.array([i for _, i in mine])
            found[here] = embedding[[li for li, _ in at_layers]][:, there].transpose(1, 0, 2)
            held_out[here] = True
    shown = [_item_dict(vars(r)) for r in items]
    return {"lens": manifest.name, "fitted_on": manifest.fitted_on.model_dump(), "values": manifest.fitted_on.values,
            "target": target_session, "position": at, "layers": [layer for _, layer in at_layers],
            "items": [{**{k: d[k] for k in ("probe_id", "label", "categories", "step")}, "held_out": bool(held)}
                      for d, held in zip(shown, held_out)],
            "positions": np.round(found, 4).tolist(),
            "answers": found.argmax(axis=2).tolist() if at_layers else [[] for _ in items]}


def describe() -> Dict[str, Any]:
    """What the methods list says of this family: its methods, the limits a build keeps to, and
    the request's defaults."""
    defaults = DesignedValuesParams(session_id="", name="", method="mass_mean")
    return {"methods": [{"id": method, **words} for method, words in METHODS.items()],
            "min_values": MIN_VALUES, "max_values": MAX_VALUES, "min_per_value": MIN_PER_VALUE,
            "defaults": {"axis": defaults.axis, "n_folds": defaults.n_folds, "seed": defaults.seed}}
