"""Raw space beside a lens: the groupings of the fair comparison (DESIGN.md C4).

Each grouping is fitted on a fold's training items and gives (training features, held-out
features, the training items' cluster at every k), so held-out items are assigned exactly as
for UMAP lenses: by a vote of their nearest training items in that grouping's own space.

- **raw Ward:** centred and standardized states, reduced to 50 principal components, Ward;
- **raw spectral:** the same 50 components, a nearest-neighbour graph, its spectral embedding
  computed once, then k-means on the first k eigenvectors for every k;
- **relevant neurons:** the neurons whose values best separate the labels (ANOVA F), chosen inside
  the training fold, reduced to 10 components, Ward. It uses the labels, so it is compared only
  with the ceiling;
- **the ceiling:** logistic regression on the standardized states, trained on the labels: how
  separable the classes are at all, never a competitor.

**Which PCA.** The comparison's principal components are the PCA reduction's own (reductions.py):
the exact solver, the same for every seed (LENS-5). Until 2026-12-27 they came from the solver
scikit-learn picks by itself, which at a lens's size is an approximate one that draws random
numbers from the seed; its small changes moved Ward's groups a good deal. Every record that holds
raw-space lines (a validation, a search, an axes analysis) names the method that made them in
`raw_pca`; one written before the name existed was made by the approximate method and keeps its
numbers until it is run again (`with_method`). The approximate method stays callable, for
checking stored numbers.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Tuple

import numpy as np

Array = np.ndarray[Any, Any]

RAW_PCS = 50
NEURONS = 200
NEURON_PCS = 10

PcaMethod = Literal["exact", "approximate"]
RAW_PCA: PcaMethod = "exact"  # what the comparison uses, and what its records are named with
BEFORE_THE_NAME: PcaMethod = "approximate"  # what made a record that names no method


def with_method(record: Dict[str, Any]) -> Dict[str, Any]:
    """A stored record of raw-space lines, with the method that made them: its own `raw_pca`, or
    the approximate method's name for one written before records named it."""
    return {"raw_pca": BEFORE_THE_NAME, **record}


def pca_features(train: Array, test: Array, seed: int, components: int = RAW_PCS,
                 method: PcaMethod = RAW_PCA) -> Tuple[Array, Array]:
    """Standardized on the training items, then their principal components, for both sets: the PCA
    reduction's own fit and placement. `method="approximate"` gives the earlier lines instead (the
    solver scikit-learn picks, seeded), for checking numbers stored before 2026-12-27."""
    if method == "exact":
        from services.lenses.reductions import Pca, PcaSettings

        fitted = Pca.fit(train, PcaSettings(components=components), seed)
        return fitted.embedding, fitted.place(test)
    from sklearn.decomposition import PCA
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler().fit(train)
    n = max(1, min(components, train.shape[0] - 1, train.shape[1]))
    pca = PCA(n_components=n, random_state=seed).fit(scaler.transform(train))
    return (np.asarray(pca.transform(scaler.transform(train)), dtype=np.float32),
            np.asarray(pca.transform(scaler.transform(test)), dtype=np.float32))


def ward_cuts(features: Array, ks: List[int]) -> Dict[int, Array]:
    from services.lenses.groupings import Ward

    tree = Ward.fit(features)
    return {k: tree.cut(k) for k in ks}


def spectral_cuts(features: Array, ks: List[int], n_neighbors: int, seed: int) -> Dict[int, Array]:
    """Spectral clustering at every k from one embedding: k-means on its first k eigenvectors.

    The recipe is the spectral grouping's (groupings.py), with two things of the comparison's own
    kept as they were, so that a stored validation's numbers reproduce: it takes no more
    eigenvectors than the largest k asked for, and it keeps k-means' own numbering."""
    from services.lenses.groupings import EIGENVECTORS, kmeans_labels, spectral_vectors

    vectors = spectral_vectors(features, n_neighbors, min(max(ks), EIGENVECTORS, len(features) - 1), seed)
    return {k: kmeans_labels(vectors[:, :min(k, vectors.shape[1])], k, seed) for k in ks}


def relevant_neurons(train: Array, labels: Array, count: int = NEURONS) -> Array:
    """The neurons whose values best separate the labels (ANOVA F), from the given items only."""
    from sklearn.feature_selection import f_classif

    scores = np.nan_to_num(f_classif(train, labels)[0], nan=0.0)
    chosen: Array = np.argsort(-scores, kind="stable")[:count]
    return chosen


def neuron_features(train: Array, test: Array, labels: Array, seed: int,
                    method: PcaMethod = RAW_PCA) -> Tuple[Array, Array]:
    """The relevant neurons, chosen from the training items' labels only (-1: no label), reduced to
    10 components. Choosing them with the held-out labels would leak them into the score."""
    known = labels >= 0
    keep = relevant_neurons(train[known], labels[known])
    return pca_features(train[:, keep], test[:, keep], seed, NEURON_PCS, method)


def ceiling_model(train: Array, labels: Array, seed: int) -> Tuple[Any, Any]:
    """The supervised ceiling's model, fitted: a scaler that standardizes every neuron, and a
    logistic regression on the standardized states. A lens made by logistic regression is this
    same model (services/lenses/designed_values.py), so the two read alike."""
    from sklearn.linear_model import LogisticRegression
    from sklearn.preprocessing import StandardScaler

    scaler = StandardScaler().fit(train)
    return scaler, LogisticRegression(max_iter=2000, random_state=seed).fit(scaler.transform(train), labels)


def ceiling(train: Array, labels: Array, test: Array, seed: int) -> Array:
    """Logistic regression's predictions for the held-out items."""
    scaler, model = ceiling_model(train, labels, seed)
    predicted: Array = model.predict(scaler.transform(test))
    return predicted


MARK_BELOW = 0.5  # an item is marked when its co-members in the two groupings overlap less than this


def co_member_overlap(umap_nodes: Array, raw_clusters: Array) -> Array:
    """Each item's Jaccard overlap between the items sharing its UMAP node and those sharing its raw
    cluster: n_uv / (n_u + n_v - n_uv) from the two groupings' contingency table."""
    u = np.unique(umap_nodes, return_inverse=True)[1]
    v = np.unique(raw_clusters, return_inverse=True)[1]
    table = np.zeros((u.max() + 1, v.max() + 1))
    np.add.at(table, (u, v), 1)
    both = table[u, v]
    overlap: Array = both / (table.sum(axis=1)[u] + table.sum(axis=0)[v] - both)
    return overlap


def lens_marks(view: Any, folder: Path) -> Optional[Dict[str, Any]]:
    """Where a lens and raw space disagree, per layer: the items whose co-members in the
    lens's node and in the better raw grouping at the same k overlap less than MARK_BELOW
    (Jaccard), and how many sit in each node. None until the lens is validated (the raw
    groupings come from its validation, whose PCA the reply names)."""
    import json
    from collections import Counter

    if not (folder / "raw_cuts.npz").exists() or not (folder / "validation.json").exists():
        return None
    cuts = np.load(folder / "raw_cuts.npz")
    ks = [int(k) for k in cuts["ks"]]
    validation = with_method(json.loads((folder / "validation.json").read_text(encoding="utf-8")))
    comparison = validation.get("comparison", {})
    out: Dict[str, Any] = {"threshold": MARK_BELOW, "raw_pca": validation["raw_pca"], "layers": {}}
    for li, layer in enumerate(view.layers):
        k = int(view.nodes[:, li].max()) + 1
        if k not in ks:
            continue
        scored = comparison.get(str(layer), {})
        best = max(("raw_ward", "raw_spectral"),
                   key=lambda m: (scored.get(m, {}).get(str(k)) or {}).get("kappa", -1.0))
        overlap = co_member_overlap(view.nodes[:, li], cuts[best][li, ks.index(k)])
        marked = np.flatnonzero(overlap < MARK_BELOW)
        nodes = Counter(int(view.nodes[i, li]) for i in marked)
        out["layers"][str(layer)] = {"method": best, "k": k, "marked": [view.items[int(i)]["probe_id"] for i in marked],
                                     "nodes": {f"L{layer}C{node}": n for node, n in sorted(nodes.items())}}
    return out
