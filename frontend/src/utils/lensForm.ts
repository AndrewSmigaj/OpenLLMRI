// The build form's rules (ROOM-38, LENS-58), with no drawing in them: what a new lens or a rebuilt
// one starts from, the reduction and the grouping in view, how the lens-wide values reach the
// per-layer table, what a row edited by hand or filled from a preview becomes, the suggested name,
// the problems that stop a build, and what is sent. A wrong request builds the wrong lens without an
// error, so each rule is unit-tested. What each reduction's settings are comes from
// utils/lensKinds.ts and the backend's list of methods; nothing here names a reduction.
import type {
  HoldoutDesign, LensBuildBody, LensFiltersBody, LensMethods, LensOptions, LensSettings, PreviewBody, ReductionSettings,
  SettingsSource,
} from '../types/lens'
import { fieldAccepts, groupingMethod, groupingOf, ownSettings, reductionForm, reductionMethod, reductionOf } from './lensKinds'

// A lens to rebuild with other settings: everything the form can carry over from it
export interface LensFormStart {
  from: string
  settings: LensSettings
  k_per_layer: number[] | null
  site: { source: string; token_position: number }
  filters: LensFiltersBody
  holdout: HoldoutDesign | null
}

// One layer's row of the settings table: its reduction's settings, its k, and where the settings came from
export interface LayerRow { settings: ReductionSettings; k: number; source: SettingsSource }

// One reduction's part of the form: its lens-wide settings, and its table (null while every layer
// takes the lens-wide ones)
export interface ReductionPart { settings: ReductionSettings; rows: LayerRow[] | null }

// How each layer's k is chosen: one k at every layer, the table's k, or a named method's id (elbow,
// silhouette, levels)
export const K_ONE = 'one'
export const K_TABLE = 'table'
// The method that reads a merge tree's clear levels: offered only with a grouping that has a tree
export const K_LEVELS = 'levels'

export interface BuildForm {
  reduction: string // the reduction in view: the one the lens is built on
  parts: Record<string, ReductionPart> // every reduction's part, kept while another is in view
  grouping: string
  graphNeighbors: number // a grouping with a graph (spectral) takes them; sent for no other
  k: number
  kBy: string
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

// k's range in a build, and where its slider stops (every value where the useful ones sit, wider
// steps beyond them; a typed number may be any value inside the limits)
const run = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
export const LIMITS = { k: { min: 1, max: 50, step: 1 } } as const
export const STOPS = { k: [...run(1, 20), 25, 30, 40, 50] } as const

export const NAME = /^[a-z0-9][a-z0-9_-]{0,63}$/
export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+/, '').slice(0, 64)

// The setting a grouping's graph takes, as requests and the backend's list name it
const GRAPH = 'grouping_neighbors'
export const hasGraph = (methods: LensMethods, grouping: string): boolean => GRAPH in groupingMethod(methods, grouping).settings
// The graph's range and starting value, from the first grouping that has one
export function graphRange(methods: LensMethods): { default: number; min: number; max: number } {
  return methods.groupings.find(g => GRAPH in g.settings)?.settings[GRAPH] ?? { default: 15, min: 2, max: 200 }
}

// The k a build can ask of a grouping: any up to the form's limit with a tree, else what the grouping keeps
export function kLimit(methods: LensMethods, grouping: string): { min: number; max: number; step: number } {
  const kept = groupingMethod(methods, grouping).k_max
  return { ...LIMITS.k, max: Math.min(LIMITS.k.max, kept ?? LIMITS.k.max) }
}
export const kStops = (methods: LensMethods, grouping: string): number[] => STOPS.k.filter(k => k <= kLimit(methods, grouping).max)

// The methods that can choose each layer's k with this grouping: the tree's levels need a tree
export const kMethods = (methods: LensMethods, grouping: string): LensMethods['k_auto'] =>
  methods.k_auto.filter(m => m.id !== K_LEVELS || groupingMethod(methods, grouping).tree)

export const settingsIn = (form: BuildForm): ReductionSettings => form.parts[form.reduction].settings
export const rowsIn = (form: BuildForm): LayerRow[] | null => form.parts[form.reduction].rows
const withPart = (form: BuildForm, change: Partial<ReductionPart>): BuildForm =>
  ({ ...form, parts: { ...form.parts, [form.reduction]: { ...form.parts[form.reduction], ...change } } })

// The capture's layers (24 while a capture lists none)
export const formLayers = (options: LensOptions): number[] =>
  (options.layers.length ? options.layers : Array.from({ length: 24 }, (_, i) => i))

// The held-out families a new lens starts with: the capture's declared design, else scene families
// when the items name them, else none (stratified folds, marked weaker)
export function defaultHoldout(options: LensOptions, methods: LensMethods): HoldoutDesign {
  if (options.declared_holdout) return { ...methods.holdout, ...options.declared_holdout }
  return { ...methods.holdout, family_field: 'scene' in options.category_fields ? 'scene' : null }
}

const formRow = (form: BuildForm): LayerRow => ({ settings: settingsIn(form), k: form.k, source: 'form' })

// The form as it opens: the backend's defaults for a new lens, or a lens's own values for
// "Rebuild with…" (its reduction and grouping in view). A rebuilt lens whose settings or k differ
// by layer opens with its table, and with each layer's k taken from the table when its k differ.
export function startForm(options: LensOptions, methods: LensMethods, start?: LensFormStart | null): BuildForm {
  const base: LensSettings = start?.settings ?? {}
  const reduction = start ? reductionOf(base) : methods.defaults.reduction
  const sources = Object.keys(options.sources)
  const layers = formLayers(options)
  const ks = start?.k_per_layer ?? null
  const uniformK = ks && new Set(ks).size === 1 ? ks[0] : null
  const k = uniformK ?? methods.defaults.k
  const perLayer = base.per_layer
  const tabled = !!perLayer?.length || (ks !== null && uniformK === null)
  const parts = Object.fromEntries(methods.reductions.map((method): [string, ReductionPart] => {
    const described = reductionForm(method.id)
    if (method.id !== reduction) return [method.id, { settings: { ...method.defaults }, rows: null }]
    const settings = { ...method.defaults, ...ownSettings(described, base) }
    return [method.id, {
      settings,
      rows: !tabled ? null : layers.map((_, li) => ({
        settings: perLayer?.[li] ? { ...method.defaults, ...ownSettings(described, perLayer[li]) } : settings,
        k: ks?.[li] ?? k,
        source: base.sources?.[li] ?? (perLayer?.length ? 'tuned' : 'form'),
      })),
    }]
  }))
  const source = start?.site.source ?? (sources.includes(methods.defaults.source) ? methods.defaults.source : sources[0] ?? '')
  const positions = options.sources[source] ?? [methods.defaults.token_position]
  return {
    reduction, parts,
    grouping: start ? groupingOf(base) : methods.defaults.grouping,
    graphNeighbors: base.grouping_neighbors ?? graphRange(methods).default,
    k,
    kBy: tabled && ks !== null && uniformK === null ? K_TABLE : K_ONE,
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

// Another reduction comes into view with the settings and table it was left with. While each layer's
// k comes from the table, a reduction that has no table yet gets one, holding the k of the one in view.
export function setReduction(form: BuildForm, reduction: string): BuildForm {
  if (reduction === form.reduction) return form
  const leaving = rowsIn(form)
  const next = { ...form, reduction }
  if (form.kBy !== K_TABLE || !leaving || rowsIn(next)) return next
  return withPart(next, { rows: leaving.map(row => ({ settings: settingsIn(next), k: row.k, source: 'form' })) })
}

// Another grouping: a k above what it keeps comes down to that (the form's k and every table's), and
// the tree's levels stop choosing k when it has no tree
export function setGrouping(form: BuildForm, methods: LensMethods, grouping: string): BuildForm {
  const { max } = kLimit(methods, grouping)
  const capped = (rows: LayerRow[] | null) => rows?.map(row => (row.k > max ? { ...row, k: max } : row)) ?? null
  return {
    ...form, grouping, k: Math.min(form.k, max),
    kBy: form.kBy === K_LEVELS && !groupingMethod(methods, grouping).tree ? K_ONE : form.kBy,
    parts: Object.fromEntries(Object.entries(form.parts).map(([id, part]) => [id, { ...part, rows: capped(part.rows) }])),
  }
}

// The lens-wide values reach the table's rows that still hold the form's settings
export function setBasic(form: BuildForm, change: ReductionSettings): BuildForm {
  const settings = { ...settingsIn(form), ...change }
  return withPart(form, { settings, rows: rowsIn(form)?.map(row => (row.source === 'form' ? { ...row, settings } : row)) ?? null })
}

// A row's own settings make it the table's; its k is not a setting of the reduction and leaves the source alone
export function editRow(form: BuildForm, layerIndex: number, change: { settings?: ReductionSettings; k?: number }): BuildForm {
  return withPart(form, {
    rows: rowsIn(form)?.map((row, i) => (i !== layerIndex ? row : {
      settings: { ...row.settings, ...change.settings }, k: change.k ?? row.k, source: change.settings ? 'table' : row.source,
    })) ?? null,
  })
}

// The table switched on (every layer starting from the lens-wide values) or off (k from the table goes with it)
export function setTable(form: BuildForm, layers: number[], on: boolean): BuildForm {
  if (on) return withPart(form, { rows: layers.map(() => formRow(form)) })
  return { ...withPart(form, { rows: null }), kBy: form.kBy === K_TABLE ? K_ONE : form.kBy }
}

// How each layer's k is chosen; choosing the table's k switches the table on
export function chooseKBy(form: BuildForm, layers: number[], by: string): BuildForm {
  const tabled = by === K_TABLE && !rowsIn(form) ? setTable(form, layers, true) : form
  return { ...tabled, kBy: by }
}

// What a preview tried on one layer: an approach, its settings there and a k
export interface Tried { reduction: string; grouping: string; graphNeighbors: number; settings: ReductionSettings; k: number }

// Whether a preview tried the approach the form builds (else using it switches the form's)
export const sameApproach = (form: BuildForm, tried: Pick<Tried, 'reduction' | 'grouping'>): boolean =>
  tried.reduction === form.reduction && tried.grouping === form.grouping

// A preview's settings and k fill its layer's row, marked as from a preview (held out or not); a k
// that differs from the layer's takes each layer's k from the table. A preview of another approach
// than the form's brings its reduction and grouping into view first.
export function fillFromPreview(form: BuildForm, methods: LensMethods, layers: number[], layerIndex: number, tried: Tried,
                                heldOut: boolean): BuildForm {
  const source: SettingsSource = heldOut ? 'preview held out' : 'preview'
  const on = { ...setGrouping(setReduction(form, tried.reduction), methods, tried.grouping), graphNeighbors: tried.graphNeighbors }
  const before = rowsIn(on)?.[layerIndex]?.k ?? on.k
  const rows = (rowsIn(on) ?? layers.map(() => formRow(on)))
    .map((row, i) => (i === layerIndex ? { settings: { ...tried.settings }, k: tried.k, source } : row))
  return { ...withPart(on, { rows }), kBy: tried.k !== before ? K_TABLE : on.kBy }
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
// with k, the reduction's settings as it shortens them, and a grouping other than the usual one
export function suggestedName(form: BuildForm, options: LensOptions, methods: LensMethods, takenNames: string[],
                              start?: LensFormStart | null): string {
  if (start) {
    for (let i = 1; ; i++) if (!takenNames.includes(`${start.from}-r${i}`)) return `${start.from}-r${i}`.slice(0, 64)
  }
  const target = Object.keys(options.target_words)[0] ?? 'lens'
  const k = form.kBy !== K_ONE && form.kBy !== K_TABLE ? `k-${form.kBy}` : `k${form.k}`
  const grouping = form.grouping === methods.defaults.grouping ? '' : `-${form.grouping}`
  return slug(`${target}-${k}-${reductionForm(form.reduction).namePart(settingsIn(form))}${grouping}`)
}

export interface FormProblems {
  name: string // '' when the name is fine
  tooMany: boolean // more items than a lens holds, and nothing narrows them
  badRow: number // the first table row out of range, or -1
}

// Whether a row can be built: every setting one its reduction takes, and a k its grouping answers
export function rowFits(form: BuildForm, methods: LensMethods, row: LayerRow): boolean {
  const method = reductionMethod(methods, form.reduction)
  const { min, max } = kLimit(methods, form.grouping)
  return reductionForm(form.reduction).fields.every(field => fieldAccepts(method, field, row.settings[field.key]))
    && Number.isInteger(row.k) && row.k >= min && row.k <= max
}

export function formProblems(form: BuildForm, options: LensOptions, methods: LensMethods, takenNames: string[], name: string): FormProblems {
  return {
    name: !NAME.test(name) ? 'lower-case letters, digits, - and _ only' : takenNames.includes(name) ? 'a lens of this name exists' : '',
    tooMany: form.maxItems === null && !form.steps.length && !form.labels.length && options.default_items > options.max_items,
    badRow: rowsIn(form)?.findIndex(row => !rowFits(form, methods, row)) ?? -1,
  }
}

export const canBuild = (problems: FormProblems) => !problems.name && !problems.tooMany && problems.badRow < 0

// What a row may hold, in words, for the line that says a row is out of range
export function rowRanges(form: BuildForm, methods: LensMethods): string {
  const method = reductionMethod(methods, form.reduction)
  const fields = reductionForm(form.reduction).fields.flatMap(field => {
    const range = method.settings[field.key]
    return field.kind === 'number' && range && 'min' in range ? [`${field.column} ${range.min}–${range.max}`] : []
  })
  const k = kLimit(methods, form.grouping)
  return [...fields, `k ${k.min}–${k.max}`].join(', ')
}

export function filtersOf(form: BuildForm): LensFiltersBody {
  return {
    labels: form.labels.length ? form.labels : null, steps: form.steps.length ? form.steps : null,
    last_occurrence_only: form.lastOnly, max_items: form.maxItems,
  }
}

// How a request names the grouping: its name, and its graph's neighbours when it has a graph (sent
// for another grouping they are refused)
export function groupingBody(methods: LensMethods, grouping: string, graphNeighbors: number): { grouping: string; grouping_neighbors?: number } {
  return { grouping, ...(hasGraph(methods, grouping) ? { grouping_neighbors: graphNeighbors } : {}) }
}

// What a build sends: its reduction with that reduction's own settings and no other's, its grouping,
// the table's rows with where each came from, and exactly one way of choosing k
export function buildBody(form: BuildForm, methods: LensMethods, session: string, name: string): LensBuildBody {
  const named = form.kBy !== K_ONE && form.kBy !== K_TABLE
  const rows = rowsIn(form)
  return {
    session_id: session, name, reduction: form.reduction, ...settingsIn(form),
    ...groupingBody(methods, form.grouping, form.graphNeighbors),
    ...(rows ? { per_layer: rows.map(row => row.settings), sources: rows.map(row => row.source) } : {}),
    ...(named ? { k_auto: form.kBy } : form.kBy === K_TABLE && rows ? { k_per_layer: rows.map(row => row.k) } : { k: form.k }),
    holdout: form.holdout, source: form.source, token_position: form.position, seed: form.seed, created_by: 'app',
    filters: filtersOf(form),
  }
}

// What a one-layer preview starts from at a layer, on the form's approach or on another reduction:
// that reduction's row there, or its lens-wide values, and the k
export function previewStart(form: BuildForm, layerIndex: number, reduction: string = form.reduction): Tried {
  const part = form.parts[reduction]
  const row = part.rows?.[layerIndex]
  return { reduction, grouping: form.grouping, graphNeighbors: form.graphNeighbors,
    settings: { ...(row?.settings ?? part.settings) }, k: row?.k ?? form.k }
}

// What every preview of this form shares: the capture, the site, the filters, the seed and the held-out design
export function previewBase(form: BuildForm, session: string): Omit<PreviewBody, 'layer' | 'settings' | 'grouping' | 'grouping_neighbors' | 'k' | 'held_out' | 'created_by'> {
  return { session_id: session, seed: form.seed, source: form.source, token_position: form.position, filters: filtersOf(form),
    holdout: form.holdout }
}

// What the table's k column shows for a row: its own k from the table, else the method's name or the one k
export const shownK = (form: BuildForm, row: LayerRow): string | number =>
  (form.kBy === K_TABLE ? row.k : form.kBy === K_ONE ? form.k : form.kBy)
