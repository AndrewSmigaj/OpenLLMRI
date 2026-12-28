// The tune form's rules (ROOM-38, LENS-58), with no drawing in them: what a search of a lens starts
// from, its grid as values switched on and off, how many settings that makes, how long the search is
// likely to take, the problems that stop it, and what is sent. The grid is the lens's own
// reduction's: its settings as utils/lensKinds.ts describes them, with the ranges, the starting
// lists and the cost of a fit from the backend's list of methods. The search keeps the lens's
// grouping. Pure, so each rule is unit-tested.
import type { LensMethods, LensSummary, ReductionMethod, SettingValue, TuneBody } from '../types/lens'
import { NAME } from './lensForm'
import {
  fieldAccepts, fieldChoices, groupingName, groupingOf, ownSettings, reductionForm, reductionMethod, reductionOf, type NumberField,
  type SettingField,
} from './lensKinds'

export interface TuneForm {
  axis: string // the designed axis the search matches its nodes to
  name: string // the tuned lens's name
  grid: Record<string, SettingValue[]> // each of the reduction's settings: the values to try
  kMin: number
  kMax: number
  share: number // the share held out for the honest test score
  folds: number // selection folds over the rest
  family: string // the categories field naming each item's family; '' holds out no families
  seed: number | null // null: the lens's own seed
  draws: number // test portions to draw
}

export const TUNE_LIMITS = {
  k: { min: 2, max: 10 }, share: { min: 0.1, max: 0.5, step: 0.05 }, folds: { min: 2, max: 10 }, draws: { min: 1, max: 10 },
} as const

const ascending = (values: readonly number[]) => [...new Set(values)].sort((a, b) => a - b)

// The settings a search of this lens tries, and what the backend's list says of its reduction
export const tuneFields = (lens: LensSummary): SettingField[] => reductionForm(reductionOf(lens.settings)).fields
export const tuneMethod = (lens: LensSummary, methods: LensMethods): ReductionMethod => reductionMethod(methods, reductionOf(lens.settings))

// A list as the form keeps it: numbers smallest first and once each, choices in the backend's order
function listed(method: ReductionMethod, field: SettingField, values: readonly SettingValue[]): SettingValue[] {
  if (field.kind === 'choice') return fieldChoices(method, field).filter(choice => values.includes(choice))
  return ascending(values.filter((v): v is number => typeof v === 'number'))
}

// The form as it opens: the backend's starting lists for the lens's reduction (a setting it leaves
// open takes the lens's own value), its ranges, and the lens's own test share and family field
export function startTune(lens: LensSummary, methods: LensMethods): TuneForm {
  const defaults = methods.tuning
  const method = tuneMethod(lens, methods)
  const own = { ...method.defaults, ...ownSettings(reductionForm(method.id), lens.settings) }
  return {
    axis: 'label',
    name: `${lens.name}-tuned`.slice(0, 64),
    grid: Object.fromEntries(tuneFields(lens).map(field => [field.key, listed(method, field, method.search[field.key] ?? [own[field.key]])])),
    kMin: defaults?.k_min ?? 2,
    kMax: defaults?.k_max ?? 10,
    share: lens.holdout?.test_share ?? defaults?.test_share ?? 0.2,
    folds: defaults?.n_folds ?? 5,
    family: lens.holdout?.family_field ?? '',
    seed: null,
    draws: defaults?.draws ?? 5,
  }
}

// The axes a search can tune for: those with two values or more (the label, while the lens's axes load)
export function tunableAxes(axes: Record<string, string[]>): string[] {
  const found = Object.entries(axes).filter(([, values]) => values.length >= 2).map(([id]) => id)
  return found.length ? found : ['label']
}

// The values a list shows to switch on and off. A number: the offered ones, the backend's starting
// ones and any added by hand, smallest first. A choice: every one the backend lists.
export function gridChoices(field: SettingField, form: TuneForm, method: ReductionMethod): SettingValue[] {
  if (field.kind === 'choice') return fieldChoices(method, field)
  return listed(method, field, [...field.offered, ...(method.search[field.key] ?? []), ...(form.grid[field.key] ?? [])])
}

// The values switched on in one of the grid's lists
export const setGrid = (form: TuneForm, method: ReductionMethod, field: SettingField, values: SettingValue[]): TuneForm =>
  ({ ...form, grid: { ...form.grid, [field.key]: listed(method, field, values) } })

// The value a typed text adds to a list of numbers, or null when the list can't hold it
export function gridValue(method: ReductionMethod, field: NumberField, text: string): number | null {
  const value = Number(text)
  return text.trim() !== '' && fieldAccepts(method, field, value) ? value : null
}

// How many settings the grid holds: every combination of its lists
export const settingsCount = (form: TuneForm): number => Object.values(form.grid).reduce((count, list) => count * list.length, 1)

// The search alone, in minutes (at least one): every draw fits every setting at every layer on every
// fold's training items, shared among the job workers. Building and validating the tuned lens add to it.
export function tuneMinutes(form: TuneForm, lens: LensSummary, methods: LensMethods): number {
  const layers = lens.k_per_layer?.length ?? 24
  const [perItem, perFit] = tuneMethod(lens, methods).seconds_per_fit
  const train = (lens.n_items ?? 0) * (1 - form.share) * (1 - 1 / form.folds)
  const seconds = form.draws * settingsCount(form) * layers * form.folds * (perItem * train + perFit)
  return Math.max(1, Math.round(seconds / (methods.tuning?.workers ?? 6) / 60))
}

// The line under the form: what the search will fit, and about how long it takes
export function tuneEstimate(form: TuneForm, lens: LensSummary, methods: LensMethods): string {
  const layers = lens.k_per_layer?.length ?? 24
  return `${settingsCount(form)} settings × ${layers} layers × ${form.folds} folds × ${form.draws} test draws: `
    + `about ${tuneMinutes(form, lens, methods)} min to search, then the tuned lens is built and validated`
}

// What is searched and what is kept, in one line
export function tuneScope(lens: LensSummary): string {
  const reduction = reductionForm(reductionOf(lens.settings))
  const settings = reduction.fields.map(field => field.label.toLowerCase()).join(', ')
  return `Searches ${reduction.name}'s ${settings} and k at every layer; the lens keeps its grouping (${groupingName(groupingOf(lens.settings))}).`
}

// What stops a search, or ''
export function tuneProblem(form: TuneForm, lens: LensSummary, methods: LensMethods, takenNames: string[]): string {
  const most = methods.tuning?.max_settings ?? 60
  const method = tuneMethod(lens, methods)
  const settings = settingsCount(form)
  if (!NAME.test(form.name)) return 'the name takes lower-case letters, digits, - and _ only'
  if (takenNames.includes(form.name)) return 'a lens of this name exists'
  const stray = tuneFields(lens).find(field => (form.grid[field.key] ?? []).some(value => !fieldAccepts(method, field, value)))
  if (stray) {
    const range = method.settings[stray.key]
    return `${(stray.listLabel ?? stray.label).toLowerCase()} are ${'choices' in range ? range.choices.join(', ') : `${range.min} to ${range.max}`}`
  }
  if (settings === 0) return 'the grid is empty'
  if (settings > most) return `the grid has ${settings} settings; at most ${most}`
  if (form.kMin > form.kMax) return 'the smallest k is above the largest'
  if (form.draws < 1 || form.draws > 10) return 'draw between 1 and 10 test portions'
  return ''
}

export function tuneBody(form: TuneForm): TuneBody {
  return {
    name: form.name, target_axis: form.axis, grid: form.grid, k_min: form.kMin, k_max: form.kMax,
    test_share: form.share, n_folds: form.folds, family_field: form.family, seed: form.seed, draws: form.draws,
    created_by: 'app',
  }
}
