// The tune form's rules, each as a case: a search over the settings of the lens's own reduction.
// The UMAP cases were written from Build's form (components/lenses/LensTune.tsx).
import { describe, expect, it } from 'vitest'
import type { LensSummary } from '../types/lens'
import { METHODS, answering } from '../test/lenses'
import type { NumberField, SettingField } from './lensKinds'
import {
  gridChoices, gridValue, setGrid, settingsCount, startTune, tunableAxes, tuneBody, tuneEstimate, tuneFields, tuneMethod, tuneMinutes,
  tuneProblem, tuneScope, type TuneForm,
} from './tuneForm'

const LENS: LensSummary = answering({
  name: 'tank-k5-n15', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, settings: {},
  k_per_layer: Array(24).fill(5),
})
const PCA_LENS: LensSummary = answering({
  name: 'tank-pca', kind: 'pca', legacy: false, session_id: 's1', n_items: 499,
  settings: { reduction: 'pca', components: 20, grouping: 'kmeans' }, k_per_layer: Array(24).fill(5),
})
const UMAP = tuneMethod(LENS, METHODS)
const PCA = tuneMethod(PCA_LENS, METHODS)
const field = (lens: LensSummary, key: string): SettingField => tuneFields(lens).find(f => f.key === key)!
const number = (lens: LensSummary, key: string) => field(lens, key) as NumberField
const fresh = () => startTune(LENS, METHODS)
const freshPca = () => startTune(PCA_LENS, METHODS)
const set = (form: TuneForm, key: string, values: (number | string)[]) => setGrid(form, UMAP, field(LENS, key), values)

describe('what a search starts from', () => {
  it("takes the backend's grid and ranges, and names the tuned lens after its source", () => {
    expect(fresh()).toEqual({
      axis: 'label', name: 'tank-k5-n15-tuned',
      grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: ['euclidean'] },
      kMin: 2, kMax: 10, share: 0.2, folds: 5, family: '', seed: null, draws: 5,
    })
  })

  it("starts from the lens's own metric, test share and family field", () => {
    const own = startTune({ ...LENS, settings: { metric: 'cosine' },
      holdout: { family_field: 'scene', whole_families: false, max_folds: null, test_share: 0.3 } }, METHODS)
    expect([own.grid.metric, own.share, own.family]).toEqual([['cosine'], 0.3, 'scene'])
  })

  it("starts a PCA lens's search from PCA's own list, with nothing of UMAP's in it", () => {
    expect(freshPca().grid).toEqual({ components: [10, 20, 50, 100] })
    expect(freshPca().name).toBe('tank-pca-tuned')
    expect(tuneFields(PCA_LENS).map(f => f.key)).toEqual(['components'])
    expect(tuneFields(LENS).map(f => f.key)).toEqual(['n_neighbors', 'dimensions', 'min_dist', 'metric'])
  })

  it('still opens when the backend lists no tuning defaults, and cuts a long name', () => {
    const bare = startTune({ ...LENS, name: 'n'.repeat(62) }, { ...METHODS, tuning: undefined })
    expect(bare).toMatchObject({ grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1] }, kMin: 2, kMax: 10, folds: 5, draws: 5 })
    expect(bare.name).toHaveLength(64)
  })

  it('offers the axes with two values or more, and the label while none is known', () => {
    expect(tunableAxes({ label: ['a', 'b'], register: ['x', 'y', 'z'], constant: ['only'] })).toEqual(['label', 'register'])
    expect(tunableAxes({})).toEqual(['label'])
  })

  it('says what is searched and that the grouping is kept', () => {
    expect(tuneScope(LENS)).toBe("Searches UMAP's neighbours, dimensions, min. distance, metric and k at every layer; the lens keeps its grouping (Ward).")
    expect(tuneScope(PCA_LENS)).toBe("Searches PCA's components and k at every layer; the lens keeps its grouping (K-means).")
  })
})

describe('the grid as values switched on and off', () => {
  it('keeps a list smallest first and once each, whatever order its values are switched on in', () => {
    expect(set(fresh(), 'n_neighbors', [5, 50]).grid.n_neighbors).toEqual([5, 50])
    expect(set(fresh(), 'n_neighbors', [5, 50, 30]).grid.n_neighbors).toEqual([5, 30, 50]) // a new value comes last
    expect(set(fresh(), 'min_dist', [0.1, 0, 0.1]).grid.min_dist).toEqual([0, 0.1])
    expect(set(fresh(), 'dimensions', []).grid.dimensions).toEqual([])
    expect(set(fresh(), 'dimensions', []).grid.n_neighbors).toEqual([5, 15, 50]) // the other lists are left alone
  })

  it("shows the offered values, the backend's and any added, smallest first", () => {
    expect(gridChoices(field(LENS, 'n_neighbors'), fresh(), UMAP)).toEqual([5, 15, 30, 50, 100])
    expect(gridChoices(field(LENS, 'n_neighbors'), set(fresh(), 'n_neighbors', [5, 15, 50, 8]), UMAP)).toEqual([5, 8, 15, 30, 50, 100])
    expect(gridChoices(field(LENS, 'dimensions'), fresh(), UMAP)).toEqual([3, 6, 12, 24])
    expect(gridChoices(field(LENS, 'min_dist'), fresh(), UMAP)).toEqual([0, 0.1, 0.3])
    expect(gridChoices(field(LENS, 'metric'), fresh(), UMAP)).toEqual(['euclidean', 'cosine', 'correlation', 'manhattan'])
    expect(gridChoices(field(PCA_LENS, 'components'), freshPca(), PCA)).toEqual([5, 10, 20, 50, 100, 200])
  })

  it('takes an added value only in range, and whole where the list is of whole numbers', () => {
    const typed = (lens: LensSummary, key: string, texts: string[]) => texts.map(text => gridValue(tuneMethod(lens, METHODS), number(lens, key), text))
    expect(typed(LENS, 'n_neighbors', ['2', '200', '37'])).toEqual([2, 200, 37])
    expect(typed(LENS, 'n_neighbors', ['1', '201', '7.5', 'many'])).toEqual([null, null, null, null])
    expect(typed(LENS, 'dimensions', ['2', '50', '1', '51'])).toEqual([2, 50, null, null])
    expect(typed(LENS, 'min_dist', ['0', '0.25', '0.99', '-0.1', '1'])).toEqual([0, 0.25, 0.99, null, null])
    expect(typed(LENS, 'min_dist', ['', ' '])).toEqual([null, null]) // empty is not 0
    expect(typed(PCA_LENS, 'components', ['2', '200', '201', '1', '12.5'])).toEqual([2, 200, null, null, null])
  })

  it('keeps the metrics in the order the backend lists them', () => {
    expect(set(fresh(), 'metric', ['manhattan', 'euclidean']).grid.metric).toEqual(['euclidean', 'manhattan'])
    expect(set(fresh(), 'metric', []).grid.metric).toEqual([])
  })
})

describe('the count, the estimate and the problems', () => {
  it('counts every combination of the lists', () => {
    expect(settingsCount(fresh())).toBe(9)
    expect(settingsCount(set(set(fresh(), 'min_dist', [0, 0.1]), 'metric', ['euclidean', 'cosine']))).toBe(36)
    expect(settingsCount(set(fresh(), 'min_dist', []))).toBe(0)
    expect(settingsCount(freshPca())).toBe(4)
  })

  it('estimates the search as Build does', () => {
    // 5 draws × 9 settings × 24 layers × 5 folds × (0.005 × 499 × 0.8 × 0.8 + 0.25) s, over 2 workers
    expect(tuneMinutes(fresh(), LENS, METHODS)).toBe(83)
    expect(tuneEstimate(fresh(), LENS, METHODS))
      .toBe('9 settings × 24 layers × 5 folds × 5 test draws: about 83 min to search, then the tuned lens is built and validated')
    const smallest = { ...set(set(fresh(), 'n_neighbors', [15]), 'dimensions', [6]), draws: 1 }
    expect(tuneMinutes(smallest, { ...LENS, n_items: 100 }, METHODS)).toBe(1) // never under a minute
    expect(tuneMinutes(fresh(), { ...LENS, k_per_layer: null }, { ...METHODS, tuning: undefined })).toBe(28) // 24 layers, 6 workers
  })

  it("estimates a PCA lens's search by what a PCA fit costs", () => {
    // 5 draws × 4 settings × 24 layers × 5 folds × (0.0013 × 499 × 0.8 × 0.8 + 0.1) s, over 2 workers
    expect(tuneMinutes(freshPca(), PCA_LENS, METHODS)).toBe(10)
    expect(tuneEstimate(freshPca(), PCA_LENS, METHODS))
      .toBe('4 settings × 24 layers × 5 folds × 5 test draws: about 10 min to search, then the tuned lens is built and validated')
  })

  it('stops a search for a bad or taken name, an empty or too large grid, a k range upside down, or too many draws', () => {
    expect(tuneProblem(fresh(), LENS, METHODS, [])).toBe('')
    expect(tuneProblem({ ...fresh(), name: 'Tank' }, LENS, METHODS, [])).toBe('the name takes lower-case letters, digits, - and _ only')
    expect(tuneProblem(fresh(), LENS, METHODS, ['tank-k5-n15-tuned'])).toBe('a lens of this name exists')
    expect(tuneProblem(set(fresh(), 'metric', []), LENS, METHODS, [])).toBe('the grid is empty')
    expect(tuneProblem(set(fresh(), 'n_neighbors', []), LENS, METHODS, [])).toBe('the grid is empty')
    const large = { ...fresh(), grid: { n_neighbors: [5, 15, 30, 50, 100], dimensions: [3, 6, 12, 24], min_dist: [0, 0.1, 0.3], metric: METHODS.metrics } }
    expect(tuneProblem(large, LENS, METHODS, [])).toBe('the grid has 240 settings; at most 60')
    expect(tuneProblem({ ...fresh(), kMin: 8, kMax: 4 }, LENS, METHODS, [])).toBe('the smallest k is above the largest')
    expect(tuneProblem({ ...fresh(), draws: 0 }, LENS, METHODS, [])).toBe('draw between 1 and 10 test portions')
    expect(tuneProblem({ ...fresh(), draws: 11 }, LENS, METHODS, [])).toBe('draw between 1 and 10 test portions')
    expect(tuneProblem({ ...fresh(), grid: { ...fresh().grid, metric: ['hamming'] } }, LENS, METHODS, []))
      .toBe('metrics are euclidean, cosine, correlation, manhattan')
  })

  it("stops a PCA lens's search for a value outside PCA's range, and lets a good one through", () => {
    expect(tuneProblem(freshPca(), PCA_LENS, METHODS, [])).toBe('')
    expect(tuneProblem({ ...freshPca(), grid: { components: [10, 500] } }, PCA_LENS, METHODS, [])).toBe('components are 2 to 200')
    expect(tuneProblem({ ...freshPca(), grid: { components: [] } }, PCA_LENS, METHODS, [])).toBe('the grid is empty')
  })
})

describe('what is sent', () => {
  it('sends the grid, the ranges, the split and the name', () => {
    expect(tuneBody({ ...fresh(), axis: 'register', family: 'scene', seed: 7, draws: 1 })).toEqual({
      name: 'tank-k5-n15-tuned', target_axis: 'register',
      grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: ['euclidean'] },
      k_min: 2, k_max: 10, test_share: 0.2, n_folds: 5, family_field: 'scene', seed: 7, draws: 1, created_by: 'app',
    })
    expect(tuneBody(fresh()).seed).toBeNull() // the lens's own seed
  })

  it("sends a PCA lens's search its own grid, keyed by PCA's setting and no other", () => {
    expect(tuneBody(freshPca()).grid).toEqual({ components: [10, 20, 50, 100] })
    expect(Object.keys(tuneBody(setGrid(freshPca(), PCA, field(PCA_LENS, 'components'), [20, 5])).grid ?? {})).toEqual(['components'])
    expect(tuneBody(setGrid(freshPca(), PCA, field(PCA_LENS, 'components'), [20, 5])).grid).toEqual({ components: [5, 20] })
  })
})
