// What each kind of lens answers, as the backend's lens listing says it (services/lenses/store.py),
// for the tests' lens fixtures: a lens with nodes on a grouping with a tree, one on a grouping
// without a tree, a mass-mean lens, a lens of designed values (its answers are the real lens's, in
// test/designedValues.ts), and a legacy schema.
import type { LensAnswers, LensMethods } from '../types/lens'
import { VALUES_LENS, VALUES_METHODS } from './designedValues'

export const NODES: LensAnswers = { nodes: true, flows: true, places: true, versions: { k_max: 499, levels: true }, position: false,
  values: null, supervised: false, seeded: true }
export const NODES_NO_TREE: LensAnswers = { ...NODES, versions: { k_max: 20, levels: false } }
export const POSITION: LensAnswers = { nodes: false, flows: false, places: false, versions: null, position: true,
  values: null, supervised: true, seeded: false }
export const VALUES: LensAnswers = VALUES_LENS.answers
export const LEGACY: LensAnswers = { nodes: true, flows: true, places: false, versions: null, position: false,
  values: null, supervised: false, seeded: true }

// What the backend would list for a fixture of this kind: a fixture built with `{ kind: 'mass_mean' }`,
// `{ kind: 'designed_values' }` or `{ legacy: true }` gets the answers that go with it
export const answersOf = (lens: { kind?: string; legacy?: boolean }): LensAnswers =>
  (lens.legacy ? LEGACY : lens.kind === 'mass_mean' ? POSITION : lens.kind === 'designed_values' ? VALUES : NODES)

// A fixture with the answers that go with its kind, unless it sets its own
export const answering = <T extends { kind?: string; legacy?: boolean; answers?: LensAnswers }>(lens: T): T & { answers: LensAnswers } =>
  ({ ...lens, answers: lens.answers ?? answersOf(lens) })

// The backend's list of methods (GET /lenses/methods), with its sentences cut short: two
// reductions, and three groupings of which one has a tree and one a graph
const HOLDOUT = { family_field: null, whole_families: false, max_folds: null, test_share: 0.2 }
export const METHODS: LensMethods = {
  reductions: [
    { id: 'umap', label: 'UMAP', reads: 'Who is near whom.', seeded: true,
      defaults: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' },
      settings: { n_neighbors: { default: 15, min: 2, max: 200 }, dimensions: { default: 6, min: 2, max: 50 },
        min_dist: { default: 0.1, min: 0, max: 0.99 },
        metric: { default: 'euclidean', choices: ['euclidean', 'cosine', 'correlation', 'manhattan'] } },
      search: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: null }, seconds_per_fit: [0.005, 0.25] },
    { id: 'pca', label: 'PCA', reads: 'The layer along its main directions of variance.', seeded: false,
      defaults: { components: 50 }, settings: { components: { default: 50, min: 2, max: 200 } },
      search: { components: [10, 20, 50, 100] }, seconds_per_fit: [0.0013, 0.1] },
  ],
  groupings: [
    { id: 'ward', label: 'Ward', note: 'A merge tree: every k is a cut of it.', tree: true, seeded: false, k_max: null, settings: {} },
    { id: 'spectral', label: 'Spectral', note: 'Groups that follow the neighbourhoods.', tree: false, seeded: true, k_max: 20,
      settings: { grouping_neighbors: { default: 15, min: 2, max: 200 } } },
    { id: 'kmeans', label: 'K-means', note: 'Round groups around their centres.', tree: false, seeded: true, k_max: 20, settings: {} },
  ],
  designed_values: VALUES_METHODS,
  k_auto: [{ id: 'elbow', note: 'the elbow' }, { id: 'silhouette', note: 'best separated' }, { id: 'levels', note: 'clear levels' }],
  defaults: { reduction: 'umap', n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', grouping: 'ward', k: 6, seed: 1,
    source: 'residual_stream', token_position: 1, last_occurrence_only: true },
  metrics: ['euclidean', 'cosine', 'correlation', 'manhattan'], holdout: HOLDOUT,
  tuning: { grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: null }, k_min: 2, k_max: 10,
    test_share: 0.2, n_folds: 5, family_field: null, max_settings: 60, seconds_per_fit: [0.005, 0.25], workers: 2, draws: 5 },
}
