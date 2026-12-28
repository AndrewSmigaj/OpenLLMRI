import { describe, expect, it } from 'vitest'
import type { LayerPreview } from '../types/lens'
import { METHODS } from '../test/lenses'
import {
  colourOf, colourValues, previewBody, previewExport, previewHeadline, previewK, previewNote, previewOption, previewScores, triedOf,
  type PreviewBase,
} from './layerPreview'

const item = (probe_id: string, label: string, register: string) => ({ probe_id, label, categories: { register }, input_text: `the ${probe_id} tank` })
const PREVIEW: LayerPreview = {
  layer: 12, settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }, k: 3, n_items: 4,
  axes: { label: ['aquarium', 'vehicle'], register: ['plain', 'formal'] }, share: 0.434, ks: [2, 3, 4],
  items: [item('a', 'aquarium', 'plain'), item('b', 'vehicle', 'formal'), item('c', 'aquarium', 'formal'), item('d', 'vehicle', 'plain')],
  points: [[0, 0, 0], [1, 1, 1], [2, 2, 2], [3, 3, 3]], nodes: [2, 0, 2, 1],
  in_sample: { ami: { label: { 2: 0.4, 3: 0.512, 4: 0.3 }, register: { 2: 0.01, 3: 0.02 } }, silhouette: { 3: 0.337 } },
  test: { n_items: 100, weaker: false, kind: 'families' }, heldout: null, folds: null,
  holdout: { family_field: 'scene', whole_families: false, max_folds: null, test_share: 0.2 } as LayerPreview['holdout'], seconds: 12.4,
}
// A preview on another approach, as the backend's result names it: its reduction in its settings, its grouping beside them
const OTHER = { ...PREVIEW, settings: { reduction: 'pca', components: 20 }, grouping: 'spectral', grouping_neighbors: 30, k: 4 } as unknown as LayerPreview
const HELD: LayerPreview = {
  ...PREVIEW, test: { n_items: 100, weaker: true, kind: 'stratified' },
  heldout: { 2: { label: { ami: 0.31, kappa: 0.4, accuracy: 0.7 } }, 3: { label: { ami: 0.448, kappa: 0.61, accuracy: 0.8 } } },
  folds: { kind: 'stratified', n_folds: 5, weaker: true } as LayerPreview['folds'],
}

describe('what a previewed item is coloured by', () => {
  it('reads its node, its label or one of its categories', () => {
    expect([0, 1].map(j => colourOf(PREVIEW, 'node', j))).toEqual(['2', '0'])
    expect(colourOf(PREVIEW, 'label', 1)).toBe('vehicle')
    expect(colourOf(PREVIEW, 'register', 2)).toBe('formal')
    expect(colourOf(PREVIEW, 'missing', 2)).toBe('')
  })

  it('lists nodes by number and an axis as the capture lists it', () => {
    expect(colourValues(PREVIEW, 'node')).toEqual(['0', '1', '2'])
    expect(colourValues(PREVIEW, 'register')).toEqual(['plain', 'formal'])
    expect(colourValues(PREVIEW, 'missing')).toEqual([])
  })

  it('draws one series per value, each point carrying its item', () => {
    const series = previewOption(PREVIEW, 'node').series as { name: string; data: number[][] }[]
    expect(series.map(s => s.name)).toEqual(['node 0', 'node 1', 'node 2'])
    expect(series[2].data).toEqual([[0, 0, 0, 0], [2, 2, 2, 2]])
    const byLabel = previewOption(PREVIEW, 'label').series as { name: string; data: number[][] }[]
    expect(byLabel.map(s => [s.name, s.data.length])).toEqual([['aquarium', 2], ['vehicle', 2]])
    const tip = (previewOption(PREVIEW, 'node').tooltip as { formatter: (p: unknown) => string }).formatter
    expect(tip({ value: [1, 1, 1, 1] })).toBe('the b tank<br/>node 0 · vehicle')
    expect(tip({})).toBe('')
  })
})

describe("the preview's words and scores", () => {
  it('says what was fitted: the reduction with its settings, the grouping, and k', () => {
    expect(previewHeadline(PREVIEW)).toBe(
      'L12: 4 items, UMAP (15 neighbours, 6-D, min distance 0.1, euclidean), Ward, k 3; three main directions hold 43% of its spread; 12.4 s')
    expect(previewHeadline(OTHER)).toBe(
      'L12: 4 items, PCA (20 components), Spectral, k 4; three main directions hold 43% of its spread; 12.4 s')
  })

  it('scores each axis at the previewed k, and the coloured axis across k', () => {
    expect(previewScores(PREVIEW, 'node')).toEqual({
      axes: ['label', 'register'], inSample: ['0.51', '0.02'], silhouette: '0.34', heldOut: null, scored: 'label',
      byK: [{ k: 2, value: '0.40', chosen: false }, { k: 3, value: '0.51', chosen: true }, { k: 4, value: '0.30', chosen: false }],
    })
    const register = previewScores(PREVIEW, 'register')
    expect(register.scored).toBe('register')
    expect(register.byK.map(b => b.value)).toEqual(['0.01', '0.02', '–'])
  })

  it('adds held-out scores when the preview held out, and lists those across k', () => {
    const scores = previewScores(HELD, 'node')
    expect(scores.heldOut).toEqual(['0.45 / 0.61', '– / –'])
    expect(scores.byK.map(b => b.value)).toEqual(['0.31', '0.45', '–'])
  })

  it('says what the scores rest on', () => {
    expect(previewNote(PREVIEW)).toBe('Scores leave out the 100 items a tune would test on (whole scene families).')
    expect(previewNote(HELD)).toBe('Scores leave out the 100 items a tune would test on (a stratified share: no held-out families)'
      + "; held out on 5 folds (weaker). Settings chosen on these held-out scores make the lens's own validation selection-biased; "
      + "a tune's test score stays honest.")
  })

  it('exports a row per item with how the preview was made', () => {
    const base: PreviewBase = { session_id: 's1', seed: 1, source: 'residual_stream', token_position: 1, filters: {},
      holdout: PREVIEW.holdout }
    const out = previewExport(PREVIEW, base, 'label', 'http://app/x', new Date('2026-12-27T10:00:00Z'))
    expect(out.name).toBe('s1_preview_L12_label')
    expect(out.made).toMatchObject({ figure: 'one-layer preview, L12', capture: 's1', layer: 12, k: 3, colour_by: 'label',
      held_out: false, exported_at: '2026-12-27T10:00:00.000Z', site: { source: 'residual_stream', token_position: 1 } })
    expect(out.rows[1]).toEqual({ item: 'b', text: 'the b tank', label: 'vehicle', node: 0, x: 1, y: 1, z: 1, register: 'formal' })
    expect(out.made).toMatchObject({ settings: PREVIEW.settings, grouping: 'ward', grouping_neighbors: null })
    expect(previewExport(OTHER, base, 'label', 'http://app/x', new Date('2026-12-27T10:00:00Z')).made)
      .toMatchObject({ settings: { reduction: 'pca', components: 20 }, grouping: 'spectral', grouping_neighbors: 30, k: 4 })
  })
})

describe('what a preview asks for, and what it tried', () => {
  const base: PreviewBase = { session_id: 's1', seed: 1, source: 'residual_stream', token_position: 1, filters: {}, holdout: PREVIEW.holdout }
  const umap = { n_neighbors: 30, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }

  it("names its reduction inside the settings, and sends that reduction's own and no other's", () => {
    expect(previewBody(base, METHODS, 12, { reduction: 'umap', grouping: 'ward', graphNeighbors: 15, settings: umap, k: 3 }, true)).toEqual({
      ...base, layer: 12, settings: { reduction: 'umap', ...umap }, grouping: 'ward', k: 3, held_out: true, created_by: 'app' })
    expect(previewBody(base, METHODS, 12, { reduction: 'pca', grouping: 'kmeans', graphNeighbors: 15, settings: { components: 20 }, k: 4 }, false))
      .toEqual({ ...base, layer: 12, settings: { reduction: 'pca', components: 20 }, grouping: 'kmeans', k: 4, held_out: false, created_by: 'app' })
  })

  it("sends a graph's neighbours with a grouping that has a graph, and with no other", () => {
    const tried = { reduction: 'umap', grouping: 'spectral', graphNeighbors: 30, settings: umap, k: 3 }
    expect(previewBody(base, METHODS, 12, tried, false)).toMatchObject({ grouping: 'spectral', grouping_neighbors: 30 })
    expect(previewBody(base, METHODS, 12, { ...tried, grouping: 'kmeans' }, false)).not.toHaveProperty('grouping_neighbors')
  })

  it('groups into two nodes or more, up to what the grouping answers', () => {
    expect(previewK(METHODS, 'ward')).toMatchObject({ min: 2, max: 50 })
    expect(previewK(METHODS, 'kmeans')).toMatchObject({ min: 2, max: 20 })
    expect(previewK(METHODS, 'kmeans').stops).toEqual(Array.from({ length: 19 }, (_, i) => i + 2))
    expect(previewK(METHODS, 'ward').stops[0]).toBe(2)
  })

  it("reads back what a result tried, a result from before reductions were named being UMAP's and Ward's", () => {
    expect(triedOf(PREVIEW, 15)).toEqual({ reduction: 'umap', grouping: 'ward', graphNeighbors: 15, settings: PREVIEW.settings, k: 3 })
    expect(triedOf(OTHER, 15)).toEqual({ reduction: 'pca', grouping: 'spectral', graphNeighbors: 30, settings: { components: 20 }, k: 4 })
  })
})
