// The kinds of lens with nodes, as the app describes them (LENS-58): each reduction's own settings
// (the fields a form draws, in order, and how the settings are put in words), each grouping's name,
// and a lens's own kind read from its listing. The build form, its table, the one-layer preview and
// the tune form draw from these descriptions, and the charts' labels take their names from them, so
// none of those names a reduction itself. Ranges, defaults and what a search tries come from the
// backend's list of methods (GET /lenses/methods), not from here.
import type { GroupingMethod, LensMethods, LensSettings, LensSummary, ReductionMethod, ReductionSettings, SettingValue } from '../types/lens'

interface FieldBase {
  key: string // the setting's name in a request and in a record
  label: string // on a slider or a switch
  column: string // at the head of the settings table
  title: string // what it does, on hover
  tries: string // what a search's list of it holds, on hover
  listLabel?: string // the list's label in a search's grid, when it is not the label
}
// A number set by a slider whose number can be typed; `stops` are where the slider rests (every
// step when none), and `offered` the values a search's grid shows to switch on
export interface NumberField extends FieldBase { kind: 'number'; step: number; precision?: number; stops?: readonly number[]; offered: readonly number[] }
// One of the choices the backend lists for it
export interface ChoiceField extends FieldBase { kind: 'choice' }
export type SettingField = NumberField | ChoiceField

export interface ReductionForm {
  id: string
  name: string // as labels say it
  fields: SettingField[]
  full: (settings: ReductionSettings) => string // a preview's line
  brief: (settings: ReductionSettings) => string // a table's cell
  span: (layers: ReductionSettings[]) => string // one or several layers' settings, as the summary line says them
  usual: (settings: ReductionSettings) => boolean // whether the summary line's own "6D, n=15" already says them
  width: (settings: ReductionSettings) => number // how many dimensions the layer's space has
  namePart: (settings: ReductionSettings) => string // in a suggested lens name
  nearness: string // what the 3-D view of its space can and cannot be read for
}

const run = (from: number, to: number, by = 1) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by)
const range = (values: SettingValue[]) => {
  const numbers = values.map(Number)
  const low = Math.min(...numbers)
  const high = Math.max(...numbers)
  return low === high ? `${low}` : `${low}–${high}`
}
const shown = (value: SettingValue | undefined) => value ?? '?'

// UMAP's usual minimum distance and metric: a line of words leaves them out
const USUAL = { min_dist: 0.1, metric: 'euclidean' }

const UMAP: ReductionForm = {
  id: 'umap',
  name: 'UMAP',
  fields: [
    { key: 'n_neighbors', kind: 'number', label: 'Neighbours', column: 'neighbours', step: 1,
      title: "UMAP's neighbourhood size: small sees local detail, large sees broad structure",
      tries: "UMAP's neighbourhood sizes to try",
      stops: [...run(2, 30), ...run(35, 100, 5), ...run(110, 200, 10)], offered: [5, 15, 30, 50, 100] },
    { key: 'dimensions', kind: 'number', label: 'Dimensions', column: 'dimensions', step: 1,
      title: 'The dimensions UMAP reduces each layer to; the clusters are found there',
      tries: 'The dimensions UMAP reduces each layer to',
      stops: [...run(2, 16), 20, 24, 32, 40, 50], offered: [3, 6, 12, 24] },
    { key: 'min_dist', kind: 'number', label: 'Min. distance', column: 'min dist', step: 0.05, precision: 2,
      title: 'How tightly UMAP may pack points: 0 packs clusters tight, larger values spread them',
      tries: 'How tightly UMAP may pack points (0 to 0.99)', offered: [0, 0.1, 0.3] },
    { key: 'metric', kind: 'choice', label: 'Metric', column: 'metric', listLabel: 'Metrics',
      title: 'How UMAP measures distance between states before it finds neighbours',
      tries: 'Distance metrics to try' },
  ],
  full: s => `${shown(s.n_neighbors)} neighbours, ${shown(s.dimensions)}-D, min distance ${shown(s.min_dist)}, ${shown(s.metric)}`,
  brief: s => `n ${shown(s.n_neighbors)}, ${shown(s.dimensions)}-D${s.min_dist !== USUAL.min_dist ? `, min ${shown(s.min_dist)}` : ''}`
    + `${s.metric !== undefined && s.metric !== USUAL.metric ? `, ${s.metric}` : ''}`,
  span: layers => {
    const dists = layers.map(l => l.min_dist ?? USUAL.min_dist)
    const metrics = [...new Set(layers.map(l => l.metric ?? USUAL.metric))]
    const sizes = (key: string) => (layers.every(l => l[key] !== undefined) ? range(layers.map(l => l[key])) : '?')
    return `${sizes('dimensions')}D, n=${sizes('n_neighbors')}`
      + `${dists.some(d => d !== USUAL.min_dist) ? `, min dist ${range(dists)}` : ''}`
      + `${metrics.some(m => m !== USUAL.metric) ? `, ${metrics.join('/')}` : ''}`
  },
  usual: s => (s.min_dist ?? USUAL.min_dist) === USUAL.min_dist && (s.metric ?? USUAL.metric) === USUAL.metric,
  width: s => Number(s.dimensions ?? 0),
  namePart: s => `n${shown(s.n_neighbors)}${s.metric === USUAL.metric ? '' : `-${String(s.metric).slice(0, 3)}`}`
    + `${s.min_dist === USUAL.min_dist ? '' : `-md${shown(s.min_dist)}`}`,
  nearness: "Near points are neighbours in the lens's space. Gaps between clusters, and between layers, are not measures.",
}

const PCA: ReductionForm = {
  id: 'pca',
  name: 'PCA',
  fields: [
    { key: 'components', kind: 'number', label: 'Components', column: 'components', step: 1,
      title: 'The principal components PCA keeps at each layer, each neuron standardized; the clusters are found there',
      tries: 'The numbers of components to try',
      stops: [...run(2, 10), 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150, 200], offered: [5, 10, 20, 50, 100, 200] },
  ],
  full: s => `${shown(s.components)} components`,
  brief: s => `${shown(s.components)} components`,
  span: layers => `${layers.every(l => l.components !== undefined) ? range(layers.map(l => l.components)) : '?'} components`,
  usual: () => false,
  width: s => Number(s.components ?? 0),
  namePart: s => `pca${shown(s.components)}`,
  nearness: "Distances inside a layer are the lens's own, seen along its three main directions. Gaps between layers are not measures.",
}

const FORMS: Record<string, ReductionForm> = { umap: UMAP, pca: PCA }

// A reduction the app has no description of still gets its name on a label, and no settings in words
const undescribed = (id: string): ReductionForm => ({
  id, name: id.toUpperCase(), fields: [], full: () => '', brief: () => '', span: () => '', usual: () => false, width: () => 0,
  namePart: () => id, nearness: "Points are placed in the lens's own space. Gaps between layers are not measures.",
})

export const reductionForm = (id: string): ReductionForm => FORMS[id] ?? undescribed(id)

// One reduction's own settings as some record holds them (a lens's lens-wide settings, a layer's, a
// preview's, a search's candidate): its fields that are there, and nothing else the record holds
export function ownSettings(form: ReductionForm, record: object): ReductionSettings {
  const held = record as Record<string, unknown>
  return Object.fromEntries(form.fields.flatMap(field => {
    const value = held[field.key]
    return typeof value === 'number' || typeof value === 'string' ? [[field.key, value]] : []
  }))
}

// The reduction a lens's settings name; those written before reductions were named are UMAP's
export const reductionOf = (settings: Pick<LensSettings, 'reduction'>): string => settings.reduction ?? 'umap'
export const groupingOf = (settings: Pick<LensSettings, 'grouping'>): string => settings.grouping ?? 'ward'

const GROUPING_NAMES: Record<string, string> = { ward: 'Ward', spectral: 'Spectral', kmeans: 'K-means' }
export const groupingName = (id: string): string => GROUPING_NAMES[id] ?? id

// A lens's kind in two words, as lists and legends say it: "PCA, K-means"
export const kindWords = (settings: Pick<LensSettings, 'reduction' | 'grouping'>): string =>
  `${reductionForm(reductionOf(settings)).name}, ${groupingName(groupingOf(settings))}`

// The methods that fit a lens of designed values, as lists and legends say them
const VALUE_METHODS: Record<string, string> = { mass_mean: 'mass-mean', logistic: 'logistic regression' }
export const valueMethodName = (id: string): string => VALUE_METHODS[id] ?? id.replace(/_/g, ' ')

// A lens's kind asked of the lens itself (LENS-61), wherever a lens is put in words: a lens of
// designed values by the method that fitted it (it has no reduction and no grouping), any other lens
// with nodes by its reduction and grouping
export const lensKind = (lens: Pick<LensSummary, 'answers' | 'settings'>): string =>
  (lens.answers.values ? valueMethodName(lens.answers.values.method) : kindWords(lens.settings))

// What the 3-D view of a lens's own space can and cannot be read for. A lens of designed values has
// a direction for each value: up to three are drawn as they are, more along their three main
// directions (backend/src/services/lenses/frame.py)
const GAPS = 'Gaps between layers are not measures.'
export const VALUES_NEARNESS = `Each point is an item's positions on the values' directions, seen along their three main directions. ${GAPS}`
export const FEW_VALUES_NEARNESS = `Each point is an item's positions on the values' directions. ${GAPS}`
export const lensNearness = (lens: Pick<LensSummary, 'answers' | 'settings'>): string => {
  const fitted = lens.answers.values
  if (!fitted) return reductionForm(reductionOf(lens.settings)).nearness
  return fitted.values.length > 3 ? VALUES_NEARNESS : FEW_VALUES_NEARNESS
}

// What the backend's list says of one reduction, and of one grouping
export function reductionMethod(methods: LensMethods, id: string): ReductionMethod {
  const found = methods.reductions.find(r => r.id === id)
  if (!found) throw new Error(`the backend lists no reduction called "${id}"`)
  return found
}
export function groupingMethod(methods: LensMethods, id: string): GroupingMethod {
  const found = methods.groupings.find(g => g.id === id)
  if (!found) throw new Error(`the backend lists no grouping called "${id}"`)
  return found
}

// A number field's two ends, from the backend's list
export function fieldRange(method: ReductionMethod, field: NumberField): { min: number; max: number } {
  const found = method.settings[field.key]
  if (!found || !('min' in found)) throw new Error(`the backend gives no range for ${method.id}'s ${field.key}`)
  return { min: found.min, max: found.max }
}

// A choice field's choices, from the backend's list
export function fieldChoices(method: ReductionMethod, field: ChoiceField): string[] {
  const found = method.settings[field.key]
  if (!found || !('choices' in found)) throw new Error(`the backend gives no choices for ${method.id}'s ${field.key}`)
  return found.choices
}

// Whether a value may be one of a field's: in range and whole where the field steps by whole numbers, or one of its choices
export function fieldAccepts(method: ReductionMethod, field: SettingField, value: SettingValue | undefined): boolean {
  if (field.kind === 'choice') return typeof value === 'string' && fieldChoices(method, field).includes(value)
  const { min, max } = fieldRange(method, field)
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
    && (!Number.isInteger(field.step) || Number.isInteger(value))
}
