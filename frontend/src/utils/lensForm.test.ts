// The build form's rules, each as a case: what it starts from, what its handlers do, the approach in
// view (a reduction and a grouping, one of each at a time), and what it sends for each kind of lens.
// The UMAP cases were written from Build's form (components/lenses/LensForm.tsx).
import { describe, expect, it } from 'vitest'
import type { LensOptions, ReductionSettings } from '../types/lens'
import { METHODS } from '../test/lenses'
import {
  K_LEVELS, K_ONE, K_TABLE, LIMITS, STOPS, buildBody, canBuild, chooseKBy, defaultHoldout, editRow, fillFromPreview, filtersOf,
  formLayers, formProblems, graphRange, groupingBody, hasGraph, kLimit, kMethods, kStops, positionsOf, previewBase, previewStart,
  rowRanges, rowsIn, sameApproach, setBasic, setGrouping, setReduction, setSource, setTable, settingsIn, shownK, slug, startForm,
  suggestedName, type LensFormStart, type Tried,
} from './lensForm'

const HOLDOUT = METHODS.holdout
const OPTIONS: LensOptions = {
  session_id: 's1', n_records: 600, target_words: { tank: 600 }, labels: { aquarium: 100, vehicle: 100 }, steps: {},
  sources: { residual_stream: [0, 1], attention_write: [1] }, default_items: 499, max_items: 4095,
  layers: [0, 1, 2, 3], category_fields: { scene: 40, register: 3 }, declared_holdout: null,
  designed_axes: { label: { aquarium: 100, vehicle: 100 } },
}
const LAYERS = formLayers(OPTIONS)
const UMAP = (n: number, d: number) => ({ n_neighbors: n, dimensions: d, min_dist: 0.1, metric: 'euclidean' as const })
const PCA = (components: number): ReductionSettings => ({ components })
const fresh = () => startForm(OPTIONS, METHODS)
const tried = (settings: ReductionSettings, k: number, extra: Partial<Tried> = {}): Tried =>
  ({ reduction: 'umap', grouping: 'ward', graphNeighbors: 15, settings, k, ...extra })
const cells = (form: ReturnType<typeof fresh>, ...keys: string[]) => rowsIn(form)?.map(row => keys.map(key => (
  key === 'k' ? row.k : key === 'source' ? row.source : row.settings[key])))

const TUNED: LensFormStart = {
  from: 'tank-tuned',
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine', seed: 42,
    per_layer: [UMAP(50, 12), UMAP(15, 12), UMAP(15, 3), UMAP(5, 6)], sources: ['tuned', 'tuned', 'table', 'preview held out'] },
  k_per_layer: [10, 10, 9, 6], site: { source: 'attention_write', token_position: 1 },
  filters: { labels: ['aquarium'], steps: null, last_occurrence_only: false, max_items: 200 },
  holdout: { family_field: 'register', whole_families: true, max_folds: 12, test_share: 0.25 },
}
// A lens on PCA and K-means as its listing gives it: its reduction named, its own setting flat
const PCA_KMEANS: LensFormStart = {
  from: 'tank-pca', settings: { reduction: 'pca', components: 20, grouping: 'kmeans', seed: 42 },
  k_per_layer: [5, 5, 5, 5], site: { source: 'residual_stream', token_position: 1 }, filters: {}, holdout: null,
}

describe('what the form starts from', () => {
  it("takes the backend's defaults for a new lens: its reduction and grouping in view, no table, every reduction's settings kept ready", () => {
    expect(fresh()).toEqual({
      reduction: 'umap', grouping: 'ward', graphNeighbors: 15,
      parts: { umap: { settings: UMAP(15, 6), rows: null }, pca: { settings: PCA(50), rows: null } },
      k: 6, kBy: K_ONE, holdout: { ...HOLDOUT, family_field: 'scene' }, name: '', source: 'residual_stream', position: 1,
      labels: [], steps: [], lastOnly: true, maxItems: null, seed: 1,
    })
  })

  it('takes the first captured source and position when the defaults were not captured', () => {
    const form = startForm({ ...OPTIONS, sources: { attention_write: [3, 5] } }, METHODS)
    expect([form.source, form.position]).toEqual(['attention_write', 3])
    expect(formLayers({ ...OPTIONS, layers: [] })).toHaveLength(24)
  })

  it("holds out the capture's declared families, else scene families when the items name them, else none", () => {
    expect(defaultHoldout(OPTIONS, METHODS).family_field).toBe('scene')
    expect(defaultHoldout({ ...OPTIONS, category_fields: { register: 3 } }, METHODS).family_field).toBeNull()
    const declared = { family_field: 'family', whole_families: true, max_folds: 10, test_share: 0.2 }
    expect(defaultHoldout({ ...OPTIONS, declared_holdout: declared }, METHODS)).toEqual(declared)
  })

  it('opens a rebuilt lens with its own settings, site, filters, held-out design and seed', () => {
    const form = startForm(OPTIONS, METHODS, TUNED)
    expect(form).toMatchObject({
      reduction: 'umap', grouping: 'ward', seed: 42, source: 'attention_write', position: 1,
      labels: ['aquarium'], steps: [], lastOnly: false, maxItems: 200, holdout: TUNED.holdout,
    })
    expect(settingsIn(form)).toEqual({ n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine' })
  })

  it('opens a rebuilt lens whose layers differ with its table, each row saying where it came from, and k from the table', () => {
    const form = startForm(OPTIONS, METHODS, TUNED)
    expect(form.kBy).toBe(K_TABLE)
    expect(rowsIn(form)).toEqual([
      { settings: UMAP(50, 12), k: 10, source: 'tuned' }, { settings: UMAP(15, 12), k: 10, source: 'tuned' },
      { settings: UMAP(15, 3), k: 9, source: 'table' }, { settings: UMAP(5, 6), k: 6, source: 'preview held out' },
    ])
    // settings per layer with no record of where they came from read as tuned
    const bare = startForm(OPTIONS, METHODS, { ...TUNED, settings: { ...TUNED.settings, sources: null } })
    expect(cells(bare, 'source')).toEqual([['tuned'], ['tuned'], ['tuned'], ['tuned']])
  })

  it('takes one k for a rebuilt lens whose k is the same at every layer', () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, settings: { n_neighbors: 20 }, k_per_layer: [5, 5, 5, 5] })
    expect([form.k, form.kBy, rowsIn(form)]).toEqual([5, K_ONE, null])
    expect(settingsIn(form)).toEqual({ ...UMAP(15, 6), n_neighbors: 20 }) // what the lens does not say takes the default
  })

  it("opens a table for a rebuilt lens whose k alone differs, every row holding the form's settings", () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, settings: { n_neighbors: 20, dimensions: 8 }, k_per_layer: [4, 5, 5, 6] })
    expect(form.kBy).toBe(K_TABLE)
    expect(form.k).toBe(6) // the backend's default, since no one k holds
    expect(cells(form, 'n_neighbors', 'dimensions', 'k', 'source')).toEqual([
      [20, 8, 4, 'form'], [20, 8, 5, 'form'], [20, 8, 5, 'form'], [20, 8, 6, 'form']])
  })

  it('keeps settings per layer with one k at every layer when the k do not differ', () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, k_per_layer: [6, 6, 6, 6] })
    expect([form.kBy, form.k, rowsIn(form)?.length]).toEqual([K_ONE, 6, 4])
  })

  it('reads a cap of no items as no cap', () => {
    expect(startForm(OPTIONS, METHODS, { ...TUNED, filters: { max_items: 0 } }).maxItems).toBeNull()
  })

  it("opens a rebuilt lens of another kind on its own reduction and grouping, the other reduction at its defaults", () => {
    const form = startForm(OPTIONS, METHODS, PCA_KMEANS)
    expect([form.reduction, form.grouping, form.k, form.kBy]).toEqual(['pca', 'kmeans', 5, K_ONE])
    expect(form.parts).toEqual({ umap: { settings: UMAP(15, 6), rows: null }, pca: { settings: PCA(20), rows: null } })
    // a lens tuned layer by layer on PCA opens with its table of components
    const tuned = startForm(OPTIONS, METHODS, { ...PCA_KMEANS, k_per_layer: [3, 4, 5, 6],
      settings: { ...PCA_KMEANS.settings, per_layer: [10, 20, 50, 100].map(c => ({ reduction: 'pca', components: c })) as never,
        sources: ['tuned', 'tuned', 'tuned', 'tuned'] } })
    expect(cells(tuned, 'components', 'k', 'source')).toEqual([[10, 3, 'tuned'], [20, 4, 'tuned'], [50, 5, 'tuned'], [100, 6, 'tuned']])
    expect(rowsIn(tuned)?.[0].settings).toEqual(PCA(10)) // the row holds its reduction's own settings and nothing else
  })

  it("opens a rebuilt spectral lens with its graph's neighbours, and any other with the backend's", () => {
    const spectral = startForm(OPTIONS, METHODS, { ...PCA_KMEANS, settings: { grouping: 'spectral', grouping_neighbors: 30 } })
    expect([spectral.reduction, spectral.grouping, spectral.graphNeighbors]).toEqual(['umap', 'spectral', 30])
    expect(startForm(OPTIONS, METHODS, PCA_KMEANS).graphNeighbors).toBe(15)
    expect(graphRange(METHODS)).toEqual({ default: 15, min: 2, max: 200 })
  })

  it('reads a lens built before reductions and groupings were named as UMAP and Ward', () => {
    const old = startForm(OPTIONS, METHODS, { ...TUNED, settings: { n_neighbors: 15, dimensions: 6 }, k_per_layer: [5, 5, 5, 5] })
    expect([old.reduction, old.grouping]).toEqual(['umap', 'ward'])
  })
})

describe("the form's handlers", () => {
  it("sends Basic's values to the rows that still hold the form's settings, and to no other", () => {
    let form = setTable(fresh(), LAYERS, true)
    form = editRow(form, 1, { settings: { dimensions: 12 } })
    form = setBasic(form, { n_neighbors: 30, metric: 'cosine' })
    expect(settingsIn(form)).toMatchObject({ n_neighbors: 30, metric: 'cosine' })
    expect(cells(form, 'n_neighbors', 'metric', 'source')).toEqual([
      [30, 'cosine', 'form'], [15, 'euclidean', 'table'], [30, 'cosine', 'form'], [30, 'cosine', 'form']])
    const plain = setBasic(fresh(), { dimensions: 9 })
    expect([settingsIn(plain).dimensions, rowsIn(plain)]).toEqual([9, null])
  })

  it("makes a row edited by hand the table's, but leaves the source alone when only its k changes", () => {
    let form = setTable(fresh(), LAYERS, true)
    form = editRow(form, 0, { k: 9 })
    form = editRow(form, 2, { settings: { min_dist: 0.5 } })
    expect(cells(form, 'k', 'min_dist', 'source')).toEqual([[9, 0.1, 'form'], [6, 0.1, 'form'], [6, 0.5, 'table'], [6, 0.1, 'form']])
    expect(rowsIn(editRow(fresh(), 0, { k: 3 }))).toBeNull()
  })

  it("switches the table on from Basic's values, and off again taking k from the table with it", () => {
    const on = setTable(setBasic(fresh(), { n_neighbors: 40 }), LAYERS, true)
    expect(rowsIn(on)).toEqual(LAYERS.map(() => ({ settings: UMAP(40, 6), k: 6, source: 'form' })))
    const off = setTable({ ...on, kBy: K_TABLE }, LAYERS, false)
    expect([rowsIn(off), off.kBy]).toEqual([null, K_ONE])
    const named = setTable({ ...on, kBy: 'elbow' }, LAYERS, false)
    expect([rowsIn(named), named.kBy]).toEqual([null, 'elbow'])
  })

  it("chooses how each layer's k is set; the table's k switches the table on", () => {
    const silhouette = chooseKBy(fresh(), LAYERS, 'silhouette')
    expect([silhouette.kBy, rowsIn(silhouette)]).toEqual(['silhouette', null])
    const tabled = chooseKBy(fresh(), LAYERS, K_TABLE)
    expect([tabled.kBy, rowsIn(tabled)?.length]).toEqual([K_TABLE, 4])
    const kept = chooseKBy(editRow(tabled, 3, { k: 9 }), LAYERS, K_TABLE)
    expect(rowsIn(kept)?.[3].k).toBe(9) // a table already there is kept
    const one = chooseKBy(tabled, LAYERS, K_ONE)
    expect([one.kBy, rowsIn(one)]).toEqual([K_ONE, rowsIn(tabled)])
  })

  it("fills a layer's row from a preview, marked in sample or held out", () => {
    const filled = fillFromPreview(fresh(), METHODS, LAYERS, 2, tried(UMAP(30, 4), 6), false)
    expect(cells(filled, 'n_neighbors', 'dimensions', 'k', 'source')).toEqual([
      [15, 6, 6, 'form'], [15, 6, 6, 'form'], [30, 4, 6, 'preview'], [15, 6, 6, 'form']])
    expect(filled.kBy).toBe(K_ONE) // the preview's k is the layer's, so how k is chosen stays
    const held = fillFromPreview(filled, METHODS, LAYERS, 0, tried(UMAP(5, 3), 6), true)
    expect(rowsIn(held)?.[0]).toEqual({ settings: UMAP(5, 3), k: 6, source: 'preview held out' })
    expect(rowsIn(held)?.[2].source).toBe('preview')
  })

  it("takes each layer's k from the table when a preview's k differs from the layer's", () => {
    expect(fillFromPreview(fresh(), METHODS, LAYERS, 1, tried(UMAP(15, 6), 4), false).kBy).toBe(K_TABLE)
    expect(fillFromPreview({ ...fresh(), kBy: 'elbow' }, METHODS, LAYERS, 1, tried(UMAP(15, 6), 4), false).kBy).toBe(K_TABLE)
    const rows = editRow(setTable(fresh(), LAYERS, true), 1, { k: 4 }) // the table on, k still one for every layer
    expect(fillFromPreview(rows, METHODS, LAYERS, 1, tried(UMAP(15, 6), 4), false).kBy).toBe(K_ONE) // the row's own k
  })

  it('keeps the token position across a change of source when the new source has it', () => {
    expect(setSource(fresh(), OPTIONS, 'attention_write')).toMatchObject({ source: 'attention_write', position: 1 })
    expect(setSource({ ...fresh(), position: 0 }, OPTIONS, 'attention_write').position).toBe(1)
    expect(positionsOf(fresh(), OPTIONS, METHODS)).toEqual([0, 1])
    expect(positionsOf({ ...fresh(), source: 'nowhere' }, OPTIONS, METHODS)).toEqual([1])
  })
})

describe('the approach in view: one reduction and one grouping at a time', () => {
  it("brings another reduction into view with its own settings, and keeps the one left as it was", () => {
    const umap = setBasic(fresh(), { n_neighbors: 30, metric: 'cosine' })
    const pca = setBasic(setReduction(umap, 'pca'), { components: 20 })
    expect([pca.reduction, settingsIn(pca)]).toEqual(['pca', PCA(20)])
    const back = setReduction(pca, 'umap')
    expect(settingsIn(back)).toEqual({ ...UMAP(30, 6), metric: 'cosine' }) // as it was left
    expect(settingsIn(setReduction(back, 'pca'))).toEqual(PCA(20))
    expect(setReduction(umap, 'umap')).toBe(umap)
  })

  it("keeps each reduction's table while the other is in view", () => {
    const umap = editRow(setTable(fresh(), LAYERS, true), 1, { settings: { dimensions: 12 } })
    const pca = setReduction(umap, 'pca')
    expect(rowsIn(pca)).toBeNull() // PCA has no table of its own yet, and one k holds for every layer
    const tabled = editRow(setTable(pca, LAYERS, true), 0, { settings: { components: 10 } })
    expect(cells(tabled, 'components', 'source')).toEqual([[10, 'table'], [50, 'form'], [50, 'form'], [50, 'form']])
    expect(cells(setReduction(tabled, 'umap'), 'dimensions', 'source')).toEqual([[6, 'form'], [12, 'table'], [6, 'form'], [6, 'form']])
  })

  it("gives the reduction coming into view a table holding the k of the one left, while k comes from the table", () => {
    const umap = editRow(chooseKBy(fresh(), LAYERS, K_TABLE), 2, { k: 9 })
    const pca = setReduction(umap, 'pca')
    expect(pca.kBy).toBe(K_TABLE)
    expect(cells(pca, 'components', 'k', 'source')).toEqual([[50, 6, 'form'], [50, 6, 'form'], [50, 9, 'form'], [50, 6, 'form']])
    // a table it already has is kept, with its own k
    const own = editRow(pca, 0, { k: 3 })
    expect(cells(setReduction(setReduction(own, 'umap'), 'pca'), 'k')).toEqual([[3], [6], [9], [6]])
  })

  it('brings k down to what a grouping without a tree keeps, in the form and in every table', () => {
    const wide = editRow(setTable({ ...fresh(), k: 30 }, LAYERS, true), 1, { k: 40 })
    const pcaToo = setReduction(setTable(setReduction(wide, 'pca'), LAYERS, true), 'umap')
    const kmeans = setGrouping(pcaToo, METHODS, 'kmeans')
    expect([kmeans.grouping, kmeans.k]).toEqual(['kmeans', 20])
    expect(cells(kmeans, 'k')).toEqual([[20], [20], [20], [20]])
    expect(cells(setReduction(kmeans, 'pca'), 'k')).toEqual([[20], [20], [20], [20]]) // the table not in view too
    // back on Ward nothing is brought up again: the form does not remember what was cut
    expect(setGrouping(kmeans, METHODS, 'ward').k).toBe(20)
    expect(setGrouping({ ...fresh(), k: 12 }, METHODS, 'spectral').k).toBe(12)
  })

  it("stops the tree's levels choosing k for a grouping without a tree, and leaves the other methods", () => {
    expect(setGrouping({ ...fresh(), kBy: K_LEVELS }, METHODS, 'kmeans').kBy).toBe(K_ONE)
    expect(setGrouping({ ...fresh(), kBy: 'silhouette' }, METHODS, 'kmeans').kBy).toBe('silhouette')
    expect(setGrouping({ ...fresh(), kBy: K_LEVELS }, METHODS, 'ward').kBy).toBe(K_LEVELS)
    expect(kMethods(METHODS, 'ward').map(m => m.id)).toEqual(['elbow', 'silhouette', 'levels'])
    expect(kMethods(METHODS, 'spectral').map(m => m.id)).toEqual(['elbow', 'silhouette'])
  })

  it("gives k the range its grouping answers, and the slider's stops inside it", () => {
    expect(kLimit(METHODS, 'ward')).toEqual({ min: 1, max: 50, step: 1 })
    expect(kLimit(METHODS, 'kmeans')).toEqual({ min: 1, max: 20, step: 1 })
    expect(kStops(METHODS, 'ward')).toEqual(STOPS.k)
    expect(kStops(METHODS, 'spectral')).toEqual(STOPS.k.filter(k => k <= 20))
    expect([hasGraph(METHODS, 'spectral'), hasGraph(METHODS, 'kmeans'), hasGraph(METHODS, 'ward')]).toEqual([true, false, false])
  })

  it("switches the form's approach to a preview's when that preview tried another, keeping the layer's row", () => {
    const form = editRow(setTable(fresh(), LAYERS, true), 0, { settings: { dimensions: 3 } })
    const other = tried(PCA(20), 4, { reduction: 'pca', grouping: 'kmeans' })
    expect(sameApproach(form, other)).toBe(false)
    expect(sameApproach(form, tried(UMAP(15, 6), 6))).toBe(true)
    const used = fillFromPreview(form, METHODS, LAYERS, 2, other, true)
    expect([used.reduction, used.grouping, used.kBy]).toEqual(['pca', 'kmeans', K_TABLE])
    expect(cells(used, 'components', 'k', 'source')).toEqual([[50, 6, 'form'], [50, 6, 'form'], [20, 4, 'preview held out'], [50, 6, 'form']])
    expect(cells(setReduction(used, 'umap'), 'dimensions')).toEqual([[3], [6], [6], [6]]) // UMAP's table is still there
    // a spectral preview brings its graph's neighbours with it
    expect(fillFromPreview(fresh(), METHODS, LAYERS, 0, tried(UMAP(15, 6), 6, { grouping: 'spectral', graphNeighbors: 40 }), false))
      .toMatchObject({ grouping: 'spectral', graphNeighbors: 40 })
  })
})

describe('the name and the problems', () => {
  it('suggests a name from the target word, k and neighbours, with the metric and minimum distance when unusual', () => {
    expect(suggestedName(fresh(), OPTIONS, METHODS, [])).toBe('tank-k6-n15')
    expect(suggestedName(setBasic(fresh(), { metric: 'cosine', min_dist: 0.25 }), OPTIONS, METHODS, [])).toBe('tank-k6-n15-cos-md0-25')
    expect(suggestedName({ ...fresh(), kBy: 'levels' }, OPTIONS, METHODS, [])).toBe('tank-k-levels-n15')
    expect(suggestedName({ ...fresh(), kBy: K_TABLE, k: 4 }, OPTIONS, METHODS, [])).toBe('tank-k4-n15') // the table's k leave the name on Basic's
    expect(suggestedName(fresh(), { ...OPTIONS, target_words: {} }, METHODS, [])).toBe('lens-k6-n15')
  })

  it("names another reduction by its own settings, and a grouping other than the usual one last", () => {
    const pca = setReduction(fresh(), 'pca')
    expect(suggestedName(pca, OPTIONS, METHODS, [])).toBe('tank-k6-pca50')
    expect(suggestedName(setGrouping(setBasic(pca, { components: 20 }), METHODS, 'kmeans'), OPTIONS, METHODS, [])).toBe('tank-k6-pca20-kmeans')
    expect(suggestedName(setGrouping(fresh(), METHODS, 'spectral'), OPTIONS, METHODS, [])).toBe('tank-k6-n15-spectral')
  })

  it("suggests a rebuilt lens's name with the first free -rN", () => {
    expect(suggestedName(fresh(), OPTIONS, METHODS, [], TUNED)).toBe('tank-tuned-r1')
    expect(suggestedName(fresh(), OPTIONS, METHODS, ['tank-tuned-r1', 'tank-tuned-r2'], TUNED)).toBe('tank-tuned-r3')
  })

  it('makes a typed name a slug', () => {
    expect(slug('Tank K5 (cosine)')).toBe('tank-k5-cosine-')
    expect(slug('--x')).toBe('x')
    expect(slug('a'.repeat(80))).toHaveLength(64)
  })

  it('stops a build for a bad or taken name, too many items, or a row out of range', () => {
    const ok = formProblems(fresh(), OPTIONS, METHODS, ['tank-k5'], 'tank-k6-n15')
    expect(ok).toEqual({ name: '', tooMany: false, badRow: -1 })
    expect(canBuild(ok)).toBe(true)
    expect(formProblems(fresh(), OPTIONS, METHODS, [], 'Tank').name).toBe('lower-case letters, digits, - and _ only')
    expect(formProblems(fresh(), OPTIONS, METHODS, [], '').name).toBe('lower-case letters, digits, - and _ only')
    expect(formProblems(fresh(), OPTIONS, METHODS, ['tank-k5'], 'tank-k5').name).toBe('a lens of this name exists')
    const big = { ...OPTIONS, default_items: 5000 }
    expect(formProblems(fresh(), big, METHODS, [], 'x').tooMany).toBe(true)
    for (const narrowed of [{ maxItems: 1000 }, { labels: ['aquarium'] }, { steps: [1] }]) {
      expect(formProblems({ ...fresh(), ...narrowed }, big, METHODS, [], 'x').tooMany).toBe(false)
    }
    const table = setTable(fresh(), LAYERS, true)
    const bad: Parameters<typeof editRow>[2][] = [{ settings: { n_neighbors: 1 } }, { settings: { n_neighbors: 201 } }, { settings: { n_neighbors: 7.5 } },
      { settings: { dimensions: 51 } }, { settings: { min_dist: 1 } }, { settings: { metric: 'hamming' } }, { k: 0 }, { k: 51 }]
    for (const change of bad) {
      const problems = formProblems(editRow(table, 2, change), OPTIONS, METHODS, [], 'x')
      expect(problems.badRow).toBe(2)
      expect(canBuild(problems)).toBe(false)
    }
    const edge = editRow(table, 2, { settings: { n_neighbors: 200, dimensions: 2, min_dist: 0.99 }, k: 50 })
    expect(formProblems(edge, OPTIONS, METHODS, [], 'x').badRow).toBe(-1)
    expect(rowRanges(table, METHODS)).toBe('neighbours 2–200, dimensions 2–50, min dist 0–0.99, k 1–50')
  })

  it("judges a row by the ranges of the reduction and grouping in view", () => {
    const pca = setTable(setGrouping(setReduction(fresh(), 'pca'), METHODS, 'kmeans'), LAYERS, true)
    expect(formProblems(pca, OPTIONS, METHODS, [], 'x').badRow).toBe(-1)
    expect(formProblems(editRow(pca, 1, { settings: { components: 201 } }), OPTIONS, METHODS, [], 'x').badRow).toBe(1)
    expect(formProblems(editRow(pca, 3, { k: 21 }), OPTIONS, METHODS, [], 'x').badRow).toBe(3) // above what K-means keeps
    expect(formProblems(editRow(pca, 3, { k: 20 }), OPTIONS, METHODS, [], 'x').badRow).toBe(-1)
    expect(rowRanges(pca, METHODS)).toBe('components 2–200, k 1–20')
    // a table left out of range on the reduction not in view does not stop a build
    const hidden = setReduction(editRow(setTable(fresh(), LAYERS, true), 0, { settings: { n_neighbors: 1 } }), 'pca')
    expect(formProblems(hidden, OPTIONS, METHODS, [], 'x').badRow).toBe(-1)
  })
})

describe('what is sent', () => {
  it('sends a plain build: its reduction and grouping named, one k, no table', () => {
    expect(buildBody(fresh(), METHODS, 's1', 'tank-k6-n15')).toEqual({
      session_id: 's1', name: 'tank-k6-n15', reduction: 'umap', n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean',
      grouping: 'ward', k: 6,
      holdout: { ...HOLDOUT, family_field: 'scene' }, source: 'residual_stream', token_position: 1, seed: 1, created_by: 'app',
      filters: { labels: null, steps: null, last_occurrence_only: true, max_items: null },
    })
  })

  it("sends a PCA lens its own setting and none of UMAP's, which the backend would refuse", () => {
    const form = setGrouping(setBasic(setReduction(setBasic(fresh(), { n_neighbors: 30 }), 'pca'), { components: 20 }), METHODS, 'kmeans')
    const body = buildBody(form, METHODS, 's1', 'tank-k6-pca20-kmeans')
    expect(body).toMatchObject({ reduction: 'pca', components: 20, grouping: 'kmeans', k: 6 })
    for (const key of ['n_neighbors', 'dimensions', 'min_dist', 'metric', 'grouping_neighbors', 'per_layer']) {
      expect(body).not.toHaveProperty(key)
    }
    expect(buildBody(fresh(), METHODS, 's1', 'x')).not.toHaveProperty('components')
  })

  it("sends a graph's neighbours for a grouping with a graph, and for no other", () => {
    const spectral = { ...setGrouping(fresh(), METHODS, 'spectral'), graphNeighbors: 30 }
    expect(buildBody(spectral, METHODS, 's1', 'x')).toMatchObject({ grouping: 'spectral', grouping_neighbors: 30 })
    expect(buildBody(setGrouping(spectral, METHODS, 'kmeans'), METHODS, 's1', 'x')).not.toHaveProperty('grouping_neighbors')
    expect(buildBody(setGrouping(spectral, METHODS, 'ward'), METHODS, 's1', 'x')).not.toHaveProperty('grouping_neighbors')
    expect(groupingBody(METHODS, 'spectral', 30)).toEqual({ grouping: 'spectral', grouping_neighbors: 30 })
    expect(groupingBody(METHODS, 'kmeans', 30)).toEqual({ grouping: 'kmeans' })
  })

  it('sends exactly one way of choosing k', () => {
    const named = buildBody({ ...fresh(), kBy: 'elbow' }, METHODS, 's1', 'x')
    expect([named.k_auto, named.k, named.k_per_layer]).toEqual(['elbow', undefined, undefined])
    const table = editRow(chooseKBy(fresh(), LAYERS, K_TABLE), 1, { k: 9 })
    const tabled = buildBody(table, METHODS, 's1', 'x')
    expect([tabled.k_per_layer, tabled.k, tabled.k_auto]).toEqual([[6, 9, 6, 6], undefined, undefined])
    const one = buildBody(chooseKBy(table, LAYERS, K_ONE), METHODS, 's1', 'x')
    expect([one.k, one.k_per_layer]).toEqual([6, undefined])
  })

  it("sends the table's settings with where each row came from, whatever chooses k", () => {
    const form = fillFromPreview(editRow(setTable(fresh(), LAYERS, true), 0, { settings: { dimensions: 3 } }), METHODS, LAYERS, 3,
      tried(UMAP(50, 12), 6), true)
    const body = buildBody(form, METHODS, 's1', 'x')
    expect(body.per_layer).toEqual([UMAP(15, 3), UMAP(15, 6), UMAP(15, 6), UMAP(50, 12)])
    expect(body.sources).toEqual(['table', 'form', 'form', 'preview held out'])
    expect(body.k).toBe(6)
    expect(buildBody(fresh(), METHODS, 's1', 'x')).not.toHaveProperty('per_layer')
  })

  it("sends the table of the reduction in view, and not the other's", () => {
    const both = editRow(setTable(setReduction(editRow(setTable(fresh(), LAYERS, true), 0, { settings: { dimensions: 3 } }), 'pca'), LAYERS, true),
      1, { settings: { components: 10 } })
    expect(buildBody(both, METHODS, 's1', 'x').per_layer).toEqual([PCA(50), PCA(10), PCA(50), PCA(50)])
    expect(buildBody(setReduction(both, 'umap'), METHODS, 's1', 'x').per_layer).toEqual([UMAP(15, 3), UMAP(15, 6), UMAP(15, 6), UMAP(15, 6)])
  })

  it('sends the filters: none ticked keeps all, and no cap keeps every item', () => {
    expect(filtersOf({ ...fresh(), labels: ['vehicle'], steps: [0, 1], lastOnly: false, maxItems: 300 }))
      .toEqual({ labels: ['vehicle'], steps: [0, 1], last_occurrence_only: false, max_items: 300 })
  })

  it('sends a rebuilt tuned lens as it was built', () => {
    const body = buildBody(startForm(OPTIONS, METHODS, TUNED), METHODS, 's1', 'tank-tuned-r1')
    expect(body).toMatchObject({
      reduction: 'umap', grouping: 'ward', metric: 'cosine', seed: 42, source: 'attention_write', token_position: 1, holdout: TUNED.holdout,
      k_per_layer: [10, 10, 9, 6], sources: ['tuned', 'tuned', 'table', 'preview held out'],
      filters: { labels: ['aquarium'], steps: null, last_occurrence_only: false, max_items: 200 },
    })
    expect(body.per_layer).toEqual(TUNED.settings.per_layer)
  })

  it('sends a rebuilt lens of another kind as it was built', () => {
    expect(buildBody(startForm(OPTIONS, METHODS, PCA_KMEANS), METHODS, 's1', 'tank-pca-r1')).toMatchObject({
      reduction: 'pca', components: 20, grouping: 'kmeans', k: 5, seed: 42,
    })
  })

  it("starts a preview from the layer's row, or from Basic's values, and shares the form's site and filters", () => {
    const form = editRow(setTable(fresh(), LAYERS, true), 1, { settings: { n_neighbors: 50 }, k: 4 })
    expect(previewStart(form, 1)).toEqual(tried(UMAP(50, 6), 4))
    expect(previewStart(fresh(), 1)).toEqual(tried(UMAP(15, 6), 6))
    expect(previewBase({ ...fresh(), maxItems: 100 }, 's1')).toEqual({
      session_id: 's1', seed: 1, source: 'residual_stream', token_position: 1, holdout: { ...HOLDOUT, family_field: 'scene' },
      filters: { labels: null, steps: null, last_occurrence_only: true, max_items: 100 },
    })
  })

  it("starts a preview of another reduction from that reduction's settings in the form, on the form's grouping", () => {
    const form = { ...setGrouping(setBasic(setReduction(fresh(), 'pca'), { components: 20 }), METHODS, 'spectral'), graphNeighbors: 30 }
    expect(previewStart(setReduction(form, 'umap'), 2, 'pca')).toEqual({ reduction: 'pca', grouping: 'spectral', graphNeighbors: 30, settings: PCA(20), k: 6 })
    const start = previewStart(form, 2)
    start.settings.components = 99
    expect(settingsIn(form)).toEqual(PCA(20)) // a preview's settings are its own copy
  })

  it("shows a row's k as the table's, the one k, or the method's name", () => {
    const form = editRow(setTable(fresh(), LAYERS, true), 0, { k: 9 })
    const row = rowsIn(form)![0]
    expect(shownK({ ...form, kBy: K_TABLE }, row)).toBe(9)
    expect(shownK(form, row)).toBe(6)
    expect(shownK({ ...form, kBy: 'levels' }, row)).toBe('levels')
  })
})

describe("k's slider", () => {
  it('rises from one limit to the other, by one where k is usually set', () => {
    const stops = STOPS.k
    expect([stops[0], stops[stops.length - 1]]).toEqual([LIMITS.k.min, LIMITS.k.max])
    expect(stops.every((stop, i) => i === 0 || stop > stops[i - 1])).toBe(true)
    expect(stops.slice(0, 20)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
  })
})
