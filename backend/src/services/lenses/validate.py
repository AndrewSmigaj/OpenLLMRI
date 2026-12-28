"""Validating a lens: held-out scores, the k profile, and the self-check (DESIGN.md C3, C4).

**Folds.** When items name their scene family (a categories field, `scene` by default), fold i
holds out family i of every class: the paper's scheme, which tests the lens on settings it never
saw. Families are keyed by the first two tokens of their name, the paper's rule (it repaired a
leak between batches). Without families, stratified folds keep identical texts together, and the
result is marked weaker.

**Held-out scoring,** per layer and fold: the lens's reduction and its grouping are fitted on the
training items, the held-out items are placed in that space and each is assigned by a
distance-weighted vote of its 15 nearest training items, whatever the grouping, so the scores of
two kinds of lens compare; a cluster predicts the majority value of its training items on each
axis. Reported per axis: Cohen's kappa and accuracy over all held-out items, the worst
fold's accuracy, and the adjusted mutual information between assigned clusters and true values.

**The k profile,** per layer, for every k from 2 to 10: the silhouette of the lens's own
embedding, agreement across three seeds (mean ARI; left empty for a lens with no seed in it, where
a 1.00 would read as stability and be only the absence of chance), agreement with each designed
axis and each pair of axes (in-sample AMI), and the held-out scores above.

**The self-check** runs in every build: the build's settings must find structure planted in a
synthetic layer shaped like residuals (5 classes in 2 groups), and find none in a null layer.
"""

from __future__ import annotations

import itertools
from typing import TYPE_CHECKING, Any, Dict, List, Optional, Sequence, Tuple

import numpy as np
from pydantic import BaseModel, Field

from services.jobs.workers import default_workers
from services.lenses.groupings import WARD, GroupingSettings
from services.lenses.raw import RAW_PCA, PcaMethod

if TYPE_CHECKING:
    from services.lenses.reductions import LayerSettings

Array = np.ndarray[Any, Any]

K_RANGE = range(2, 11)
VOTE_NEIGHBOURS = 15


class ValidateParams(BaseModel):
    session_id: str
    name: str
    family_field: Optional[str] = None  # the categories field naming each item's family; the lens's design when not given
    whole_families: Optional[bool] = None  # family names as they are, not their first two tokens
    n_folds: int = Field(5, ge=2, le=20)  # stratified folds, used when there are no families
    seeds: int = Field(3, ge=1, le=10)  # the lens's own seed and the ones after it
    workers: Optional[int] = None


def family_key(name: str, whole: bool = False) -> str:
    """A scene family from a scene name: its first two tokens (the paper's rule), or the whole name
    when asked (for family names with more than two parts that name different families)."""
    return str(name) if whole else "_".join(str(name).split("_")[:2])


def family_keys(items: Sequence[Dict[str, Any]], family_field: Optional[str], whole: bool = False) -> Optional[List[str]]:
    """Each item's family, or None unless every item names one (or no field is given)."""
    if not family_field:
        return None
    names = [item.get("categories", {}).get(family_field) for item in items]
    if any(name is None for name in names):
        return None
    return [family_key(str(name), whole) for name in names]


def crossing_families(labels: Sequence[str], keys: Sequence[str]) -> List[str]:
    """The families that hold more than one label."""
    seen: Dict[str, set[str]] = {}
    for label, key in zip(labels, keys):
        seen.setdefault(key, set()).add(label)
    return sorted(key for key, found in seen.items() if len(found) > 1)


def merge_folds(folds: List[Array], n_folds: Optional[int]) -> Tuple[List[Array], Optional[int]]:
    """At most n_folds folds: family folds are merged round-robin (each still holds out whole
    families), so a set with many families doesn't multiply the cost. Returns the folds and how
    many they were merged from (None when nothing merged)."""
    if n_folds is None or len(folds) <= n_folds:
        return folds, None
    return [np.sort(np.concatenate(folds[i::n_folds])) for i in range(n_folds)], len(folds)


BALANCE_STARTS = 8  # the splitter's assignment and seven seeded random ones


def balanced_groups(labels: Sequence[str], keys: Sequence[str], n_folds: int, seed: int) -> List[Array]:
    """Whole families into `n_folds` folds, each held-out fold's class shares as near the overall
    shares as the families allow (DESIGN.md C4, LENS-24).

    From `StratifiedGroupKFold`'s seeded assignment, and from seeded random ones, it moves single
    families and swaps pairs between folds while that lowers, in order: how far fold sizes fall
    outside half to one and a half times the average; the largest gap between any fold's class
    shares and the overall ones; and the size-weighted sum of every fold's squared gaps. The last
    keeps the search moving when a change leaves the worst fold as it is. The best assignment over
    the starts is kept; deterministic for a seed. Returns each fold's item indices."""
    from sklearn.model_selection import StratifiedGroupKFold

    names = sorted(set(keys))
    classes = sorted(set(labels))
    family = {name: i for i, name in enumerate(names)}
    counts = np.zeros((len(names), len(classes)))
    for label, key in zip(labels, keys):
        counts[family[key], classes.index(label)] += 1
    total = counts.sum(axis=0)
    share = total / total.sum()
    low, high = 0.5 * total.sum() / n_folds, 1.5 * total.sum() / n_folds

    def cost(assign: Array) -> Tuple[float, float, float]:
        sums = np.stack([counts[assign == k].sum(axis=0) for k in range(n_folds)])
        sizes = sums.sum(axis=1)
        if (sizes == 0).any():
            return (float("inf"), float("inf"), float("inf"))
        excess = float(np.clip(low - sizes, 0, None).sum() + np.clip(sizes - high, 0, None).sum())
        gaps = sums / sizes[:, None] - share
        return (round(excess, 9), round(float(np.abs(gaps).max()), 9),
                round(float((sizes[:, None] * gaps ** 2).sum()), 9))

    def improve(fold_of: Array) -> Tuple[Array, Tuple[float, float, float]]:
        best = cost(fold_of)
        improved = True
        while improved:
            improved = False
            for i in range(len(names)):
                for k in range(n_folds):
                    if k != fold_of[i]:
                        trial = fold_of.copy()
                        trial[i] = k
                        found = cost(trial)
                        if found < best:
                            fold_of, best, improved = trial, found, True
            for i, j in itertools.combinations(range(len(names)), 2):
                if fold_of[i] != fold_of[j]:
                    trial = fold_of.copy()
                    trial[i], trial[j] = fold_of[j], fold_of[i]
                    found = cost(trial)
                    if found < best:
                        fold_of, best, improved = trial, found, True
        return fold_of, best

    start = np.zeros(len(names), dtype=int)
    splitter = StratifiedGroupKFold(n_splits=n_folds, shuffle=True, random_state=seed)
    for k, (_, held) in enumerate(splitter.split(np.zeros(len(labels)), labels, groups=keys)):
        for j in held:
            start[family[keys[j]]] = k
    rng = np.random.default_rng(seed)
    best_fold_of, best_cost = improve(start)
    for _ in range(BALANCE_STARTS - 1):
        fold_of, found = improve(rng.integers(0, n_folds, len(names)))
        if found < best_cost:
            best_fold_of, best_cost = fold_of, found
    item_fold = np.array([best_fold_of[family[key]] for key in keys])
    return [np.flatnonzero(item_fold == k) for k in range(n_folds)]


def class_balance(labels: Sequence[str], folds: Sequence[Array]) -> Dict[str, Any]:
    """Each fold's class shares, held out and in training, and the worst gap of each from the
    overall shares: how evenly folds of whole families hold the classes."""
    classes = sorted(set(labels))
    codes = np.array([classes.index(label) for label in labels])
    overall = np.bincount(codes, minlength=len(classes)) / len(codes)
    everything = np.arange(len(codes))
    held, trained = [], []
    for fold in folds:
        rest = np.setdiff1d(everything, fold)
        held.append(np.bincount(codes[fold], minlength=len(classes)) / max(1, len(fold)))
        trained.append(np.bincount(codes[rest], minlength=len(classes)) / max(1, len(rest)))
    return {"classes": classes,
            "held_out": [[round(float(v), 4) for v in row] for row in held],
            "training": [[round(float(v), 4) for v in row] for row in trained],
            "worst_held_out_gap": round(float(np.abs(np.array(held) - overall).max()), 4),
            "worst_training_gap": round(float(np.abs(np.array(trained) - overall).max()), 4)}


def make_folds(items: Sequence[Dict[str, Any]], family_field: Optional[str], n_folds: int, seed: int,
               whole: bool = False, max_folds: Optional[int] = None) -> Tuple[List[Array], Dict[str, Any]]:
    """Each fold's held-out item indices, and how the folds were made. When a family holds more than
    one label, holding out family i of every label would leave its other items in training, so the
    folds hold out whole families instead, with each fold's class shares kept as near the overall
    shares as the families allow (`balanced_groups`; `balance` records how near).
    Family folds beyond `max_folds` merge round-robin (`merged_from` says how many there were)."""
    from sklearn.model_selection import StratifiedGroupKFold

    labels = [str(item.get("label")) for item in items]
    keys = family_keys(items, family_field, whole)
    crossing = crossing_families(labels, keys) if keys is not None else []
    if keys is not None and crossing and len(set(keys)) >= 2:
        count = min(n_folds, len(set(keys)))
        folds = balanced_groups(labels, keys, count, seed)
        return folds, {"kind": "whole scene families, grouped (a family holds more than one label)",
                       "field": family_field, "n_folds": count, "weaker": False, "whole": whole,
                       "crossing": crossing[:20], "n_crossing": len(crossing),
                       "balance": class_balance(labels, folds)}
    if keys is not None and not crossing:
        families: Dict[str, List[str]] = {}
        for label, key in zip(labels, keys):
            if key not in families.setdefault(label, []):
                families[label].append(key)
        for label in families:
            families[label].sort()
        count = max(len(found) for found in families.values())
        folds = []
        for i in range(count):
            held = {(label, found[i]) for label, found in families.items() if i < len(found)}
            folds.append(np.array([j for j, pair in enumerate(zip(labels, keys)) if pair in held]))
        folds, merged = merge_folds(folds, max_folds)
        how: Dict[str, Any] = {"kind": "scene families", "field": family_field, "n_folds": len(folds),
                               "weaker": False, "whole": whole, "families": families}
        if merged:
            how["merged_from"] = merged
        return folds, how
    texts = [item.get("input_text") or item["probe_id"] for item in items]
    splitter = StratifiedGroupKFold(n_splits=n_folds, shuffle=True, random_state=seed)
    folds = [np.asarray(test) for _, test in splitter.split(np.zeros(len(items)), labels, groups=texts)]
    return folds, {"kind": "stratified, identical texts kept together", "n_folds": n_folds, "weaker": True}


def axis_codes(items: Sequence[Dict[str, Any]], axes: Dict[str, List[str]]) -> Dict[str, Array]:
    """Each designed axis as integer codes per item (-1 where an item has no value)."""
    from services.lenses.flows import value_of

    return {axis: np.array([values.index(v) if (v := value_of(item, axis)) in values else -1 for item in items])
            for axis, values in axes.items()}


def nearest(points: Array, reference: Array, n: int = VOTE_NEIGHBOURS) -> Tuple[Array, Array]:
    """Each point's `n` nearest reference points, nearest first: their indices and distances."""
    distance = np.linalg.norm(points[:, None, :] - reference[None, :, :], axis=-1)
    near = np.argsort(distance, axis=1)[:, :n]
    return near, np.take_along_axis(distance, near, axis=1)


def vote(near: Array, dist: Array, cut: Array, k: int) -> Tuple[Array, Array]:
    """Each point's cluster by a vote of its nearest reference points (`nearest`), weighted by
    1/distance, and the winning cluster's share of the vote. Held-out items in validation and
    items read through a lens are assigned the same way."""
    weight = 1.0 / (dist + 1e-9)
    votes = np.zeros((len(near), k))
    np.add.at(votes, (np.repeat(np.arange(len(near)), near.shape[1]), cut[near].ravel()), weight.ravel())
    assigned: Array = votes.argmax(axis=1)
    share: Array = votes.max(axis=1) / votes.sum(axis=1)
    return assigned, share


def _majority(cut: Array, codes: Array, k: int) -> Array:
    """Each cluster's most common value on an axis among its (training) items; -1 if it has none."""
    out = np.full(k, -1)
    for c in range(k):
        values = codes[(cut == c) & (codes >= 0)]
        if values.size:
            out[c] = np.bincount(values).argmax()
    return out


def _scores(truth: Array, predicted: Array, fold_acc: List[float], fold_ami: List[Tuple[float, int]]) -> Dict[str, float]:
    """Kappa and accuracy over every held-out item; the worst fold; AMI per fold, averaged by size
    (cluster numbers from different folds don't compare, axis values do)."""
    from sklearn.metrics import cohen_kappa_score

    kappa = cohen_kappa_score(truth, predicted) if len(set(truth.tolist())) > 1 else 0.0
    sizes = sum(size for _, size in fold_ami)
    return {"kappa": round(float(kappa), 4), "accuracy": round(float((truth == predicted).mean()), 4),
            "worst_fold": round(float(min(fold_acc)), 4) if fold_acc else 0.0,
            "ami": round(float(sum(a * size for a, size in fold_ami) / sizes), 4) if sizes else 0.0}


def heldout_scores(states: Array, folds: List[Array], codes: Dict[str, Array], settings: LayerSettings,
                   seed: int, ks: Optional[Sequence[int]] = None,
                   grouping: GroupingSettings = WARD) -> Dict[int, Dict[str, Dict[str, float]]]:
    """Held-out scores per k and axis (see the module notes): for each fold, the lens's reduction
    and grouping fitted on the training items, the held-out items placed and assigned by the vote.
    Validation and lens search score the same way. Every k is a cut of one grouping per fold."""
    from sklearn.metrics import adjusted_mutual_info_score as ami

    from services.lenses import groupings, reductions

    n = len(states)
    ks = [k for k in (ks if ks is not None else K_RANGE) if k < n]
    held: Dict[int, Dict[str, Dict[str, List[Any]]]] = {
        k: {axis: {"truth": [], "pred": [], "acc": [], "ami": []} for axis in codes} for k in ks}
    for test in folds:
        train = np.setdiff1d(np.arange(n), test)
        fitted = reductions.fit(states[train], settings, seed)
        train_emb, test_emb = fitted.embedding, fitted.place(states[test])
        grouped = groupings.fit(train_emb, grouping, seed, max(ks, default=1))
        near, dist = nearest(test_emb, train_emb)
        for k in ks:
            train_cut = grouped.cut(k)
            assigned = vote(near, dist, train_cut, k)[0]
            for axis, c in codes.items():
                keep = c[test] >= 0
                if not keep.any():
                    continue
                truth, predicted = c[test][keep], _majority(train_cut, c[train], k)[assigned][keep]
                record = held[k][axis]
                record["truth"].append(truth)
                record["pred"].append(predicted)
                record["acc"].append(float((truth == predicted).mean()))
                record["ami"].append((float(ami(truth, assigned[keep])), int(keep.sum())))
    return {k: {axis: _scores(np.concatenate(r["truth"]), np.concatenate(r["pred"]), r["acc"], r["ami"])
                for axis, r in held[k].items() if r["truth"]} for k in ks}


def validate_layer(states: Array, embedding: Array, folds: List[Array], codes: Dict[str, Array],
                   settings: LayerSettings, seed: int, seeds: int,
                   decoy_codes: Optional[Dict[str, List[Array]]] = None,
                   grouping: GroupingSettings = WARD) -> Dict[str, Any]:
    """One layer's k profile: in-sample measures on the lens's own embedding grouped as the lens
    groups it, agreement across seeds, and held-out scores, for every k. With `decoy_codes` (random values per axis, the axes
    analysis's chance level), each k also holds the decoys' held-out AMI and kappa per axis: the
    same folds and fits score them, so they cost no fit."""
    from sklearn.metrics import adjusted_mutual_info_score as ami
    from sklearn.metrics import adjusted_rand_score as ari
    from sklearn.metrics import silhouette_score

    from services.lenses import groupings, reductions

    n = len(states)
    ks = [k for k in K_RANGE if k < n]
    top = max(ks, default=1)
    own = groupings.fit(embedding, grouping, seed, top)
    cuts = {k: own.cut(k) for k in ks}
    seed_cuts = []
    for extra in range(1, seeds):
        other = groupings.fit(reductions.fit(states, settings, seed + extra).embedding, grouping, seed + extra, top)
        seed_cuts.append({k: other.cut(k) for k in ks})
    joint = {f"{a}×{b}": np.where((codes[a] >= 0) & (codes[b] >= 0), codes[a] * 1000 + codes[b], -1)
             for a, b in itertools.combinations(codes, 2)}
    every = {**codes, **joint}
    fake = {f"{axis}#{i}": c for axis, found in (decoy_codes or {}).items() for i, c in enumerate(found)}
    held = heldout_scores(states, folds, {**codes, **fake}, settings, seed, ks, grouping)

    profile: Dict[str, Any] = {}
    for k in ks:
        profile[str(k)] = {
            "silhouette": round(float(silhouette_score(embedding, cuts[k])), 4),
            "seed_ari": round(float(np.mean([ari(cuts[k], other[k]) for other in seed_cuts])), 4) if seed_cuts else None,
            "agreement": {name: round(float(ami(v[v >= 0], cuts[k][v >= 0])), 4) for name, v in every.items() if (v >= 0).any()},
            "heldout": {axis: scores for axis, scores in held[k].items() if axis not in fake},
        }
        if decoy_codes:
            profile[str(k)]["decoys"] = {
                axis: {measure: [held[k][f"{axis}#{i}"][measure] for i in range(len(found)) if f"{axis}#{i}" in held[k]]
                       for measure in ("ami", "kappa")} for axis, found in decoy_codes.items()}
    return profile


RAW_METHODS = ("raw_ward", "raw_spectral", "neurons")


def compare_layer(states: Array, folds: List[Array], labels: Array, n_neighbors: int,
                  seed: int, full_cuts: bool = True, pca: PcaMethod = RAW_PCA
                  ) -> Tuple[Dict[str, Any], Dict[str, Dict[int, Array]]]:
    """The fair comparison at one layer, on the label: raw groupings scored on the same folds and
    at every k as the lens (held-out items assigned by the same vote), the supervised
    ceiling, and every item's raw cluster at every k on all the data (for disagreement marks;
    skipped with `full_cuts=False`). `pca` is the comparison's PCA (raw.py): the exact one,
    unless a check of numbers stored before it asks for the approximate one."""
    from sklearn.metrics import adjusted_mutual_info_score as ami

    from services.lenses.raw import ceiling, neuron_features, pca_features, spectral_cuts, ward_cuts

    n = len(states)
    ks = [k for k in K_RANGE if k < n]
    records: Dict[str, Dict[int, Dict[str, List[Any]]]] = {
        m: {k: {"truth": [], "pred": [], "acc": [], "ami": []} for k in ks} for m in RAW_METHODS}
    top: Dict[str, List[Any]] = {"truth": [], "pred": [], "acc": [], "ami": []}
    for test in folds:
        train = np.setdiff1d(np.arange(n), test)
        y_train, y_test = labels[train], labels[test]
        keep = y_test >= 0
        if not keep.any() or len(set(y_train[y_train >= 0].tolist())) < 2:
            continue
        tr50, te50 = pca_features(states[train], states[test], seed, method=pca)
        trn, ten = neuron_features(states[train], states[test], y_train, seed, pca)
        groupings = {"raw_ward": (tr50, te50, ward_cuts(tr50, ks)),
                     "raw_spectral": (tr50, te50, spectral_cuts(tr50, ks, n_neighbors, seed)),
                     "neurons": (trn, ten, ward_cuts(trn, ks))}
        for method, (tr, te, cuts) in groupings.items():
            near, dist = nearest(te, tr)
            for k in ks:
                assigned = vote(near, dist, cuts[k], k)[0]
                truth, predicted = y_test[keep], _majority(cuts[k], y_train, k)[assigned][keep]
                record = records[method][k]
                record["truth"].append(truth)
                record["pred"].append(predicted)
                record["acc"].append(float((truth == predicted).mean()))
                record["ami"].append((float(ami(truth, assigned[keep])), int(keep.sum())))
        known = y_train >= 0
        predicted = ceiling(states[train][known], y_train[known], states[test], seed)[keep]
        top["truth"].append(y_test[keep])
        top["pred"].append(predicted)
        top["acc"].append(float((y_test[keep] == predicted).mean()))
        top["ami"].append((float(ami(y_test[keep], predicted)), int(keep.sum())))

    def score(r: Dict[str, List[Any]]) -> Optional[Dict[str, float]]:
        return _scores(np.concatenate(r["truth"]), np.concatenate(r["pred"]), r["acc"], r["ami"]) if r["truth"] else None

    comparison: Dict[str, Any] = {m: {str(k): score(records[m][k]) for k in ks} for m in RAW_METHODS}
    comparison["ceiling"] = score(top)
    if not full_cuts:
        return comparison, {}
    everything, _ = pca_features(states, states, seed, method=pca)
    full = {"raw_ward": ward_cuts(everything, ks), "raw_spectral": spectral_cuts(everything, ks, n_neighbors, seed)}
    return comparison, full


PLANTED_PASS = 0.9  # ARI of the planted layer's 5-cut with its classes
NULL_PASS = 0.1  # AMI of the null layer's 5-cut with labels that carry no signal (it wanders to ~0.08 at 100 items)
LATENT = 8  # the planted structure lives in a small space, so its clarity doesn't depend on the layer's width


def planted_layers(n: int, dim: int, seed: int) -> Tuple[Array, Array, Array, Array]:
    """A planted layer (5 classes in 2 groups) and a null layer, both shaped like residuals: the
    structure lives in an 8-dimensional space mapped into the layer's width, under a large shared
    component and uneven dimension scales, with a little noise in every dimension.
    Returns (planted, classes, null, null labels)."""
    rng = np.random.default_rng(seed)
    mean = rng.normal(size=dim) * 8
    scale = np.exp(rng.normal(size=dim) * 0.5)
    mapping = rng.normal(size=(LATENT, dim)) / np.sqrt(LATENT)
    classes = np.arange(n) % 5
    groups = np.array([0, 0, 1, 1, 1])[classes]
    latent = (rng.normal(size=(2, LATENT))[groups] * 4.0 + rng.normal(size=(5, LATENT))[classes] * 1.2
              + rng.normal(size=(n, LATENT)) * 0.35)
    planted = mean + (latent @ mapping) * scale + rng.normal(size=(n, dim)) * 0.05 * scale
    null = mean + ((rng.normal(size=(n, LATENT)) * 0.35) @ mapping) * scale + rng.normal(size=(n, dim)) * 0.05 * scale
    return planted.astype(np.float32), classes, null.astype(np.float32), rng.integers(0, 5, size=n)


def self_check(n: int, dim: int, settings: LayerSettings, seed: int,
               grouping: GroupingSettings = WARD) -> Dict[str, Any]:
    """The build's own settings and grouping must find the planted classes, and nothing in a null
    layer.

    It runs at the lens's own item count, so settings too coarse for classes of that size (more
    neighbours than a class has items) fail it. The planted classes sit in two groups; whether the
    2-cut also finds the groups is reported, not required: UMAP keeps local structure, and the
    groups' distances can be lost (both levels show only when class and group separations are
    comparable)."""
    from sklearn.metrics import adjusted_mutual_info_score as ami
    from sklearn.metrics import adjusted_rand_score as ari

    from services.lenses import groupings, reductions

    planted, classes, null, labels = planted_layers(n, dim, seed)
    embedding = reductions.fit(planted, settings, seed).embedding
    grouped = groupings.fit(embedding, grouping, seed)
    found5 = float(ari(classes, grouped.cut(5)))
    found2 = float(ari(np.array([0, 0, 1, 1, 1])[classes], grouped.cut(2)))
    null_ami = float(ami(labels, groupings.fit(reductions.fit(null, settings, seed).embedding, grouping, seed).cut(5)))
    planted_ok, null_ok = found5 >= PLANTED_PASS, null_ami <= NULL_PASS
    return {"passed": bool(planted_ok and null_ok), "items": n, "dims": dim,
            "planted": {"ari_k5": round(found5, 4), "passed": bool(planted_ok),
                        "groups_ari_k2": round(found2, 4), "levels": groupings.suggest_k(embedding, grouped)["levels"]},
            "null": {"ami_k5": round(null_ami, 4), "passed": bool(null_ok)},
            "thresholds": {"planted_ari": PLANTED_PASS, "null_ami": NULL_PASS}}


def _validate_one(folder: str, layer: int, embedding: Array, folds: List[Array], codes: Dict[str, Array],
                  settings: LayerSettings, seed: int, seeds: int,
                  decoy_codes: Optional[Dict[str, List[Array]]] = None, grouping: GroupingSettings = WARD
                  ) -> Tuple[int, Dict[str, Any], Dict[str, Any], Dict[str, Dict[int, Array]]]:
    """One layer, in a worker process: its states come from the job's work folder."""
    from pathlib import Path

    states = np.load(Path(folder) / f"X_L{layer:02d}.npy")
    profile = validate_layer(states, embedding[:, :settings.width], folds, codes, settings, seed, seeds,
                             decoy_codes, grouping)
    comparison, full = compare_layer(states, folds, codes["label"], settings.comparison_neighbors, seed) \
        if "label" in codes and (codes["label"] >= 0).any() else ({}, {})
    return layer, profile, comparison, full


def _write_raw_cuts(folder: Any, layers: List[int], full: Dict[int, Dict[str, Dict[int, Array]]]) -> None:
    """Every item's raw cluster at every layer and k, on all the data: `raw_cuts.npz` holds, per
    method, an array [layers, k from 2, items] (for the disagreement marks)."""
    first = next((cuts for cuts in full.values() if cuts), None)
    if first is None:
        return
    ks = sorted(next(iter(first.values())))
    arrays = {method: np.stack([np.stack([full[layer][method][k] for k in ks]) for layer in layers]).astype(np.int16)
              for method in first}
    tmp = folder / ".raw_cuts.tmp.npz"
    np.savez_compressed(tmp, ks=np.array(ks), **arrays)
    tmp.replace(folder / "raw_cuts.npz")


def validate_lens(params: Dict[str, Any], ctx: Any) -> Dict[str, Any]:
    """The `lens_validate` job: every layer's k profile and held-out scores, written to the lens's
    `validation.json` (it doesn't depend on the version: every k from 2 to 10 is scored)."""
    import json
    import os
    import shutil
    import time

    from joblib import Parallel, delayed

    from services.lenses.axes import decoy_sets, decoy_units
    from services.lenses.data import load_states
    from services.lenses.flows import axes_of
    from services.lenses.groupings import grouping_settings
    from services.lenses.store import answers, git_state, lens_dir, read_manifest, resolve_holdout
    from services.lenses.view import open_lens

    started = time.time()
    p = ValidateParams.model_validate(params)
    folder = lens_dir(p.session_id, p.name)
    manifest = read_manifest(folder)
    design = resolve_holdout(folder, manifest, p.family_field, p.whole_families)
    view = open_lens(p.session_id, p.name)
    # The families field groups the items for holding out; it describes none of them (axes, routes)
    axes = {axis: values for axis, values in axes_of(view).items() if axis != design.family_field}
    codes = axis_codes(view.items, axes)
    folds, folding = make_folds(view.items, design.family_field, p.n_folds, manifest.settings.seed,
                                design.whole_families, design.max_folds)
    # Decoys drawn within each label value, the axes analysis's chance level: the same draw it scores
    # (services/lenses/axes.py, decoy_sets)
    families, texts = decoy_units(view.items, design.family_field, design.whole_families)
    decoy_codes, decoy_record = decoy_sets({axis: c for axis, c in codes.items() if len(axes[axis]) >= 2},
                                           families, texts, manifest.settings.seed)
    ctx.progress("loading", 0, 1)
    work = folder / f".tmp-validate-{ctx.job_id}"
    ctx.add_temp_path(work)
    work.mkdir()
    states = load_states(manifest.session_id, [item["probe_id"] for item in view.items],
                         manifest.site.source, manifest.site.token_position)
    for layer in view.layers:
        np.save(work / f"X_L{layer:02d}.npy", states[layer])
    del states
    embeddings = np.load(folder / "fit" / "embed.npz")["embedding"]
    s = manifest.settings
    workers = p.workers or default_workers()
    grouping = grouping_settings(s)
    # with no seed in the lens, another seed gives the same lens: nothing to compare, and nothing fitted
    seeds = p.seeds if answers(manifest)["seeded"] else None
    tasks = (delayed(_validate_one)(str(work), layer, embeddings[li], folds, codes, s.at(li), s.seed, seeds or 1,
                                    decoy_codes, grouping)
             for li, layer in enumerate(view.layers))
    profiles: Dict[str, Any] = {}
    comparisons: Dict[str, Any] = {}
    full: Dict[int, Dict[str, Dict[int, Array]]] = {}
    ctx.progress("validating", 0, len(view.layers))
    for layer, profile, comparison, cuts in Parallel(n_jobs=workers, backend="loky", return_as="generator_unordered")(tasks):
        profiles[str(layer)], comparisons[str(layer)], full[layer] = profile, comparison, cuts
        ctx.progress("validating", len(profiles), len(view.layers))
        ctx.check_cancelled()
    _write_raw_cuts(folder, view.layers, full)
    commit, dirty = git_state()
    record: Dict[str, Any] = {"format": 1, "folds": folding, "axes": axes, "seeds": seeds, "vote_neighbours": VOTE_NEIGHBOURS,
              "raw_pca": RAW_PCA,  # the PCA under the comparison's raw-space lines (raw.py)
              "holdout": design.model_dump(),
              # Settings chosen on held-out scores of these items (a search, a held-out preview)
              # make these scores optimistic; a search's test portion is the honest one
              "selection_biased": manifest.settings.chosen_on_heldout(),
              "decoys": {**decoy_record, "given_per": "families" if families is not None else "texts"},
              "layers": {str(layer): profiles[str(layer)] for layer in view.layers},
              "comparison": {str(layer): comparisons[str(layer)] for layer in view.layers},
              "provenance": {"commit": commit, "dirty": dirty, "job_id": ctx.job_id,
                             "seconds": round(time.time() - started, 1),
                             "created_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}}
    tmp = folder / ".validation.json.tmp"
    tmp.write_text(json.dumps(record), encoding="utf-8")
    os.replace(tmp, folder / "validation.json")
    shutil.rmtree(work)
    return {"session_id": manifest.session_id, "name": p.name, "folds": folding["n_folds"],
            "weaker": folding["weaker"], "seconds": record["provenance"]["seconds"]}
