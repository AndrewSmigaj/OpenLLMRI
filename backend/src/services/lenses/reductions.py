"""The reductions a lens can be built on (DESIGN.md C, LENS-58): what turns one layer's states into
the lens's own space.

A reduction is fitted on one layer's states. Fitted, it holds the items in its space, places other
items there, and is saved into the lens's `fit/` folder and loaded again against the same rows.
Each also says what a form or an agent needs in order to offer it: a label, its settings with
their ranges, and what its space can be read for.

- **UMAP** (`umap`): a neighbour graph laid out in a few dimensions. Its space keeps who is near
  whom and loses the distances between far groups, and it changes with the seed. Its saved file is
  umap-learn's own object without its training rows (`fit/umap_LXX.joblib`), so placing items is
  tied to the library's version and to its exact-neighbour path (at most 4,095 items).
- **PCA** (`pca`): each neuron centred and standardized on the fitted items, then the principal
  components by the exact solver: the same space on every run and for every seed, and an item is
  placed by one multiplication (`fit/pca_LXX.npz`). The approximate solver scikit-learn picks at
  these sizes draws random numbers, and its small changes moved Ward's groups a good deal.

A layer's settings say which reduction they are for (`reduction`); settings written before the
word existed are UMAP's. They also say what whatever reads a lens would otherwise have to know
about the method: how a report's evidence names them (`stated`), which of two is the simpler map
and which the costlier fit (a search's tie-break and running order), and the neighbours the
raw-space comparison's graph takes. Each reduction has a grid: the lists of its settings a search
tries.

A new reduction is its settings class, its grid, its `Reduction` class, and a line in
`LayerSettings` and in `REDUCTIONS`.
"""

from __future__ import annotations

import itertools
from abc import ABC, abstractmethod
from pathlib import Path
from typing import (
    Annotated,
    Any,
    ClassVar,
    Dict,
    Generic,
    List,
    Literal,
    Optional,
    Sequence,
    Tuple,
    Type,
    TypeVar,
    Union,
)

import numpy as np
from pydantic import BaseModel, Discriminator, Field, RootModel, Tag, model_validator

Array = np.ndarray[Any, Any]

Metric = Literal["euclidean", "cosine", "correlation", "manhattan"]
METRICS: tuple[Metric, ...] = ("euclidean", "cosine", "correlation", "manhattan")

COMPARISON_NEIGHBOURS = 15  # the raw-space comparison's graph, for a lens with no neighbours of its own

S = TypeVar("S", bound="_Settings")


class _Settings(BaseModel):
    """One layer's settings for one reduction."""

    @model_validator(mode="before")
    @classmethod
    def _only_its_own(cls, data: Any) -> Any:
        """Refuse another reduction's settings: a request that mixes them would otherwise be built
        with defaults in place of what it asked for, and say nothing."""
        if isinstance(data, dict):
            others = {name for kind in REDUCTIONS.values() for name in kind.settings.model_fields}
            strays = sorted(key for key in data if key in others and key not in cls.model_fields)
            if strays:
                raise ValueError(f"{', '.join(strays)}: not a setting of a {cls.model_fields['reduction'].default} "
                                 "lens (send one reduction's settings, and name it in `reduction`)")
        return data

    @classmethod
    def of(cls: Type[S], settings: Any) -> S:
        """These settings as held in any settings object or dict, copied whole so that no field is
        dropped on the way (a lens's settings, a build's, a point of a search's grid)."""
        data = settings.model_dump() if isinstance(settings, BaseModel) else dict(settings)
        return cls.model_validate({key: value for key, value in data.items() if key in cls.model_fields})


class UmapSettings(_Settings):
    """UMAP's settings for one layer. Lenses built before the metric existed read as Euclidean."""
    reduction: Literal["umap"] = "umap"
    n_neighbors: int = Field(default=15, ge=2, le=200)
    dimensions: int = Field(default=6, ge=2, le=50)
    min_dist: float = Field(default=0.1, ge=0.0, le=0.99)
    metric: Metric = "euclidean"

    @property
    def width(self) -> int:
        """How many columns the layer's space has (fewer when the items are fewer)."""
        return self.dimensions

    @property
    def comparison_neighbors(self) -> int:
        """The neighbours the raw-space comparison's graph takes: the lens's own."""
        return self.n_neighbors

    @property
    def simpler(self) -> Tuple[float, ...]:
        """Among settings that score the same, a search takes the largest of these: fewer
        dimensions, then more neighbours, then a larger min_dist, each a smoother, smaller map."""
        return (-self.dimensions, self.n_neighbors, self.min_dist)

    @property
    def cost(self) -> float:
        """How long a fit takes beside another's, roughly: a search runs its slowest first."""
        return self.n_neighbors * self.dimensions

    def stated(self, lens_wide: bool = False) -> List[Tuple[str, float]]:
        """How a report's evidence names these settings, each with its value. The lens-wide line
        spells out UMAP's own word for its neighbours, as it always has: existing cards cite it."""
        return [("UMAP neighbours (n_neighbors)" if lens_wide else "UMAP neighbours", self.n_neighbors),
                ("UMAP dimensions", self.dimensions)]


class PcaSettings(_Settings):
    """PCA's settings for one layer: how many principal components it keeps."""
    reduction: Literal["pca"] = "pca"
    components: int = Field(default=50, ge=2, le=200)

    @property
    def width(self) -> int:
        """How many columns the layer's space has (fewer when the items or neurons are fewer)."""
        return self.components

    @property
    def comparison_neighbors(self) -> int:
        """The neighbours the raw-space comparison's graph takes: a PCA lens has none of its own."""
        return COMPARISON_NEIGHBOURS

    @property
    def simpler(self) -> Tuple[float, ...]:
        """Among settings that score the same, a search takes the largest of these: fewer components."""
        return (-self.components,)

    @property
    def cost(self) -> float:
        """How long a fit takes beside another's, roughly: a search runs its slowest first."""
        return self.components

    def stated(self, lens_wide: bool = False) -> List[Tuple[str, float]]:
        """How a report's evidence names these settings, each with its value."""
        return [("PCA components", self.components)]


def reduction_of(settings: Any) -> str:
    """Which reduction a settings object or dict is for. Settings without the word are UMAP's:
    every lens and request written before it existed."""
    found = settings.get("reduction") if isinstance(settings, dict) else getattr(settings, "reduction", None)
    return str(found) if found is not None else "umap"


LayerSettings = Annotated[
    Union[Annotated[UmapSettings, Tag("umap")], Annotated[PcaSettings, Tag("pca")]],
    Discriminator(reduction_of)]


class _AnyLayer(RootModel[LayerSettings]):
    """One layer's settings, read as those of the reduction they name."""


def layer_settings(settings: Any) -> LayerSettings:
    """One layer's settings as held in any settings object or dict (a lens's settings, a build's):
    those of its own reduction, with whatever else the object holds left behind."""
    return _AnyLayer.model_validate(settings.model_dump() if isinstance(settings, BaseModel) else dict(settings)).root


class _Grid(BaseModel):
    """What a search tries for one reduction: every combination of its lists."""

    label: ClassVar[str]  # the reduction's, for the refusal below

    @model_validator(mode="before")
    @classmethod
    def _only_its_own(cls, data: Any) -> Any:
        """Refuse another reduction's settings in a grid: they would be dropped without a word, and
        the search would try this reduction's defaults in place of what was asked for."""
        if isinstance(data, dict):
            strays = sorted(key for key in data if key not in cls.model_fields)
            if strays:
                raise ValueError(f"{', '.join(strays)}: not searched for a {cls.label} lens "
                                 f"(its grid takes {', '.join(cls.model_fields)})")
        return data

    def candidates(self, start: Any) -> Sequence[LayerSettings]:
        """Every combination of the lists, as one layer's settings each, in a fixed order. `start`
        is the source lens's lens-wide settings: what the grid leaves unnamed stays theirs."""
        raise NotImplementedError


class UmapGrid(_Grid):
    """UMAP's. With no metrics named, the search keeps the source lens's own."""
    label = "UMAP"
    n_neighbors: List[int] = Field(default_factory=lambda: [5, 15, 50])
    dimensions: List[int] = Field(default_factory=lambda: [3, 6, 12])
    min_dist: List[float] = Field(default_factory=lambda: [0.1])
    metric: Optional[List[Metric]] = None

    def candidates(self, start: Any) -> List[UmapSettings]:
        metrics = sorted(set(self.metric)) if self.metric else [UmapSettings.of(start).metric]
        return [UmapSettings(n_neighbors=n, dimensions=d, min_dist=m, metric=metric)
                for n, d, m, metric in itertools.product(sorted(set(self.n_neighbors)), sorted(set(self.dimensions)),
                                                         sorted(set(self.min_dist)), metrics)]


class PcaGrid(_Grid):
    """PCA's: how many components to keep."""
    label = "PCA"
    components: List[int] = Field(default_factory=lambda: [10, 20, 50, 100])

    def candidates(self, start: Any) -> List[PcaSettings]:
        return [PcaSettings(components=c) for c in sorted(set(self.components))]


class Reduction(ABC, Generic[S]):
    """One layer, fitted."""

    id: ClassVar[str]
    label: ClassVar[str]
    reads: ClassVar[str]  # what its space can be read for, in a sentence
    seeded: ClassVar[bool]  # whether another seed gives another space
    settings: ClassVar[Type[_Settings]]
    grid: ClassVar[Type[_Grid]]  # what a search tries
    # a fit, a fold's placement and its cuts take about a·n + b seconds for n training items: (a, b)
    fit_seconds: ClassVar[Tuple[float, float]]

    @classmethod
    @abstractmethod
    def fit(cls, rows: Array, settings: S, seed: int) -> "Reduction[S]":
        """Fitted on one layer's states [N, neurons]."""

    @classmethod
    @abstractmethod
    def load(cls, folder: Path, layer: int, rows: Array) -> "Reduction[S]":
        """A layer saved by `save`, with the rows it was fitted on. Refuses any others: a lens must
        not silently read a changed capture."""

    @classmethod
    def libraries(cls) -> Dict[str, str]:
        """The libraries whose version a saved fit is tied to when it places items."""
        return {}

    @property
    @abstractmethod
    def embedding(self) -> Array:
        """The fitted items in the layer's space, [N, D] float32."""

    @abstractmethod
    def place(self, rows: Array) -> Array:
        """Other items in the layer's space, placed in one call (a fold's held-out items)."""

    def place_each(self, rows: Array) -> Array:
        """The same, each item on its own, so that where an item lands never depends on what was
        read with it."""
        return self.place(rows)

    @abstractmethod
    def save(self, folder: Path, layer: int) -> None:
        """Into the lens's `fit/` folder, without the rows it was fitted on."""


def _rows_hash(rows: Array) -> str:
    import joblib

    return str(joblib.hash(np.ascontiguousarray(rows)))


def _changed(layer: int) -> ValueError:
    return ValueError(f"layer {layer}: the lens's capture has changed since the lens was built: rebuild it")


class Umap(Reduction[UmapSettings]):
    id = "umap"
    label = "UMAP"
    reads = ("Who is near whom: nodes, and the flows between them. Distances between far groups mean "
             "little, and another seed lays the layer out differently.")
    seeded = True
    settings = UmapSettings
    grid = UmapGrid
    fit_seconds = (0.005, 0.25)

    def __init__(self, reducer: Any) -> None:
        self._reducer = reducer

    @classmethod
    def fit(cls, rows: Array, settings: UmapSettings, seed: int) -> "Umap":
        from services.lenses.fit import fit_reducer

        return cls(fit_reducer(rows, settings, seed)[0])

    @staticmethod
    def _path(folder: Path, layer: int) -> Path:
        return folder / "fit" / f"umap_L{layer:02d}.joblib"

    @classmethod
    def load(cls, folder: Path, layer: int, rows: Array) -> "Umap":
        import joblib

        reducer = joblib.load(cls._path(folder, layer))
        rows = np.ascontiguousarray(rows)
        if joblib.hash(rows) != reducer._input_hash:
            raise _changed(layer)
        if not getattr(reducer, "_small_data", False):
            raise ValueError(f"layer {layer}: the lens was fitted without UMAP's exact-neighbour path, "
                             "whose saved form can't place new items: rebuild it with at most 4,095 items")
        reducer._raw_data = rows
        return cls(reducer)

    @classmethod
    def libraries(cls) -> Dict[str, str]:
        import umap

        return {"umap-learn": str(umap.__version__)}

    @property
    def embedding(self) -> Array:
        return np.asarray(self._reducer.embedding_, dtype=np.float32)

    def place(self, rows: Array) -> Array:
        return np.asarray(self._reducer.transform(rows), dtype=np.float32)

    def place_each(self, rows: Array) -> Array:
        # UMAP draws random numbers per call, so a batch's places depend on the batch
        return np.stack([self.place(rows[i:i + 1])[0] for i in range(len(rows))])

    def save(self, folder: Path, layer: int) -> None:
        """The rows are read again from the capture when the layer is loaded, and checked against
        UMAP's own hash of them, so a lens stays small."""
        import joblib

        rows, self._reducer._raw_data = self._reducer._raw_data, None
        try:
            joblib.dump(self._reducer, self._path(folder, layer), compress=3)
        finally:
            self._reducer._raw_data = rows


class Pca(Reduction[PcaSettings]):
    id = "pca"
    label = "PCA"
    reads = ("The layer along its main directions of variance, each neuron standardized: nodes and "
             "flows, and distances that mean the same across the space. The same on every run.")
    seeded = False
    settings = PcaSettings
    grid = PcaGrid
    # the exact solver alone at 499 and at 4,095 items (the design step's probe), with a little for
    # the cuts: rough, and not measured over a whole fold
    fit_seconds = (0.0013, 0.1)

    def __init__(self, mean: Array, scale: Array, components: Array, share: Array, rows_hash: str,
                 rows: Array) -> None:
        self._mean, self._scale, self._components, self._share = mean, scale, components, share
        self._hash = rows_hash
        self._embedding = self.place(rows)

    @classmethod
    def fit(cls, rows: Array, settings: PcaSettings, seed: int) -> "Pca":
        """Standardized on these items, then their principal components. The seed plays no part:
        the exact solver has no chance in it."""
        from sklearn.decomposition import PCA
        from sklearn.preprocessing import StandardScaler

        x = np.asarray(rows, dtype=np.float64)
        scaler = StandardScaler().fit(x)
        n = max(1, min(settings.components, len(x) - 1, x.shape[1]))
        pca = PCA(n_components=n, svd_solver="full").fit(scaler.transform(x))
        # PCA centres what it is given once more (a rounding's worth, after the scaler): one mean holds both
        mean = scaler.mean_ + pca.mean_ * scaler.scale_
        return cls(mean, np.asarray(scaler.scale_), pca.components_.astype(np.float32),
                   pca.explained_variance_ratio_.astype(np.float32), _rows_hash(rows), rows)

    @staticmethod
    def _path(folder: Path, layer: int) -> Path:
        return folder / "fit" / f"pca_L{layer:02d}.npz"

    @classmethod
    def load(cls, folder: Path, layer: int, rows: Array) -> "Pca":
        saved = np.load(cls._path(folder, layer))
        if _rows_hash(rows) != str(saved["rows_hash"]):
            raise _changed(layer)
        return cls(saved["mean"], saved["scale"], saved["components"], saved["share"], str(saved["rows_hash"]), rows)

    @property
    def embedding(self) -> Array:
        return self._embedding

    @property
    def share(self) -> Array:
        """The share of the standardized layer's variance each component holds."""
        return self._share

    def place(self, rows: Array) -> Array:
        standardized = (np.asarray(rows, dtype=np.float64) - self._mean) / self._scale
        return np.asarray(standardized @ self._components.T, dtype=np.float32)

    def save(self, folder: Path, layer: int) -> None:
        np.savez_compressed(self._path(folder, layer), mean=self._mean, scale=self._scale,
                            components=self._components, share=self._share, rows_hash=np.array(self._hash))


REDUCTIONS: Dict[str, Type[Reduction[Any]]] = {"umap": Umap, "pca": Pca}


def reduction(name: str) -> Type[Reduction[Any]]:
    if name not in REDUCTIONS:
        raise ValueError(f"unknown reduction {name!r}; one of {sorted(REDUCTIONS)}")
    return REDUCTIONS[name]


def fit(rows: Array, settings: LayerSettings, seed: int) -> Reduction[Any]:
    """One layer's states fitted by the reduction its settings name."""
    return reduction(settings.reduction).fit(rows, settings, seed)


def load(folder: Path, layer: int, settings: LayerSettings, rows: Array) -> Reduction[Any]:
    """A lens's saved layer, with the rows it was fitted on (see `Reduction.load`)."""
    return reduction(settings.reduction).load(folder, layer, rows)


def check_libraries(name: str, built_with: Dict[str, str]) -> None:
    """Refuse to place items with a library other than the one the lens was built with, where the
    reduction's saved fit is tied to it."""
    for library, version in reduction(name).libraries().items():
        built = built_with.get(library)
        if built and built != version:
            raise ValueError(f"the lens was built with {library} {built} and this is {version}: rebuild it")


def _ranges(settings: Type[_Settings]) -> Dict[str, Dict[str, Any]]:
    """Each setting's default with its range, or its choices."""
    out: Dict[str, Dict[str, Any]] = {}
    for name, field in settings.model_fields.items():
        if name == "reduction":
            continue
        entry: Dict[str, Any] = {"default": field.default}
        for bound in field.metadata:
            for key, shown in (("ge", "min"), ("le", "max")):
                if getattr(bound, key, None) is not None:
                    entry[shown] = getattr(bound, key)
        choices = getattr(field.annotation, "__args__", None)
        if choices and all(isinstance(choice, str) for choice in choices):
            entry["choices"] = list(choices)
        out[name] = entry
    return out


def describe() -> List[Dict[str, Any]]:
    """The reductions as a form or an agent is offered them: label, settings with their defaults
    and ranges, whether the seed matters, what each one's space can be read for, what a search
    tries to start with (`search`: its grid), and what a time estimate takes a fit to cost
    (`seconds_per_fit`: a·n + b seconds for n training items)."""
    return [{"id": kind.id, "label": kind.label, "reads": kind.reads, "seeded": kind.seeded,
             "defaults": kind.settings().model_dump(exclude={"reduction"}), "settings": _ranges(kind.settings),
             "search": kind.grid().model_dump(), "seconds_per_fit": list(kind.fit_seconds)}
            for kind in REDUCTIONS.values()]
