// The build form's rules (ROOM-38), with no drawing in them: what a new lens or a rebuilt one starts
// from, how Basic's values reach the per-layer table, what a row edited by hand or filled from a
// preview becomes, the suggested name, the problems that stop a build, and what is sent. Written
// from Build's form (components/lenses/LensForm.tsx), which they must match: a wrong request builds
// the wrong lens without an error. Pure, so each rule is unit-tested.
import type {
  HoldoutDesign, LensBuildBody, LensFiltersBody, LensMethods, LensOptions, LensSettings, Metric, PreviewBody,
  SettingsSource, UmapSettings,
} from '../types/lens'

// A lens to rebuild with other settings: everything the form can carry over from it
export interface LensFormStart {
  from: string
  settings: LensSettings
  k_per_layer: number[] | null
  site: { source: string; token_position: number }
  filters: LensFiltersBody
  holdout: HoldoutDesign | null
}

// One layer's row of the settings table: its UMAP settings, its k, and where the settings came from
export interface LayerRow extends UmapSettings { k: number; source: SettingsSource }

// How each layer's k is chosen: one k at every layer, the table's k, or a named method's id (elbow,
// silhouette, levels)
export const K_ONE = 'one'
export const K_TABLE = 'table'

export interface BuildForm {
  n_neighbors: number
  dimensions: number
  min_dist: number
  metric: Metric
  k: number
  kBy: string
  rows: LayerRow[] | null // settings per layer; null while every layer takes Basic's
  holdout: HoldoutDesign
  name: string // '' takes the suggested name
  source: string
  position: number
  labels: string[] // none keeps every label
  steps: number[]
  lastOnly: boolean
  maxItems: number | null // null keeps all
  seed: number
}

// The ranges the backend takes; Basic's sliders and the table's boxes share them
export const LIMITS = {
  n_neighbors: { min: 2, max: 200, step: 1 },
  dimensions: { min: 2, max: 50, step: 1 },
  min_dist: { min: 0, max: 0.99, step: 0.05 },
  k: { min: 1, max: 50, step: 1 },
} as const

// Where each slider stops: every value where the useful ones sit, wider steps beyond them, so a
// long range gives its low end room. A typed number may be any value inside the limits.
const run = (from: number, to: number, by = 1) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by)
export const STOPS = {
  n_neighbors: [...run(2, 30), ...run(35, 100, 5), ...run(110, 200, 10)],
  dimensions: [...run(2, 16), 20, 24, 32, 40, 50],
  k: [...run(1, 20), 25, 30, 40, 50],
} as const

export const NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/
export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+/, '').slice(0, 64)

export const settingsOf = (row: UmapSettings): UmapSettings =>
  ({ n_neighbors: row.n_neighbors, dimensions: row.dimensions, min_dist: row.min_dist, metric: row.metric })

// The capture's layers (24 while a capture lists none)
export const formLayers = (options: LensOptions): number[] =>
  (options.layers.length ? options.layers : Array.from({ length: 24 }, (_, i) => i))

// The held-out families a new lens starts with: the capture's declared design, else scene families
// when the items name them, else none (stratified folds, marked weaker)
export function defaultHoldout(options: LensOptions, methods: LensMethods): HoldoutDesign {
  if (options.declared_holdout) return { ...methods.holdout, ...options.declared_holdout }
  return { ...methods.holdout, family_field: 'scene' in options.category_fields ? 'scene' : null }
}

const basicOf = (form: BuildForm): UmapSettings => settingsOf(form)
const formRow = (form: BuildForm): LayerRow => ({ ...basicOf(form), k: form.k, source: 'form' })

// The form as it opens: the backend's defaults for a new lens, or a lens's own values for
// "Rebuild with…". A rebuilt lens whose settings or k differ by layer opens with its table, and with
// each layer's k taken from the table when its k differ.
export function startForm(options: LensOptions, methods: LensMethods, start?: LensFormStart | null): BuildForm {
  const base = start?.settings ?? {}
  const sources = Object.keys(options.sources)
  const layers = formLayers(options)
  const ks = start?.k_per_layer ?? null
  const uniformK = ks && new Set(ks).size === 1 ? ks[0] : null
  const basic: UmapSettings = {
    n_neighbors: base.n_neighbors ?? methods.defaults.n_neighbors ?? 15,
    dimensions: base.dimensions ?? methods.defaults.dimensions ?? 6,
    min_dist: base.min_dist ?? methods.defaults.min_dist ?? 0.1,
    metric: base.metric ?? methods.defaults.metric ?? 'euclidean',
  }
  const k = uniformK ?? methods.defaults.k
  const perLayer = base.per_layer
  const tabled = !!perLayer?.length || (ks !== null && uniformK === null)
  const rows: LayerRow[] | null = !tabled ? null : layers.map((_, li) => ({
    ...(perLayer?.[li] ? settingsOf(perLayer[li]) : basic),
    k: ks?.[li] ?? k,
    source: base.sources?.[li] ?? (perLayer?.length ? 'tuned' : 'form'),
  }))
  const source = start?.site.source ?? (sources.includes(methods.defaults.source) ? methods.defaults.source : sources[0] ?? '')
  const positions = options.sources[source] ?? [methods.defaults.token_position]
  return {
    ...basic, k,
    kBy: rows !== null && ks !== null && uniformK === null ? K_TABLE : K_ONE,
    rows,
    holdout: start?.holdout ?? defaultHoldout(options, methods),
    name: '',
    source,
    position: start?.site.token_position
      ?? (positions.includes(methods.defaults.token_position) ? methods.defaults.token_position : positions[0]),
    labels: start?.filters.labels ?? [],
    steps: start?.filters.steps ?? [],
    lastOnly: start?.filters.last_occurrence_only ?? methods.defaults.last_occurrence_only,
    maxItems: start?.filters.max_items || null,
    seed: base.seed ?? methods.defaults.seed,
  }
}

// Basic's values reach the table's rows that still hold the form's settings
export function setBasic(form: BuildForm, change: Partial<UmapSettings>): BuildForm {
  return { ...form, ...change, rows: form.rows?.map(row => (row.source === 'form' ? { ...row, ...change } : row)) ?? null }
}

// A row's own settings make it the table's; its k is not a UMAP setting and leaves the source alone
export function editRow(form: BuildForm, layerIndex: number, change: Partial<Omit<LayerRow, 'source'>>): BuildForm {
  return {
    ...form,
    rows: form.rows?.map((row, i) => (i !== layerIndex ? row
      : { ...row, ...change, source: 'k' in change ? row.source : 'table' })) ?? null,
  }
}

// The table switched on (every layer starting from Basic's values) or off (k from the table goes with it)
export function setTable(form: BuildForm, layers: number[], on: boolean): BuildForm {
  if (on) return { ...form, rows: layers.map(() => formRow(form)) }
  return { ...form, rows: null, kBy: form.kBy === K_TABLE ? K_ONE : form.kBy }
}

// How each layer's k is chosen; choosing the table's k switches the table on
export function chooseKBy(form: BuildForm, layers: number[], by: string): BuildForm {
  const tabled = by === K_TABLE && !form.rows ? setTable(form, layers, true) : form
  return { ...tabled, kBy: by }
}

// A preview's settings and k fill its layer's row, marked as from a preview (held out or not); a k
// that differs from the layer's takes each layer's k from the table
export function fillFromPreview(form: BuildForm, layers: number[], layerIndex: number,
                                values: UmapSettings & { k: number }, heldOut: boolean): BuildForm {
  const source: SettingsSource = heldOut ? 'preview held out' : 'preview'
  const before = form.rows?.[layerIndex]?.k ?? form.k
  const rows = (form.rows ?? layers.map(() => formRow(form)))
    .map((row, i) => (i === layerIndex ? { ...settingsOf(values), k: values.k, source } : row))
  return { ...form, rows, kBy: values.k !== before ? K_TABLE : form.kBy }
}

// A new source keeps the token position when it has it, else takes its first
export function setSource(form: BuildForm, options: LensOptions, source: string): BuildForm {
  const positions = options.sources[source] ?? []
  return { ...form, source, position: positions.includes(form.position) ? form.position : positions[0] }
}

// The token positions the chosen source was captured at
export const positionsOf = (form: BuildForm, options: LensOptions, methods: LensMethods): number[] =>
  options.sources[form.source] ?? [methods.defaults.token_position]

// The name the form proposes: the rebuilt lens's name with the first free "-rN", or the target word
// with k, neighbours, and the metric and minimum distance when they are not the usual ones
export function suggestedName(form: BuildForm, options: LensOptions, takenNames: string[], start?: LensFormStart | null): string {
  if (start) {
    for (let i = 1; ; i++) if (!takenNames.includes(`${start.from}-r${i}`)) return `${start.from}-r${i}`.slice(0, 64)
  }
  const target = Object.keys(options.target_words)[0] ?? 'lens'
  const k = form.kBy !== K_ONE && form.kBy !== K_TABLE ? `k-${form.kBy}` : `k${form.k}`
  return slug(`${target}-${k}-n${form.n_neighbors}${form.metric === 'euclidean' ? '' : `-${form.metric.slice(0, 3)}`}`
    + `${form.min_dist === 0.1 ? '' : `-md${form.min_dist}`}`)
}

export interface FormProblems {
  name: string // '' when the name is fine
  tooMany: boolean // more items than a lens holds, and nothing narrows them
  badRow: number // the first table row out of range, or -1
}

const inRange = (value: number, limit: { min: number; max: number }) => value >= limit.min && value <= limit.max

export function formProblems(form: BuildForm, options: LensOptions, takenNames: string[], name: string): FormProblems {
  return {
    name: !NAME.test(name) ? 'lower-case letters, digits, - and _ only' : takenNames.includes(name) ? 'a lens of this name exists' : '',
    tooMany: form.maxItems === null && !form.steps.length && !form.labels.length && options.default_items > options.max_items,
    badRow: form.rows?.findIndex(row => !(inRange(row.n_neighbors, LIMITS.n_neighbors) && inRange(row.dimensions, LIMITS.dimensions)
      && inRange(row.min_dist, LIMITS.min_dist) && inRange(row.k, LIMITS.k))) ?? -1,
  }
}

export const canBuild = (problems: FormProblems) => !problems.name && !problems.tooMany && problems.badRow < 0

export function filtersOf(form: BuildForm): LensFiltersBody {
  return {
    labels: form.labels.length ? form.labels : null, steps: form.steps.length ? form.steps : null,
    last_occurrence_only: form.lastOnly, max_items: form.maxItems,
  }
}

// What a build sends: the table's rows with where each came from, and exactly one way of choosing k
export function buildBody(form: BuildForm, session: string, name: string): LensBuildBody {
  const named = form.kBy !== K_ONE && form.kBy !== K_TABLE
  return {
    session_id: session, name, ...basicOf(form),
    ...(form.rows ? { per_layer: form.rows.map(settingsOf), sources: form.rows.map(row => row.source) } : {}),
    ...(named ? { k_auto: form.kBy } : form.kBy === K_TABLE && form.rows ? { k_per_layer: form.rows.map(row => row.k) } : { k: form.k }),
    holdout: form.holdout, source: form.source, token_position: form.position, seed: form.seed, created_by: 'app',
    filters: filtersOf(form),
  }
}

// What a one-layer preview starts from at a layer: its row, or Basic's values
export function previewStart(form: BuildForm, layerIndex: number): UmapSettings & { k: number } {
  const row = form.rows?.[layerIndex]
  return row ? { ...settingsOf(row), k: row.k } : { ...basicOf(form), k: form.k }
}

// What every preview of this form shares: the capture, the site, the filters, the seed and the held-out design
export function previewBase(form: BuildForm, session: string): Omit<PreviewBody, 'layer' | 'settings' | 'k' | 'held_out' | 'created_by'> {
  return { session_id: session, seed: form.seed, source: form.source, token_position: form.position, filters: filtersOf(form),
    holdout: form.holdout }
}

// What the table's k column shows for a row: its own k from the table, else the method's name or the one k
export const shownK = (form: BuildForm, row: LayerRow): string | number =>
  (form.kBy === K_TABLE ? row.k : form.kBy === K_ONE ? form.k : form.kBy)
