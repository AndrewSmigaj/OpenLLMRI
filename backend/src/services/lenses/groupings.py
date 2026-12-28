"""The groupings a lens can cut a layer into nodes with (DESIGN.md C, LENS-58): what turns the
items of one layer, placed in the lens's own space, into groups at any k.

A grouping is fitted on one layer's embedding. Fitted, it gives the items' nodes at every k it
answers, numbered from 0 by first appearance in item order. Each also says what a form or an
agent needs in order to offer it: a label, a sentence, whether it has a tree, whether the seed
matters, and the settings it reads.

- **Ward** (`ward`): a merge tree. Every k is a cut of it, and its clear levels can suggest k.
  It has no chance in it.
- **Spectral** (`spectral`): a nearest-neighbour graph on the embedding, its first ten
  eigenvectors worked out once, then k-means on the first k of them: the raw-space comparison's
  recipe (LENS-5). The count is fixed, so a cut at k never depends on which other k were asked
  for (asked for fewer, the eigenvectors of a graph that falls into separate parts come out
  different).
- **K-means** (`kmeans`): at each k, ten starts from the lens's seed.

A lens keeps what makes a new k a new version with no refit: Ward's trees (`fit/ward.npz`), or,
for a grouping without a tree, every cut from 1 to `SAVED_K` (`fit/cuts.npz`: layers by k by
items). The k suggestions work from any grouping's cuts; the tree's levels need a tree.

A lens has one grouping, named in its settings (`grouping`); settings written before the word
could differ are Ward's. A new grouping is its `Grouping` class and a line in `GroupingName` and
in `GROUPINGS`.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any, ClassVar, Dict, List, Literal, Optional, Sequence, Type

import numpy as np
from pydantic import BaseModel, Field, model_validator

Array = np.ndarray[Any, Any]

GroupingName = Literal["ward", "spectral", "kmeans"]

SAVED_K = 20  # a lens whose grouping has no tree keeps every cut from 1 to this
EIGENVECTORS = 10  # spectral's, whatever k is asked for
GRAPH_NEIGHBOURS = 15  # spectral's graph, to start
STARTS = 10  # k-means' starts at each k


class GroupingSettings(BaseModel):
    """How a lens groups each layer's items into nodes: the lens's, not a layer's, and flat beside
    its other settings."""
    grouping: GroupingName = "ward"
    grouping_neighbors: Optional[int] = Field(default=None, ge=2, le=200)  # spectral's graph: no other has one

    @model_validator(mode="after")
    def _neighbours_only_for_a_graph(self) -> "GroupingSettings":
        """Spectral without its neighbours takes the starting count, and records it. Sent for a
        grouping that has no graph they are refused: they would be ignored without a word."""
        reads = grouping(self.grouping).starts
        if "grouping_neighbors" in reads:
            if self.grouping_neighbors is None:
                self.grouping_neighbors = int(reads["grouping_neighbors"])
        elif self.grouping_neighbors is not None:
            raise ValueError(f"grouping_neighbors: a {grouping(self.grouping).label} grouping has no graph "
                             "(only spectral takes neighbours)")
        return self


def grouping_settings(settings: Any) -> GroupingSettings:
    """A lens's grouping as held in any settings object or dict (a lens's settings, a build's, a
    preview's), with whatever else the object holds left behind."""
    data = settings.model_dump() if isinstance(settings, BaseModel) else dict(settings)
    return GroupingSettings.model_validate({key: data[key] for key in GroupingSettings.model_fields if key in data})


def by_first_appearance(labels: Array) -> Array:
    """Node ids numbered from 0 in the order the items first show them."""
    first: Dict[int, int] = {}
    for label in labels:
        first.setdefault(int(label), len(first))
    return np.array([first[int(label)] for label in labels], dtype=np.int16)


def ward_tree(embedding: Array) -> Array:
    from scipy.cluster.hierarchy import linkage

    return np.asarray(linkage(embedding, "ward"), dtype=np.float64)


def cut_tree(tree: Array, k: int) -> Array:
    """Node ids 0..k-1 for a cut of the tree, numbered by first appearance in item order."""
    from scipy.cluster.hierarchy import fcluster

    return by_first_appearance(fcluster(tree, t=k, criterion="maxclust"))


def spectral_vectors(features: Array, n_neighbors: int, count: int, seed: int) -> Array:
    """The first `count` eigenvectors of a nearest-neighbour graph on the features: each item's
    `n_neighbors` nearest, itself left out, made symmetric."""
    from sklearn.manifold import spectral_embedding
    from sklearn.neighbors import kneighbors_graph

    graph = kneighbors_graph(features, n_neighbors=max(2, min(n_neighbors, len(features) - 1)), include_self=False)
    graph = 0.5 * (graph + graph.T)
    return np.asarray(spectral_embedding(graph, n_components=count, drop_first=False, random_state=seed))


def kmeans_labels(features: Array, k: int, seed: int) -> Array:
    """K-means' own labels at k, from ten starts drawn by the seed."""
    from sklearn.cluster import KMeans

    return np.asarray(KMeans(n_clusters=k, n_init=STARTS, random_state=seed).fit_predict(features))


class Grouping(ABC):
    """One layer, grouped."""

    id: ClassVar[str]
    label: ClassVar[str]
    note: ClassVar[str]  # what its groups are, in a sentence
    has_tree: ClassVar[bool]  # any k is a cut of one tree, whose levels can suggest k
    seeded: ClassVar[bool]  # whether another seed gives other groups
    starts: ClassVar[Dict[str, int]] = {}  # the settings it reads, each with the value it starts from

    def __init__(self, k_max: int) -> None:
        self.k_max = k_max  # the largest k it answers
        self._cuts: Dict[int, Array] = {}

    @classmethod
    @abstractmethod
    def fit(cls, embedding: Array, settings: GroupingSettings, seed: int, k_max: int) -> "Grouping":
        """Fitted on one layer's items in the lens's space [N, D], to answer every k up to
        `k_max` (a tree answers any k whatever is asked)."""

    @abstractmethod
    def _cut(self, k: int) -> Array:
        """The items' nodes at k."""

    def cut(self, k: int) -> Array:
        """Node ids 0..k-1, numbered by first appearance in item order."""
        if not 1 <= k <= self.k_max:
            raise ValueError(f"k must be between 1 and {self.k_max}, got {k}")
        if k not in self._cuts:
            self._cuts[k] = self._cut(k)
        return self._cuts[k]

    @property
    def tree(self) -> Optional[Array]:
        """The merge tree, for a grouping that has one."""
        return None

    def kept(self) -> Array:
        """What a lens keeps of this layer so that a new k needs no refit: with no tree, every cut
        from 1 to `k_max` [k_max, N]."""
        return np.stack([self.cut(k) for k in range(1, self.k_max + 1)])


class Ward(Grouping):
    id = "ward"
    label = "Ward"
    note = ("A merge tree: every k is a cut of it, and its clear levels can suggest k. "
            "The same groups on every run.")
    has_tree = True
    seeded = False

    def __init__(self, tree: Array) -> None:
        super().__init__(len(tree) + 1)
        self._tree = tree

    @classmethod
    def fit(cls, embedding: Array, settings: Optional[GroupingSettings] = None, seed: int = 0,
            k_max: int = 0) -> "Ward":
        return cls(ward_tree(embedding))

    def _cut(self, k: int) -> Array:
        return cut_tree(self._tree, k)

    @property
    def tree(self) -> Array:
        return self._tree

    def kept(self) -> Array:
        return self._tree


class Spectral(Grouping):
    id = "spectral"
    label = "Spectral"
    note = ("K-means on the first eigenvectors of a nearest-neighbour graph: groups that follow the "
            f"items' neighbourhoods, whatever their shape. Kept for k up to {SAVED_K}; another seed can "
            "give other groups.")
    has_tree = False
    seeded = True
    starts = {"grouping_neighbors": GRAPH_NEIGHBOURS}

    def __init__(self, vectors: Array, seed: int, k_max: int) -> None:
        super().__init__(k_max)
        self._vectors, self._seed = vectors, seed

    @classmethod
    def fit(cls, embedding: Array, settings: GroupingSettings, seed: int, k_max: int) -> "Spectral":
        n = len(embedding)
        vectors = spectral_vectors(embedding, settings.grouping_neighbors or GRAPH_NEIGHBOURS,
                                   min(EIGENVECTORS, n - 1), seed)
        return cls(vectors, seed, min(k_max, n))

    def _cut(self, k: int) -> Array:
        first = self._vectors[:, :min(k, self._vectors.shape[1])]
        return by_first_appearance(kmeans_labels(first, k, self._seed))


class Kmeans(Grouping):
    id = "kmeans"
    label = "K-means"
    note = (f"Round groups around their centres, from ten starts at each k. Kept for k up to {SAVED_K}; "
            "another seed can give other groups.")
    has_tree = False
    seeded = True

    def __init__(self, embedding: Array, seed: int, k_max: int) -> None:
        super().__init__(k_max)
        self._embedding, self._seed = embedding, seed

    @classmethod
    def fit(cls, embedding: Array, settings: GroupingSettings, seed: int, k_max: int) -> "Kmeans":
        return cls(np.asarray(embedding), seed, min(k_max, len(embedding)))

    def _cut(self, k: int) -> Array:
        return by_first_appearance(kmeans_labels(self._embedding, k, self._seed))


GROUPINGS: Dict[str, Type[Grouping]] = {"ward": Ward, "spectral": Spectral, "kmeans": Kmeans}


def grouping(name: str) -> Type[Grouping]:
    if name not in GROUPINGS:
        raise ValueError(f"unknown grouping {name!r}; one of {sorted(GROUPINGS)}")
    return GROUPINGS[name]


WARD = GroupingSettings()  # the grouping of a lens that names none


def fit(embedding: Array, settings: GroupingSettings, seed: int, k_max: int = SAVED_K) -> Grouping:
    """One layer's items grouped by the grouping its settings name."""
    return grouping(settings.grouping).fit(embedding, settings, seed, k_max)


def suggest_k(embedding: Array, grouped: Grouping, k_max: int = 10,
              level_ratio: float = 1.5, min_share: float = 0.02) -> Dict[str, Any]:
    """In-sample suggestions for one layer, each named by its method.

    - elbow: the k after which the within-cluster sum of squares stops falling steeply;
    - silhouette: the k with the best silhouette;
    - levels: every k where the tree has a clear level: the merge into k-1 clusters is at least
      `level_ratio` times the merge into k, and every cluster holds at least `min_share` of the
      items (for example 2 and 5 when five clusters pair into two groups). Empty for a grouping
      without a tree, which cannot be asked for them (`check_k`).

    These are suggestions; the k profile (validation) shows how each k agrees with the designed
    axes. On the tank set, elbow chose 2 and silhouette wandered (plan review, 2026-10-08).
    """
    from sklearn.metrics import silhouette_score

    n = len(embedding)
    top = max(2, min(k_max, n - 1, grouped.k_max))
    cuts = {k: grouped.cut(k) for k in range(1, top + 1)}
    sse = np.array([sum(float(((embedding[c == j] - embedding[c == j].mean(0)) ** 2).sum())
                        for j in np.unique(c)) for c in cuts.values()])
    elbow = int(np.argmax(sse[:-2] - 2 * sse[1:-1] + sse[2:])) + 2 if top >= 3 else 2
    silhouettes = {k: float(silhouette_score(embedding, cuts[k])) for k in range(2, top + 1)}
    levels: List[int] = []
    tree = grouped.tree
    if tree is not None:
        heights = tree[::-1, 2]  # heights[j] is the merge from j+2 clusters into j+1
        for k in range(2, top + 1):
            if k - 1 < len(heights) and heights[k - 1] > 0 and heights[k - 2] / heights[k - 1] >= level_ratio:
                if np.bincount(cuts[k]).min() >= min_share * n:
                    levels.append(k)
    return {
        "elbow": elbow,
        "silhouette": max(silhouettes, key=lambda k: silhouettes[k]),
        "levels": levels,
        "silhouette_by_k": {str(k): round(v, 4) for k, v in silhouettes.items()},
    }


def largest_k(name: str, n_items: int) -> int:
    """The largest k a lens of `n_items` answers with no refit: any k with a tree, else the cuts
    it keeps."""
    return n_items if grouping(name).has_tree else min(SAVED_K, n_items)


def check_k(name: str, k: Optional[int] = None, k_per_layer: Optional[Sequence[int]] = None,
            k_auto: Optional[str] = None) -> None:
    """Refuse a choice of k that a lens's grouping cannot answer, with the reason: the tree's
    levels without a tree, or a k above the cuts such a lens keeps."""
    kind = grouping(name)
    if kind.has_tree:
        return
    if k_auto == "levels":
        raise ValueError(f"levels are the clear levels of a merge tree, and a {kind.label} grouping has none: "
                         "choose elbow or silhouette, or a k (Ward has a tree)")
    for value in [k, *(k_per_layer or [])]:
        if value is not None and value > SAVED_K:
            raise ValueError(f"k {value} is above {SAVED_K}: a {kind.label} grouping has no tree to cut, so a lens "
                             f"keeps its groups for k up to {SAVED_K} (Ward answers any k)")


def save(folder: Path, name: str, kept: Sequence[Array]) -> None:
    """What a lens keeps of its layers' groupings (each layer's `Grouping.kept()`, in layer order),
    in its `fit/` folder: the trees, or with no tree the cuts [layers, k, items]."""
    if grouping(name).has_tree:
        np.savez_compressed(folder / "fit" / "ward.npz", trees=np.stack(kept))
    else:
        np.savez_compressed(folder / "fit" / "cuts.npz", cuts=np.stack(kept).astype(np.int16))


def cut_saved(folder: Path, name: str, k_per_layer: Sequence[int]) -> Array:
    """A saved lens's nodes [items, layers] at a k per layer, from what it kept: no refit."""
    tree = grouping(name).has_tree
    saved = np.load(folder / "fit" / ("ward.npz" if tree else "cuts.npz"))["trees" if tree else "cuts"]
    layers, largest = saved.shape[0], saved.shape[1] + 1 if tree else saved.shape[1]  # with a tree: the items
    if len(k_per_layer) != layers:
        raise ValueError(f"{len(k_per_layer)} values of k for {layers} layers")
    check_k(name, k_per_layer=k_per_layer)
    for k in k_per_layer:
        if not 1 <= k <= largest:
            raise ValueError(f"k must be between 1 and {largest}, got {k}")
    return np.stack([cut_tree(saved[i], k) if tree else saved[i, k - 1] for i, k in enumerate(k_per_layer)], axis=1)


def describe() -> List[Dict[str, Any]]:
    """The groupings as a form or an agent is offered them: label, what its groups are, whether it
    has a tree (any k, and levels as a suggestion), whether the seed matters, the largest k a
    lens answers with it (none: any), and the settings it reads with their ranges."""
    def ranged(name: str, start: int) -> Dict[str, Any]:
        entry: Dict[str, Any] = {"default": start}
        for bound in GroupingSettings.model_fields[name].metadata:
            for key, shown in (("ge", "min"), ("le", "max")):
                if getattr(bound, key, None) is not None:
                    entry[shown] = getattr(bound, key)
        return entry

    return [{"id": kind.id, "label": kind.label, "note": kind.note, "tree": kind.has_tree, "seeded": kind.seeded,
             "k_max": None if kind.has_tree else SAVED_K,
             "settings": {name: ranged(name, start) for name, start in kind.starts.items()}}
            for kind in GROUPINGS.values()]
