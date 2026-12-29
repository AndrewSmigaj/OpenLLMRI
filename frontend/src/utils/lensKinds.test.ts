// The app's description of each kind of lens with nodes: each reduction's settings as fields and
// in words, each grouping's name, and a lens's kind read from its listing.
import { describe, expect, it } from 'vitest'
import { METHODS, answering } from '../test/lenses'
import { VALUES_LENS, VALUES_LENS_MASS_MEAN } from '../test/designedValues'
import {
  FEW_VALUES_NEARNESS, VALUES_NEARNESS, fieldAccepts, fieldChoices, fieldRange, groupingMethod, groupingName, groupingOf, kindWords, lensKind, lensNearness,
  ownSettings, reductionForm, reductionMethod, reductionOf, valueMethodName, type ChoiceField, type NumberField,
} from './lensKinds'

const UMAP = reductionForm('umap')
const PCA = reductionForm('pca')
const umap = (n: number, d: number, extra: object = {}) => ({ n_neighbors: n, dimensions: d, min_dist: 0.1, metric: 'euclidean', ...extra })
const field = (form: typeof UMAP, key: string) => form.fields.find(f => f.key === key)!

describe("a reduction's settings as fields", () => {
  it("describes every setting the backend lists for it, in the backend's order, and no other", () => {
    for (const method of METHODS.reductions) {
      expect(reductionForm(method.id).fields.map(f => f.key)).toEqual(Object.keys(method.settings))
      expect(reductionForm(method.id).name).toBe(method.label)
    }
  })

  it("rests each slider on stops that rise from one end of the backend's range to the other, by one where it is usually set", () => {
    for (const method of METHODS.reductions) {
      for (const f of reductionForm(method.id).fields) {
        if (f.kind !== 'number' || !f.stops) continue
        const { min, max } = fieldRange(method, f)
        expect([f.stops[0], f.stops[f.stops.length - 1]]).toEqual([min, max])
        expect(f.stops.every((stop, i) => i === 0 || stop > f.stops![i - 1])).toBe(true)
        expect(f.stops[1] - f.stops[0]).toBe(1)
      }
    }
    expect((field(UMAP, 'n_neighbors') as NumberField).stops).toContain(15)
    expect((field(UMAP, 'n_neighbors') as NumberField).stops).not.toContain(33) // a number between two stops is typed
    expect((field(PCA, 'components') as NumberField).stops).toContain(50)
  })

  it("offers a search values inside the backend's range", () => {
    for (const method of METHODS.reductions) {
      for (const f of reductionForm(method.id).fields) {
        if (f.kind === 'number') expect(f.offered.every(value => fieldAccepts(method, f, value))).toBe(true)
      }
    }
  })

  it("takes a value in range, whole where the setting is counted, or one of the backend's choices", () => {
    const [u, p] = METHODS.reductions
    expect([2, 200, 37].every(v => fieldAccepts(u, field(UMAP, 'n_neighbors'), v))).toBe(true)
    expect([1, 201, 7.5, Number.NaN, '15', undefined].some(v => fieldAccepts(u, field(UMAP, 'n_neighbors'), v))).toBe(false)
    expect([0, 0.25, 0.99].every(v => fieldAccepts(u, field(UMAP, 'min_dist'), v))).toBe(true)
    expect([-0.1, 1].some(v => fieldAccepts(u, field(UMAP, 'min_dist'), v))).toBe(false)
    expect(fieldAccepts(u, field(UMAP, 'metric'), 'cosine')).toBe(true)
    expect(fieldAccepts(u, field(UMAP, 'metric'), 'hamming')).toBe(false)
    expect([fieldAccepts(p, field(PCA, 'components'), 200), fieldAccepts(p, field(PCA, 'components'), 201)]).toEqual([true, false])
    expect(fieldChoices(u, field(UMAP, 'metric') as ChoiceField)).toEqual(['euclidean', 'cosine', 'correlation', 'manhattan'])
  })

  it('says so when the backend lists no such reduction, grouping, range or choices', () => {
    expect(() => reductionMethod(METHODS, 'tsne')).toThrow('the backend lists no reduction called "tsne"')
    expect(() => groupingMethod(METHODS, 'dbscan')).toThrow('the backend lists no grouping called "dbscan"')
    expect(() => fieldRange(METHODS.reductions[1], field(UMAP, 'n_neighbors') as NumberField)).toThrow("the backend gives no range for pca's n_neighbors")
    expect(() => fieldChoices(METHODS.reductions[1], field(UMAP, 'metric') as ChoiceField)).toThrow("the backend gives no choices for pca's metric")
    expect(groupingMethod(METHODS, 'kmeans').k_max).toBe(20)
  })
})

describe("a reduction's settings in words", () => {
  it("says UMAP's as the app always has", () => {
    expect(UMAP.full(umap(15, 6))).toBe('15 neighbours, 6-D, min distance 0.1, euclidean')
    expect(UMAP.brief(umap(15, 6))).toBe('n 15, 6-D')
    expect(UMAP.brief(umap(5, 3, { min_dist: 0.3, metric: 'cosine' }))).toBe('n 5, 3-D, min 0.3, cosine')
    expect(UMAP.brief({ n_neighbors: 5, dimensions: 3, min_dist: 0.1 })).toBe('n 5, 3-D') // an older record names no metric
    expect(UMAP.span([umap(15, 6)])).toBe('6D, n=15')
    expect(UMAP.span([umap(5, 3), umap(50, 12, { metric: 'cosine' })])).toBe('3–12D, n=5–50, euclidean/cosine')
    expect(UMAP.span([umap(15, 6, { min_dist: 0 }), umap(15, 6, { min_dist: 0.3 })])).toBe('6D, n=15, min dist 0–0.3')
    expect(UMAP.span([{}])).toBe('?D, n=?')
    expect([UMAP.usual(umap(15, 6)), UMAP.usual(umap(15, 6, { metric: 'cosine' })), UMAP.usual({})]).toEqual([true, false, true])
    expect([UMAP.width(umap(15, 6)), UMAP.width({})]).toEqual([6, 0])
    expect(UMAP.namePart(umap(15, 6))).toBe('n15')
    expect(UMAP.namePart(umap(15, 6, { metric: 'cosine', min_dist: 0.25 }))).toBe('n15-cos-md0.25')
  })

  it("says PCA's in its own", () => {
    expect([PCA.full({ components: 50 }), PCA.brief({ components: 50 })]).toEqual(['50 components', '50 components'])
    expect(PCA.span([{ components: 10 }, { components: 100 }])).toBe('10–100 components')
    expect(PCA.span([{ components: 50 }])).toBe('50 components')
    expect([PCA.usual({ components: 50 }), PCA.width({ components: 50 }), PCA.namePart({ components: 50 })]).toEqual([false, 50, 'pca50'])
  })

  it("says what each reduction's space can be read for, differently for each", () => {
    expect(UMAP.nearness).toMatch(/^Near points are neighbours/)
    expect(PCA.nearness).toMatch(/^Distances inside a layer are the lens's own/)
    for (const form of [UMAP, PCA, reductionForm('later')]) expect(form.nearness).toMatch(/not measures\.$/)
  })

  it('still names a reduction it has no description of, with no settings to draw', () => {
    const later = reductionForm('tsne')
    expect([later.name, later.fields, later.full({}), later.namePart({})]).toEqual(['TSNE', [], '', 'tsne'])
  })
})

describe("a lens's kind, from its listing", () => {
  it("reads a reduction's own settings out of a record, and nothing else the record holds", () => {
    const record = { reduction: 'umap', n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine', components: 50, grouping: 'ward',
      seed: 42, per_layer: null }
    expect(ownSettings(UMAP, record)).toEqual({ n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine' })
    expect(ownSettings(PCA, record)).toEqual({ components: 50 })
    expect(ownSettings(UMAP, { n_neighbors: 15, dimensions: null })).toEqual({ n_neighbors: 15 }) // what is missing is left out
  })

  it('reads a lens from before reductions and groupings were named as UMAP and Ward', () => {
    expect([reductionOf({}), groupingOf({})]).toEqual(['umap', 'ward'])
    expect([reductionOf({ reduction: 'pca' }), groupingOf({ grouping: 'kmeans' })]).toEqual(['pca', 'kmeans'])
    expect(kindWords({})).toBe('UMAP, Ward')
    expect(kindWords({ reduction: 'pca', grouping: 'spectral' })).toBe('PCA, Spectral')
  })

  it("names every grouping the backend lists as the backend does, and one it doesn't know by its id", () => {
    for (const grouping of METHODS.groupings) expect(groupingName(grouping.id)).toBe(grouping.label)
    expect(groupingName('dbscan')).toBe('dbscan')
  })
})

describe("a lens's kind, asked of the lens", () => {
  const nodes = (settings: object) => answering({ name: 'l', kind: 'umap', legacy: false, session_id: 's', n_items: 10, settings })

  it("words a lens of designed values by the method that fitted it: it has no reduction and no grouping", () => {
    expect(lensKind(VALUES_LENS)).toBe('logistic regression')
    expect(lensKind(VALUES_LENS_MASS_MEAN)).toBe('mass-mean')
    expect(kindWords(VALUES_LENS.settings)).toBe('UMAP, Ward') // what its empty settings would have been read as
    expect(valueMethodName('nearest_mean')).toBe('nearest mean') // a method the app has no name for yet
  })

  it("words a lens with nodes by its reduction and grouping, as before", () => {
    expect(lensKind(nodes({ n_neighbors: 15, dimensions: 6 }))).toBe('UMAP, Ward')
    expect(lensKind(nodes({ reduction: 'pca', components: 50, grouping: 'kmeans' }))).toBe('PCA, K-means')
  })

  it("says what a lens's own space can be read for: the values' directions for a lens of designed values", () => {
    expect(lensNearness(VALUES_LENS)).toBe(VALUES_NEARNESS)
    expect(lensNearness(nodes({ n_neighbors: 15, dimensions: 6 }))).toBe(reductionForm('umap').nearness)
    expect(lensNearness(nodes({ reduction: 'pca', components: 50 }))).toBe(reductionForm('pca').nearness)
    expect(new Set([VALUES_NEARNESS, reductionForm('umap').nearness, reductionForm('pca').nearness]).size).toBe(3)
  })

  it('does not speak of three main directions when a lens of designed values has three values or fewer: they are drawn as they are', () => {
    const fitted = VALUES_LENS.answers.values! // five values; the same lens on some of them
    const on = (values: string[]) => ({ ...VALUES_LENS, answers: { ...VALUES_LENS.answers, values: { ...fitted, values } } })
    expect(lensNearness(on(['aquarium', 'scuba']))).toBe(FEW_VALUES_NEARNESS)
    expect(lensNearness(on(['aquarium', 'scuba', 'septic']))).toBe(FEW_VALUES_NEARNESS)
    expect(lensNearness(on(['aquarium', 'clothing', 'scuba', 'septic']))).toBe(VALUES_NEARNESS)
    expect(FEW_VALUES_NEARNESS).not.toMatch(/three main/)
  })
})
