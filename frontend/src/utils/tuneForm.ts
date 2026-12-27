// The tune form's rules (ROOM-38), with no drawing in them: what a search starts from, its grid as
// values switched on and off, how many settings that makes, how long the search is likely to take,
// the problems that stop it, and what is sent. Written from Build's form
// (components/lenses/LensTune.tsx), which they must match. Pure, so each rule is unit-tested.
import type { LensMethods, LensSummary, Metric, SearchGrid, TuneBody } from '../types/lens'
import { NAME } from './lensForm'

export interface TuneForm {
  axis: string // the designed axis the search matches its nodes to
  name: string // the tuned lens's name
  neighbours: number[]
  dimensions: number[]
  minDist: number[]
  metrics: Metric[]
  kMin: number
  kMax: number
  share: number // the share held out for the honest test score
  folds: number // selection folds over the rest
  family: string // the categories field naming each item's family; '' holds out no families
  seed: number | null // null: the lens's own seed
  draws: number // test portions to draw
}

// What each list of the grid may hold, and the values the form offers to switch on beside the
// backend's defaults (any other value in range can be added)
export const GRID_LIMITS = {
  neighbours: { min: 2, max: 200, whole: true, offered: [5, 15, 30, 50, 100] },
  dimensions: { min: 2, max: 50, whole: true, offered: [3, 6, 12, 24] },
  minDist: { min: 0, max: 0.99, whole: false, offered: [0, 0.1, 0.3] },
} as const
export type GridList = keyof typeof GRID_LIMITS

export const TUNE_LIMITS = {
  k: { min: 2, max: 10 }, share: { min: 0.1, max: 0.5, step: 0.05 }, folds: { min: 2, max: 10 }, draws: { min: 1, max: 10 },
} as const

const FALLBACK_GRID = { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1] }
const ascending = (values: readonly number[]) => [...new Set(values)].sort((a, b) => a - b)

// The form as it opens: the backend's grid and ranges, with the lens's own metric, test share and
// family field
export function startTune(lens: LensSummary, methods: LensMethods): TuneForm {
  const defaults = methods.tuning
  return {
    axis: 'label',
    name: `${lens.name}-tuned`.slice(0, 64),
    neighbours: ascending(defaults?.grid.n_neighbors ?? FALLBACK_GRID.n_neighbors),
    dimensions: ascending(defaults?.grid.dimensions ?? FALLBACK_GRID.dimensions),
    minDist: ascending(defaults?.grid.min_dist ?? FALLBACK_GRID.min_dist),
    metrics: [lens.settings.metric ?? 'euclidean'],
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

// Whether a value may join one of the grid's lists
export function gridAccepts(list: GridList, value: number): boolean {
  const limit = GRID_LIMITS[list]
  return Number.isFinite(value) && value >= limit.min && value <= limit.max && (!limit.whole || Number.isInteger(value))
}

// The values a list shows to switch on and off: the offered ones, the backend's defaults and any
// added by hand, smallest first
export function gridChoices(list: GridList, form: TuneForm, methods: LensMethods): number[] {
  const grid = methods.tuning?.grid
  const defaults = list === 'neighbours' ? grid?.n_neighbors : list === 'dimensions' ? grid?.dimensions : grid?.min_dist
  return ascending([...GRID_LIMITS[list].offered, ...(defaults ?? []), ...form[list]])
}

// The values switched on in one of the grid's lists, kept smallest first and once each
export const setGrid = (form: TuneForm, list: GridList, values: number[]): TuneForm => ({ ...form, [list]: ascending(values) })

// The metrics switched on, kept in the order the backend lists them
export const setMetrics = (form: TuneForm, metrics: Metric[], methods: LensMethods): TuneForm =>
  ({ ...form, metrics: methods.metrics.filter(m => metrics.includes(m)) })

// The value a typed text adds to one of the grid's lists, or null when the list can't hold it
export function gridValue(list: GridList, text: string): number | null {
  const value = Number(text)
  return text.trim() !== '' && gridAccepts(list, value) ? value : null
}

export const tuneGrid = (form: TuneForm): SearchGrid =>
  ({ n_neighbors: form.neighbours, dimensions: form.dimensions, min_dist: form.minDist, metric: form.metrics })

// How many settings the grid holds: every combination of its four lists
export const settingsCount = (form: TuneForm): number =>
  form.neighbours.length * form.dimensions.length * form.minDist.length * form.metrics.length

// The search alone, in minutes (at least one): every draw fits every setting at every layer on every
// fold's training items, shared among the job workers. Building and validating the tuned lens add to it.
export function tuneMinutes(form: TuneForm, lens: LensSummary, methods: LensMethods): number {
  const defaults = methods.tuning
  const layers = lens.k_per_layer?.length ?? 24
  const [perItem, perFit] = defaults?.seconds_per_fit ?? [0.005, 0.25]
  const train = (lens.n_items ?? 0) * (1 - form.share) * (1 - 1 / form.folds)
  const seconds = form.draws * settingsCount(form) * layers * form.folds * (perItem * train + perFit)
  return Math.max(1, Math.round(seconds / (defaults?.workers ?? 6) / 60))
}

// The line under the form: what the search will fit, and about how long it takes
export function tuneEstimate(form: TuneForm, lens: LensSummary, methods: LensMethods): string {
  const layers = lens.k_per_layer?.length ?? 24
  return `${settingsCount(form)} settings × ${layers} layers × ${form.folds} folds × ${form.draws} test draws: `
    + `about ${tuneMinutes(form, lens, methods)} min to search, then the tuned lens is built and validated`
}

// What stops a search, or ''
export function tuneProblem(form: TuneForm, methods: LensMethods, takenNames: string[]): string {
  const most = methods.tuning?.max_settings ?? 60
  const settings = settingsCount(form)
  if (!NAME.test(form.name)) return 'the name takes lower-case letters, digits, - and _ only'
  if (takenNames.includes(form.name)) return 'a lens of this name exists'
  if (form.metrics.some(m => !methods.metrics.includes(m))) return `metrics are ${methods.metrics.join(', ')}`
  if (settings === 0) return 'the grid is empty'
  if (settings > most) return `the grid has ${settings} settings; at most ${most}`
  if (form.kMin > form.kMax) return 'the smallest k is above the largest'
  if (form.draws < 1 || form.draws > 10) return 'draw between 1 and 10 test portions'
  return ''
}

export function tuneBody(form: TuneForm): TuneBody {
  return {
    name: form.name, target_axis: form.axis, grid: tuneGrid(form), k_min: form.kMin, k_max: form.kMax,
    test_share: form.share, n_folds: form.folds, family_field: form.family, seed: form.seed, draws: form.draws,
    created_by: 'app',
  }
}
