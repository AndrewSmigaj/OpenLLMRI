import { describe, expect, it } from 'vitest'
import type { LensSummary, UmapSettings } from '../types/lens'
import { lensAsSchema, settingsNote } from './lensAsSchema'
import { answering } from '../test/lenses'
import { VALUES_LENS, VALUES_LENS_MASS_MEAN } from '../test/designedValues'

const row = (n: number, d: number, extra: Partial<UmapSettings> = {}): UmapSettings =>
  ({ n_neighbors: n, dimensions: d, min_dist: 0.1, metric: 'euclidean', ...extra })
const lens = (settings: LensSummary['settings'], origin?: LensSummary['settings_origin']): LensSummary =>
  answering({ name: 'l', kind: 'umap', legacy: false, session_id: 's', n_items: 10, settings, settings_origin: origin })

describe('the settings in words', () => {
  it('says the usual words when the settings are the defaults', () => {
    expect(settingsNote(lens({ n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }, 'form'))).toBeUndefined()
  })

  it('names a minimum distance or metric other than the defaults', () => {
    expect(settingsNote(lens({ n_neighbors: 15, dimensions: 6, min_dist: 0, metric: 'cosine' }, 'form')))
      .toBe('6D, n=15, min dist 0, cosine')
  })

  it('says tuned only for a search, and set by hand otherwise', () => {
    const perLayer = [row(5, 3), row(50, 12, { metric: 'cosine' })]
    expect(settingsNote(lens({ per_layer: perLayer }, 'tuned'))).toBe('tuned per layer (3–12D, n=5–50, euclidean/cosine)')
    expect(settingsNote(lens({ per_layer: perLayer }, 'by hand'))).toBe('set by hand per layer (3–12D, n=5–50, euclidean/cosine)')
    // a table left at the form's values reads like the form's settings
    expect(settingsNote(lens({ n_neighbors: 15, dimensions: 6, per_layer: [row(15, 6)] }, 'form'))).toBeUndefined()
  })

  it("puts another reduction's settings in its own words, since the usual words are UMAP's", () => {
    expect(settingsNote(lens({ reduction: 'pca', components: 50, grouping: 'kmeans' }, 'form'))).toBe('50 components')
    const perLayer = [10, 20, 100].map(components => ({ reduction: 'pca', components })) as never
    expect(settingsNote(lens({ reduction: 'pca', components: 50, per_layer: perLayer }, 'tuned'))).toBe('tuned per layer (10–100 components)')
  })

  it("reads a lens's grouping and its space's width for the summary line", () => {
    const pca = lensAsSchema(lens({ reduction: 'pca', components: 50, grouping: 'kmeans' }, 'form'))
    expect([pca.params.clustering_method, pca.params.reduction_dimensions]).toEqual(['kmeans', 50])
    const umap = lensAsSchema(lens({ n_neighbors: 15, dimensions: 6 }, 'form')) // built before groupings were named: Ward
    expect([umap.params.clustering_method, umap.params.reduction_dimensions]).toEqual(['hierarchical', 6])
  })
})

describe("a lens of designed values' summary", () => {
  it('names the axis and the method in place of a grouping and a reduction, with its nodes per layer, site and filters', () => {
    const schema = lensAsSchema(VALUES_LENS)
    expect(schema.params.designed_values).toEqual({ axis: 'label', method: 'logistic regression' })
    expect(lensAsSchema(VALUES_LENS_MASS_MEAN).params.designed_values).toEqual({ axis: 'label', method: 'mass-mean' })
    expect(schema.params.reduction_dimensions).toBe(5) // its space is as wide as its values are many
    expect(new Set(Object.values(schema.params.layer_cluster_counts ?? {}))).toEqual(new Set([5]))
    expect(Object.keys(schema.params.layer_cluster_counts ?? {})).toHaveLength(24)
    expect(schema.params.embedding_source).toBe('residual_stream')
    expect(schema.params.settings_note).toBeUndefined()
    expect([schema.name, schema.sample_size, schema.max_probes, schema.last_occurrence_only]).toEqual(['walk-values-logistic', 100, 100, true])
  })

  it('leaves a lens with nodes without the designed values', () => {
    expect(lensAsSchema(lens({ n_neighbors: 15, dimensions: 6 }, 'form')).params.designed_values).toBeUndefined()
  })
})
