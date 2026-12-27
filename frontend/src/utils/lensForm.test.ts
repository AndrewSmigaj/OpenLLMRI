// The build form's rules, each as a case written from Build's form (components/lenses/LensForm.tsx):
// what it starts from, what its handlers do, and what it sends.
import { describe, expect, it } from 'vitest'
import type { LensMethods, LensOptions, UmapSettings } from '../types/lens'
import {
  K_ONE, K_TABLE, buildBody, canBuild, chooseKBy, defaultHoldout, editRow, fillFromPreview, filtersOf, formLayers, formProblems,
  LIMITS, STOPS, positionsOf, previewBase, previewStart, setBasic, setSource, setTable, shownK, slug, startForm, suggestedName,
  type LensFormStart,
} from './lensForm'

const HOLDOUT = { family_field: null, whole_families: false, max_folds: null, test_share: 0.2 }
const METHODS: LensMethods = {
  reductions: [{ id: 'umap', label: 'UMAP', defaults: {} }], groupings: [{ id: 'ward', label: 'Ward (hierarchical); any k is a cut of its tree' }],
  k_auto: [{ id: 'elbow', note: 'the elbow' }, { id: 'silhouette', note: 'best separated' }, { id: 'levels', note: 'clear levels' }],
  defaults: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6, seed: 1, source: 'residual_stream',
    token_position: 1, last_occurrence_only: true },
  metrics: ['euclidean', 'cosine', 'correlation', 'manhattan'], holdout: HOLDOUT,
}
const OPTIONS: LensOptions = {
  session_id: 's1', n_records: 600, target_words: { tank: 600 }, labels: { aquarium: 100, vehicle: 100 }, steps: {},
  sources: { residual_stream: [0, 1], attention_write: [1] }, default_items: 499, max_items: 4095,
  layers: [0, 1, 2, 3], category_fields: { scene: 40, register: 3 }, declared_holdout: null,
}
const LAYERS = formLayers(OPTIONS)
const UMAP = (n: number, d: number): UmapSettings => ({ n_neighbors: n, dimensions: d, min_dist: 0.1, metric: 'euclidean' })
const fresh = () => startForm(OPTIONS, METHODS)

const TUNED: LensFormStart = {
  from: 'tank-tuned',
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine', seed: 42,
    per_layer: [UMAP(50, 12), UMAP(15, 12), UMAP(15, 3), UMAP(5, 6)], sources: ['tuned', 'tuned', 'table', 'preview held out'] },
  k_per_layer: [10, 10, 9, 6], site: { source: 'attention_write', token_position: 1 },
  filters: { labels: ['aquarium'], steps: null, last_occurrence_only: false, max_items: 200 },
  holdout: { family_field: 'register', whole_families: true, max_folds: 12, test_share: 0.25 },
}

describe('what the form starts from', () => {
  it("takes the backend's defaults for a new lens, with no table", () => {
    expect(fresh()).toEqual({
      n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6, kBy: K_ONE, rows: null,
      holdout: { ...HOLDOUT, family_field: 'scene' }, name: '', source: 'residual_stream', position: 1,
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
      n_neighbors: 15, dimensions: 6, metric: 'cosine', seed: 42, source: 'attention_write', position: 1,
      labels: ['aquarium'], steps: [], lastOnly: false, maxItems: 200, holdout: TUNED.holdout,
    })
  })

  it('opens a rebuilt lens whose layers differ with its table, each row saying where it came from, and k from the table', () => {
    const form = startForm(OPTIONS, METHODS, TUNED)
    expect(form.kBy).toBe(K_TABLE)
    expect(form.rows).toEqual([
      { ...UMAP(50, 12), k: 10, source: 'tuned' }, { ...UMAP(15, 12), k: 10, source: 'tuned' },
      { ...UMAP(15, 3), k: 9, source: 'table' }, { ...UMAP(5, 6), k: 6, source: 'preview held out' },
    ])
    // settings per layer with no record of where they came from read as tuned
    const bare = startForm(OPTIONS, METHODS, { ...TUNED, settings: { ...TUNED.settings, sources: null } })
    expect(bare.rows?.map(r => r.source)).toEqual(['tuned', 'tuned', 'tuned', 'tuned'])
  })

  it('takes one k for a rebuilt lens whose k is the same at every layer', () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, settings: { n_neighbors: 20 }, k_per_layer: [5, 5, 5, 5] })
    expect([form.k, form.kBy, form.rows]).toEqual([5, K_ONE, null])
    expect(form.n_neighbors).toBe(20)
  })

  it("opens a table for a rebuilt lens whose k alone differs, every row holding the form's settings", () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, settings: { n_neighbors: 20, dimensions: 8 }, k_per_layer: [4, 5, 5, 6] })
    expect(form.kBy).toBe(K_TABLE)
    expect(form.k).toBe(6) // the backend's default, since no one k holds
    expect(form.rows?.map(r => [r.n_neighbors, r.dimensions, r.k, r.source])).toEqual([
      [20, 8, 4, 'form'], [20, 8, 5, 'form'], [20, 8, 5, 'form'], [20, 8, 6, 'form']])
  })

  it('keeps settings per layer with one k at every layer when the k do not differ', () => {
    const form = startForm(OPTIONS, METHODS, { ...TUNED, k_per_layer: [6, 6, 6, 6] })
    expect([form.kBy, form.k, form.rows?.length]).toEqual([K_ONE, 6, 4])
  })

  it('reads a cap of no items as no cap', () => {
    expect(startForm(OPTIONS, METHODS, { ...TUNED, filters: { max_items: 0 } }).maxItems).toBeNull()
  })
})

describe("the form's handlers", () => {
  it("sends Basic's values to the rows that still hold the form's settings, and to no other", () => {
    let form = setTable(fresh(), LAYERS, true)
    form = editRow(form, 1, { dimensions: 12 })
    form = setBasic(form, { n_neighbors: 30, metric: 'cosine' })
    expect([form.n_neighbors, form.metric]).toEqual([30, 'cosine'])
    expect(form.rows?.map(r => [r.n_neighbors, r.metric, r.source])).toEqual([
      [30, 'cosine', 'form'], [15, 'euclidean', 'table'], [30, 'cosine', 'form'], [30, 'cosine', 'form']])
    expect(setBasic(fresh(), { dimensions: 9 })).toMatchObject({ dimensions: 9, rows: null })
  })

  it("makes a row edited by hand the table's, but leaves the source alone when only its k changes", () => {
    let form = setTable(fresh(), LAYERS, true)
    form = editRow(form, 0, { k: 9 })
    form = editRow(form, 2, { min_dist: 0.5 })
    expect(form.rows?.map(r => [r.k, r.min_dist, r.source])).toEqual([[9, 0.1, 'form'], [6, 0.1, 'form'], [6, 0.5, 'table'], [6, 0.1, 'form']])
    expect(editRow(fresh(), 0, { k: 3 }).rows).toBeNull()
  })

  it("switches the table on from Basic's values, and off again taking k from the table with it", () => {
    const on = setTable(setBasic(fresh(), { n_neighbors: 40 }), LAYERS, true)
    expect(on.rows).toEqual(LAYERS.map(() => ({ n_neighbors: 40, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6, source: 'form' })))
    expect(setTable({ ...on, kBy: K_TABLE }, LAYERS, false)).toMatchObject({ rows: null, kBy: K_ONE })
    expect(setTable({ ...on, kBy: 'elbow' }, LAYERS, false)).toMatchObject({ rows: null, kBy: 'elbow' })
  })

  it("chooses how each layer's k is set; the table's k switches the table on", () => {
    expect(chooseKBy(fresh(), LAYERS, 'silhouette')).toMatchObject({ kBy: 'silhouette', rows: null })
    const tabled = chooseKBy(fresh(), LAYERS, K_TABLE)
    expect([tabled.kBy, tabled.rows?.length]).toEqual([K_TABLE, 4])
    const kept = chooseKBy(editRow(tabled, 3, { k: 9 }), LAYERS, K_TABLE)
    expect(kept.rows?.[3].k).toBe(9) // a table already there is kept
    expect(chooseKBy(tabled, LAYERS, K_ONE)).toMatchObject({ kBy: K_ONE, rows: tabled.rows })
  })

  it("fills a layer's row from a preview, marked in sample or held out", () => {
    const filled = fillFromPreview(fresh(), LAYERS, 2, { ...UMAP(30, 4), k: 6 }, false)
    expect(filled.rows?.map(r => [r.n_neighbors, r.dimensions, r.k, r.source])).toEqual([
      [15, 6, 6, 'form'], [15, 6, 6, 'form'], [30, 4, 6, 'preview'], [15, 6, 6, 'form']])
    expect(filled.kBy).toBe(K_ONE) // the preview's k is the layer's, so how k is chosen stays
    const held = fillFromPreview(filled, LAYERS, 0, { ...UMAP(5, 3), k: 6 }, true)
    expect(held.rows?.[0]).toEqual({ ...UMAP(5, 3), k: 6, source: 'preview held out' })
    expect(held.rows?.[2].source).toBe('preview')
  })

  it("takes each layer's k from the table when a preview's k differs from the layer's", () => {
    expect(fillFromPreview(fresh(), LAYERS, 1, { ...UMAP(15, 6), k: 4 }, false).kBy).toBe(K_TABLE)
    expect(fillFromPreview({ ...fresh(), kBy: 'elbow' }, LAYERS, 1, { ...UMAP(15, 6), k: 4 }, false).kBy).toBe(K_TABLE)
    const rows = editRow(setTable(fresh(), LAYERS, true), 1, { k: 4 }) // the table on, k still one for every layer
    expect(fillFromPreview(rows, LAYERS, 1, { ...UMAP(15, 6), k: 4 }, false).kBy).toBe(K_ONE) // the row's own k
  })

  it('keeps the token position across a change of source when the new source has it', () => {
    expect(setSource(fresh(), OPTIONS, 'attention_write')).toMatchObject({ source: 'attention_write', position: 1 })
    expect(setSource({ ...fresh(), position: 0 }, OPTIONS, 'attention_write').position).toBe(1)
    expect(positionsOf(fresh(), OPTIONS, METHODS)).toEqual([0, 1])
    expect(positionsOf({ ...fresh(), source: 'nowhere' }, OPTIONS, METHODS)).toEqual([1])
  })
})

describe('the name and the problems', () => {
  it('suggests a name from the target word, k and neighbours, with the metric and minimum distance when unusual', () => {
    expect(suggestedName(fresh(), OPTIONS, [])).toBe('tank-k6-n15')
    expect(suggestedName(setBasic(fresh(), { metric: 'cosine', min_dist: 0.25 }), OPTIONS, [])).toBe('tank-k6-n15-cos-md0-25')
    expect(suggestedName({ ...fresh(), kBy: 'levels' }, OPTIONS, [])).toBe('tank-k-levels-n15')
    expect(suggestedName({ ...fresh(), kBy: K_TABLE, k: 4 }, OPTIONS, [])).toBe('tank-k4-n15') // the table's k leave the name on Basic's
    expect(suggestedName(fresh(), { ...OPTIONS, target_words: {} }, [])).toBe('lens-k6-n15')
  })

  it("suggests a rebuilt lens's name with the first free -rN", () => {
    expect(suggestedName(fresh(), OPTIONS, [], TUNED)).toBe('tank-tuned-r1')
    expect(suggestedName(fresh(), OPTIONS, ['tank-tuned-r1', 'tank-tuned-r2'], TUNED)).toBe('tank-tuned-r3')
  })

  it('makes a typed name a slug', () => {
    expect(slug('Tank K5 (cosine)')).toBe('tank-k5-cosine-')
    expect(slug('--x')).toBe('x')
    expect(slug('a'.repeat(80))).toHaveLength(64)
  })

  it('stops a build for a bad or taken name, too many items, or a row out of range', () => {
    const ok = formProblems(fresh(), OPTIONS, ['tank-k5'], 'tank-k6-n15')
    expect(ok).toEqual({ name: '', tooMany: false, badRow: -1 })
    expect(canBuild(ok)).toBe(true)
    expect(formProblems(fresh(), OPTIONS, [], 'Tank').name).toBe('lower-case letters, digits, - and _ only')
    expect(formProblems(fresh(), OPTIONS, [], '').name).toBe('lower-case letters, digits, - and _ only')
    expect(formProblems(fresh(), OPTIONS, ['tank-k5'], 'tank-k5').name).toBe('a lens of this name exists')
    const big = { ...OPTIONS, default_items: 5000 }
    expect(formProblems(fresh(), big, [], 'x').tooMany).toBe(true)
    for (const narrowed of [{ maxItems: 1000 }, { labels: ['aquarium'] }, { steps: [1] }]) {
      expect(formProblems({ ...fresh(), ...narrowed }, big, [], 'x').tooMany).toBe(false)
    }
    const table = setTable(fresh(), LAYERS, true)
    for (const bad of [{ n_neighbors: 1 }, { n_neighbors: 201 }, { dimensions: 51 }, { min_dist: 1 }, { k: 0 }, { k: 51 }]) {
      const problems = formProblems(editRow(table, 2, bad), OPTIONS, [], 'x')
      expect(problems.badRow).toBe(2)
      expect(canBuild(problems)).toBe(false)
    }
    expect(formProblems(editRow(table, 2, { n_neighbors: 200, dimensions: 2, min_dist: 0.99, k: 50 }), OPTIONS, [], 'x').badRow).toBe(-1)
  })
})

describe('what is sent', () => {
  it('sends a plain build: one k, no table', () => {
    expect(buildBody(fresh(), 's1', 'tank-k6-n15')).toEqual({
      session_id: 's1', name: 'tank-k6-n15', n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6,
      holdout: { ...HOLDOUT, family_field: 'scene' }, source: 'residual_stream', token_position: 1, seed: 1, created_by: 'app',
      filters: { labels: null, steps: null, last_occurrence_only: true, max_items: null },
    })
  })

  it('sends exactly one way of choosing k', () => {
    const named = buildBody({ ...fresh(), kBy: 'elbow' }, 's1', 'x')
    expect([named.k_auto, named.k, named.k_per_layer]).toEqual(['elbow', undefined, undefined])
    const table = editRow(chooseKBy(fresh(), LAYERS, K_TABLE), 1, { k: 9 })
    const tabled = buildBody(table, 's1', 'x')
    expect([tabled.k_per_layer, tabled.k, tabled.k_auto]).toEqual([[6, 9, 6, 6], undefined, undefined])
    const one = buildBody(chooseKBy(table, LAYERS, K_ONE), 's1', 'x')
    expect([one.k, one.k_per_layer]).toEqual([6, undefined])
  })

  it("sends the table's settings with where each row came from, whatever chooses k", () => {
    const form = fillFromPreview(editRow(setTable(fresh(), LAYERS, true), 0, { dimensions: 3 }), LAYERS, 3, { ...UMAP(50, 12), k: 6 }, true)
    const body = buildBody(form, 's1', 'x')
    expect(body.per_layer).toEqual([UMAP(15, 3), UMAP(15, 6), UMAP(15, 6), UMAP(50, 12)])
    expect(body.sources).toEqual(['table', 'form', 'form', 'preview held out'])
    expect(body.k).toBe(6)
    expect(buildBody(fresh(), 's1', 'x')).not.toHaveProperty('per_layer')
  })

  it('sends the filters: none ticked keeps all, and no cap keeps every item', () => {
    expect(filtersOf({ ...fresh(), labels: ['vehicle'], steps: [0, 1], lastOnly: false, maxItems: 300 }))
      .toEqual({ labels: ['vehicle'], steps: [0, 1], last_occurrence_only: false, max_items: 300 })
  })

  it('sends a rebuilt tuned lens as it was built', () => {
    const body = buildBody(startForm(OPTIONS, METHODS, TUNED), 's1', 'tank-tuned-r1')
    expect(body).toMatchObject({
      metric: 'cosine', seed: 42, source: 'attention_write', token_position: 1, holdout: TUNED.holdout,
      k_per_layer: [10, 10, 9, 6], sources: ['tuned', 'tuned', 'table', 'preview held out'],
      filters: { labels: ['aquarium'], steps: null, last_occurrence_only: false, max_items: 200 },
    })
    expect(body.per_layer).toEqual(TUNED.settings.per_layer)
  })

  it("starts a preview from the layer's row, or from Basic's values, and shares the form's site and filters", () => {
    const form = editRow(setTable(fresh(), LAYERS, true), 1, { n_neighbors: 50, k: 4 })
    expect(previewStart(form, 1)).toEqual({ ...UMAP(50, 6), k: 4 })
    expect(previewStart(fresh(), 1)).toEqual({ ...UMAP(15, 6), k: 6 })
    expect(previewBase({ ...fresh(), maxItems: 100 }, 's1')).toEqual({
      session_id: 's1', seed: 1, source: 'residual_stream', token_position: 1, holdout: { ...HOLDOUT, family_field: 'scene' },
      filters: { labels: null, steps: null, last_occurrence_only: true, max_items: 100 },
    })
  })

  it("shows a row's k as the table's, the one k, or the method's name", () => {
    const form = editRow(setTable(fresh(), LAYERS, true), 0, { k: 9 })
    expect(shownK({ ...form, kBy: K_TABLE }, form.rows![0])).toBe(9)
    expect(shownK(form, form.rows![0])).toBe(6)
    expect(shownK({ ...form, kBy: 'levels' }, form.rows![0])).toBe('levels')
  })
})

describe("the sliders' stops", () => {
  it('rise from one limit to the other, finer at the low end where the settings are usually set', () => {
    for (const key of ['n_neighbors', 'dimensions', 'k'] as const) {
      const stops = STOPS[key]
      expect([stops[0], stops[stops.length - 1]]).toEqual([LIMITS[key].min, LIMITS[key].max])
      expect(stops.every((stop, i) => i === 0 || stop > stops[i - 1])).toBe(true)
      expect(stops[1] - stops[0]).toBe(1)
    }
    expect(STOPS.n_neighbors).toContain(15)
    expect(STOPS.n_neighbors).not.toContain(33) // a number between two stops is typed
  })
})
