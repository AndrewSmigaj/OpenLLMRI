// The k profile's chart: its cells, its marks and its legend, and the cell under a click.
import { describe, expect, it } from 'vitest'
import type { KProfileEntry, Validation } from '../types/lens'
import { K_PROFILE_HEIGHT, MARKS, cellAt, kProfileOption, measuresFor, profileKs, profileLayers } from './kProfile'

const entry = (ami: number | null, extra: Partial<KProfileEntry> = {}): KProfileEntry => ({
  silhouette: 0.4, seed_ari: null, agreement: { label: 0.3, 'label×register': 0.2 },
  heldout: ami === null ? {} : { label: { kappa: ami + 0.1, ami, accuracy: 0.8, worst_fold: 0.5 } as never }, ...extra,
})
// Three layers (out of order, as JSON keys come), k 2 to 4
const VALIDATION: Validation = {
  format: 1, folds: { kind: 'scene families', n_folds: 5, weaker: false, field: 'scene' }, axes: { label: ['a', 'b'] }, seeds: 3,
  vote_neighbours: 15, provenance: { commit: 'c', dirty: false, job_id: 'j', seconds: 1, created_at: 't' },
  layers: {
    10: { 2: entry(0.1), 3: entry(0.52349), 4: entry(0.3) },
    2: { 2: entry(0.2), 3: entry(0.1), 4: entry(null) },
    11: { 2: entry(0.6), 3: entry(0.6), 4: entry(0.7, { seed_ari: 0.9 }) },
  },
}
const SUGGESTIONS = {
  2: { elbow: 3, silhouette: 2, levels: [2, 4, 8], silhouette_by_k: {} },
  11: { elbow: 9, silhouette: 4, levels: [], silhouette_by_k: {} },
}
const ami = () => measuresFor(VALIDATION, 'label')[1]
const option = (own = [3, 3, 4]) => kProfileOption({ validation: VALIDATION, measure: ami(), own, best: { 2: 2, 10: 3, 11: 4 }, suggestions: SUGGESTIONS })
type Series = { name?: string; type: string; data: (number | string)[][] }
const series = (o: ReturnType<typeof option>) => o.series as Series[]
const named = (o: ReturnType<typeof option>, name: string) => series(o).find(s => s.name === name)!.data

describe('the k profile', () => {
  it('reads the layers and the k in order', () => {
    expect(profileLayers(VALIDATION)).toEqual([2, 10, 11])
    expect(profileKs(VALIDATION)).toEqual([2, 3, 4])
  })

  it('offers held-out measures of the axis, then the in-sample ones and each agreement', () => {
    const measures = measuresFor(VALIDATION, 'label')
    expect(measures.map(m => m.id)).toEqual(['kappa', 'ami', 'silhouette', 'seed_ari', 'agree:label', 'agree:label×register'])
    expect(measures.map(m => m.label)).toEqual(['held-out κ (label)', 'held-out AMI (label)', 'silhouette (in-sample)',
      'agreement across 3 seeds (ARI)', 'agreement with label (AMI, in-sample)', 'agreement with label×register (AMI, in-sample)'])
    expect(measures[0].read(VALIDATION.layers[10][3])).toBeCloseTo(0.62349)
    expect(measures[1].read(VALIDATION.layers[2][4])).toBeUndefined() // an axis the entry does not score
  })

  it('fills one cell per layer and k, rounded, with a gap where the measure has no value', () => {
    const cells = series(option())[0]
    expect(cells.type).toBe('heatmap')
    expect(cells.data).toHaveLength(9)
    expect(cells.data).toContainEqual([1, 1, 0.523]) // L10, k 3
    expect(cells.data).toContainEqual([0, 2, '-']) // L2, k 4: not scored on this axis
    const seeds = kProfileOption({ validation: VALIDATION, measure: measuresFor(VALIDATION, 'label')[3], own: [], best: {}, suggestions: {} })
    expect((seeds.series as Series[])[0].data).toContainEqual([2, 2, 0.9])
    expect((seeds.series as Series[])[0].data).toContainEqual([0, 0, '-']) // null
  })

  it("marks the version's k, the held-out best and each in-sample suggestion at its layer and k", () => {
    const o = option()
    expect(named(o, MARKS.own)).toEqual([[0, 1], [1, 1], [2, 2]])
    expect(named(o, MARKS.best)).toEqual([[0, 0], [1, 1], [2, 2]])
    expect(named(o, MARKS.elbow)).toEqual([[0, 1]]) // L11's elbow, k 9, was not scored; L10 has no suggestion
    expect(named(o, MARKS.silhouette)).toEqual([[0, 0], [2, 2]])
    expect(named(o, MARKS.levels)).toEqual([[0, 0], [0, 2]]) // the levels among the k scored
  })

  it("leaves the tree's levels out of the marks and the legend for a lens whose grouping has no tree", () => {
    const o = kProfileOption({ validation: VALIDATION, measure: ami(), own: [3, 3, 4], best: { 2: 2 }, suggestions: SUGGESTIONS, levels: false })
    expect(series(o).map(s => s.name)).not.toContain(MARKS.levels)
    expect((o.legend as { data: string[] }).data).toEqual([MARKS.own, MARKS.best, MARKS.elbow, MARKS.silhouette])
    expect(named(o, MARKS.elbow)).toEqual([[0, 1]]) // the other marks are as they were
  })

  it('offers no agreement across seeds for a lens with no seed in it, though every cell holds a score', () => {
    const seedless = { ...VALIDATION, seeds: null,
      layers: { 2: { 2: entry(0.2, { seed_ari: 1 }), 3: entry(0.1, { seed_ari: 1 }) } } }
    expect(measuresFor(seedless, 'label').map(m => m.id)).toEqual(['kappa', 'ami', 'silhouette', 'agree:label', 'agree:label×register'])
    expect(measuresFor(VALIDATION, 'label').map(m => m.id)).toContain('seed_ari')
  })

  it('leaves out a mark whose k was not scored, and follows a draft of k', () => {
    expect(named(option([1, 3, 12]), MARKS.own)).toEqual([[1, 1]])
    expect(named(option([2, 2, 2]), MARKS.own)).toEqual([[0, 0], [1, 0], [2, 0]])
  })

  it('names every mark in the legend by its series, and keeps room for the legend under the layer labels', () => {
    const o = option()
    const legend = o.legend as { data: string[]; bottom: number }
    expect(legend.data).toEqual(series(o).slice(1).map(s => s.name))
    expect(legend.data).toEqual(Object.values(MARKS))
    const grid = o.grid as { top: number; bottom: number }
    expect(grid.bottom).toBeGreaterThanOrEqual(60) // the labels and two lines of legend
    expect(K_PROFILE_HEIGHT - grid.top - grid.bottom).toBe(192) // the grid as tall as it was (260 − 28 − 40)
    const draft = kProfileOption({ validation: VALIDATION, measure: ami(), own: [2, 2, 2], best: {}, suggestions: {}, ownName: 'the k to cut' })
    expect((draft.legend as { data: string[] }).data[0]).toBe('the k to cut')
    expect((draft.series as Series[])[1].name).toBe('the k to cut')
  })

  it('titles the chart with its measure and labels the axes by layer and k', () => {
    const o = option()
    expect((o.title as { text: string }).text).toBe('k profile: held-out AMI (label)')
    expect((o.xAxis as { data: string[] }).data).toEqual(['L2', 'L10', 'L11'])
    expect((o.yAxis as { data: string[] }).data).toEqual(['k 2', 'k 3', 'k 4'])
  })

  it('finds the layer and k under a click on a cell or a mark', () => {
    expect(cellAt(VALIDATION, [1, 2, 0.3])).toEqual({ layerIndex: 1, layer: 10, k: 4 })
    expect(cellAt(VALIDATION, [2, 0])).toEqual({ layerIndex: 2, layer: 11, k: 2 })
    expect(cellAt(VALIDATION, [3, 0])).toBeNull()
    expect(cellAt(VALIDATION, [0, -1])).toBeNull()
    expect(cellAt(VALIDATION, 'L2')).toBeNull()
  })
})
