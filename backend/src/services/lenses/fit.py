"""UMAP's fit for one layer of a lens, and a mass-mean lens's axis and reading.

A layer is fitted once. Settings and seeds match the clusterings built before lenses (UMAP seed
42, min_dist 0.1, n_neighbors clamped to the item count), so a lens reproduces one built the old
way. Grouping a fitted layer into nodes, and suggesting k, is services/lenses/groupings.py.
"""

from __future__ import annotations

from typing import TYPE_CHECKING, Any, Tuple

import numpy as np

if TYPE_CHECKING:
    from services.lenses.reductions import UmapSettings

Array = np.ndarray[Any, Any]


def _neighbours(n_neighbors: int, n_items: int) -> int:
    return max(2, min(n_neighbors, n_items - 1))


def fit_reducer(states: Array, settings: UmapSettings, seed: int) -> Tuple[Any, Array]:
    """The layer's UMAP with one layer's settings, saved with the lens, and its embedding [N, dims]
    float32 (validation refits it per fold). It keeps its metric, so items it reads later are
    placed with the same distances."""
    import umap

    n = _neighbours(settings.n_neighbors, len(states))
    dims = max(1, min(settings.dimensions, len(states) - 1, states.shape[1]))
    reducer = umap.UMAP(n_components=dims, n_neighbors=n, min_dist=settings.min_dist, metric=settings.metric,
                        random_state=seed).fit(states)
    return reducer, np.asarray(reducer.embedding_, dtype=np.float32)


def mass_mean_axis(states: Array, is_b: Array) -> Tuple[Array, Array, float]:
    """A contrast's axis at one layer: the difference of the two classes' mean states (B minus A),
    their midpoint, and the axis's squared length."""
    mean_a, mean_b = states[~is_b].mean(axis=0), states[is_b].mean(axis=0)
    axis = (mean_b - mean_a).astype(np.float32)
    return axis, ((mean_a + mean_b) / 2).astype(np.float32), float(axis @ axis)


def mass_mean_reading(states: Array, axis: Array, mid: Array, norm2: float) -> Array:
    """Positions along the axis, scaled so the class means land at -1 and +1:
    2 (x - mid) . axis / |axis|^2 (the paper's formula, and the retired raw-axis endpoint's)."""
    reading: Array = 2.0 * ((states - mid) @ axis) / max(norm2, 1e-12)
    return reading
