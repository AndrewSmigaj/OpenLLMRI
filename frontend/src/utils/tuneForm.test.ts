// The tune form's rules, each as a case written from Build's form (components/lenses/LensTune.tsx).
import { describe, expect, it } from 'vitest'
import type { LensMethods, LensSummary } from '../types/lens'
import {
  gridAccepts, gridChoices, gridValue, setGrid, setMetrics, settingsCount, startTune, tunableAxes, tuneBody, tuneEstimate,
  tuneGrid, tuneMinutes, tuneProblem,
} from './tuneForm'

const METHODS: LensMethods = {
  reductions: [], groupings: [], k_auto: [],
  defaults: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6, seed: 1, source: 'residual_stream',
    token_position: 1, last_occurrence_only: true },
  metrics: ['euclidean', 'cosine', 'correlation', 'manhattan'],
  holdout: { family_field: null, whole_families: false, max_folds: null, test_share: 0.2 },
  tuning: { grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: null }, k_min: 2, k_max: 10,
    test_share: 0.2, n_folds: 5, family_field: null, max_settings: 60, seconds_per_fit: [0.005, 0.25], workers: 2, draws: 5 },
}
const LENS: LensSummary = {
  name: 'tank-k5-n15', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, settings: {},
  k_per_layer: Array(24).fill(5),
}
const fresh = () => startTune(LENS, METHODS)

describe('what a search starts from', () => {
  it("takes the backend's grid and ranges, and names the tuned lens after its source", () => {
    expect(fresh()).toEqual({
      axis: 'label', name: 'tank-k5-n15-tuned', neighbours: [5, 15, 50], dimensions: [3, 6, 12], minDist: [0.1],
      metrics: ['euclidean'], kMin: 2, kMax: 10, share: 0.2, folds: 5, family: '', seed: null, draws: 5,
    })
  })

  it("starts from the lens's own metric, test share and family field", () => {
    const own = startTune({ ...LENS, settings: { metric: 'cosine' },
      holdout: { family_field: 'scene', whole_families: false, max_folds: null, test_share: 0.3 } }, METHODS)
    expect([own.metrics, own.share, own.family]).toEqual([['cosine'], 0.3, 'scene'])
  })

  it('still opens when the backend lists no tuning defaults, and cuts a long name', () => {
    const bare = startTune({ ...LENS, name: 'n'.repeat(62) }, { ...METHODS, tuning: undefined })
    expect(bare).toMatchObject({ neighbours: [5, 15, 50], dimensions: [3, 6, 12], minDist: [0.1], kMin: 2, kMax: 10, folds: 5, draws: 5 })
    expect(bare.name).toHaveLength(64)
  })

  it('offers the axes with two values or more, and the label while none is known', () => {
    expect(tunableAxes({ label: ['a', 'b'], register: ['x', 'y', 'z'], constant: ['only'] })).toEqual(['label', 'register'])
    expect(tunableAxes({})).toEqual(['label'])
  })
})

describe('the grid as values switched on and off', () => {
  it('keeps a list smallest first and once each, whatever order its values are switched on in', () => {
    expect(setGrid(fresh(), 'neighbours', [5, 50]).neighbours).toEqual([5, 50])
    expect(setGrid(fresh(), 'neighbours', [5, 50, 30]).neighbours).toEqual([5, 30, 50]) // a new value comes last
    expect(setGrid(fresh(), 'minDist', [0.1, 0, 0.1]).minDist).toEqual([0, 0.1])
    expect(setGrid(fresh(), 'dimensions', []).dimensions).toEqual([])
  })

  it("shows the offered values, the backend's and any added, smallest first", () => {
    expect(gridChoices('neighbours', fresh(), METHODS)).toEqual([5, 15, 30, 50, 100])
    expect(gridChoices('neighbours', setGrid(fresh(), 'neighbours', [5, 15, 50, 8]), METHODS)).toEqual([5, 8, 15, 30, 50, 100])
    expect(gridChoices('dimensions', fresh(), METHODS)).toEqual([3, 6, 12, 24])
    expect(gridChoices('minDist', fresh(), METHODS)).toEqual([0, 0.1, 0.3])
  })

  it('takes an added value only in range, and whole where the list is of whole numbers', () => {
    expect([2, 200, 37].every(v => gridAccepts('neighbours', v))).toBe(true)
    expect([1, 201, 7.5, NaN].some(v => gridAccepts('neighbours', v))).toBe(false)
    expect([2, 50].every(v => gridAccepts('dimensions', v))).toBe(true)
    expect([1, 51].some(v => gridAccepts('dimensions', v))).toBe(false)
    expect([0, 0.25, 0.99].every(v => gridAccepts('minDist', v))).toBe(true)
    expect([-0.1, 1].some(v => gridAccepts('minDist', v))).toBe(false)
    expect([gridValue('neighbours', '30'), gridValue('neighbours', '7.5'), gridValue('neighbours', 'many')]).toEqual([30, null, null])
    expect([gridValue('minDist', '0.25'), gridValue('minDist', ''), gridValue('minDist', ' ')]).toEqual([0.25, null, null]) // empty is not 0
  })

  it('keeps the metrics in the order the backend lists them', () => {
    expect(setMetrics(fresh(), ['manhattan', 'euclidean'], METHODS).metrics).toEqual(['euclidean', 'manhattan'])
    expect(setMetrics(fresh(), [], METHODS).metrics).toEqual([])
  })
})

describe('the count, the estimate and the problems', () => {
  it('counts every combination of the four lists', () => {
    expect(settingsCount(fresh())).toBe(9)
    expect(settingsCount(setMetrics(setGrid(fresh(), 'minDist', [0, 0.1]), ['euclidean', 'cosine'], METHODS))).toBe(36)
    expect(settingsCount(setGrid(fresh(), 'minDist', []))).toBe(0)
  })

  it('estimates the search as Build does', () => {
    // 5 draws × 9 settings × 24 layers × 5 folds × (0.005 × 499 × 0.8 × 0.8 + 0.25) s, over 2 workers
    expect(tuneMinutes(fresh(), LENS, METHODS)).toBe(83)
    expect(tuneEstimate(fresh(), LENS, METHODS))
      .toBe('9 settings × 24 layers × 5 folds × 5 test draws: about 83 min to search, then the tuned lens is built and validated')
    const smallest = { ...fresh(), neighbours: [15], dimensions: [6], draws: 1 }
    expect(tuneMinutes(smallest, { ...LENS, n_items: 100 }, METHODS)).toBe(1) // never under a minute
    expect(tuneMinutes(fresh(), { ...LENS, k_per_layer: null }, { ...METHODS, tuning: undefined })).toBe(28) // 24 layers, 6 workers
  })

  it('stops a search for a bad or taken name, an empty or too large grid, a k range upside down, or too many draws', () => {
    expect(tuneProblem(fresh(), METHODS, [])).toBe('')
    expect(tuneProblem({ ...fresh(), name: 'Tank' }, METHODS, [])).toBe('the name takes lower-case letters, digits, - and _ only')
    expect(tuneProblem(fresh(), METHODS, ['tank-k5-n15-tuned'])).toBe('a lens of this name exists')
    expect(tuneProblem({ ...fresh(), metrics: [] }, METHODS, [])).toBe('the grid is empty')
    expect(tuneProblem({ ...fresh(), neighbours: [] }, METHODS, [])).toBe('the grid is empty')
    const large = { ...fresh(), neighbours: [5, 15, 30, 50, 100], dimensions: [3, 6, 12, 24], minDist: [0, 0.1, 0.3], metrics: METHODS.metrics }
    expect(tuneProblem(large, METHODS, [])).toBe('the grid has 240 settings; at most 60')
    expect(tuneProblem({ ...fresh(), kMin: 8, kMax: 4 }, METHODS, [])).toBe('the smallest k is above the largest')
    expect(tuneProblem({ ...fresh(), draws: 0 }, METHODS, [])).toBe('draw between 1 and 10 test portions')
    expect(tuneProblem({ ...fresh(), draws: 11 }, METHODS, [])).toBe('draw between 1 and 10 test portions')
    expect(tuneProblem({ ...fresh(), metrics: ['hamming' as never] }, METHODS, [])).toBe('metrics are euclidean, cosine, correlation, manhattan')
  })
})

describe('what is sent', () => {
  it('sends the grid, the ranges, the split and the name', () => {
    expect(tuneGrid(fresh())).toEqual({ n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: ['euclidean'] })
    expect(tuneBody({ ...fresh(), axis: 'register', family: 'scene', seed: 7, draws: 1 })).toEqual({
      name: 'tank-k5-n15-tuned', target_axis: 'register',
      grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1], metric: ['euclidean'] },
      k_min: 2, k_max: 10, test_share: 0.2, n_folds: 5, family_field: 'scene', seed: 7, draws: 1, created_by: 'app',
    })
    expect(tuneBody(fresh()).seed).toBeNull() // the lens's own seed
  })
})
