// What a lens of designed values' records say, in the shape its results draw (LENS-62, LENS-63):
// from its validation, the held-out scores on its own axis at every layer, each value's own share
// answered right, and the table of answers at one layer; from a reading, where each class of a
// capture sits on one value's direction. Pure, so it is unit-tested against a real lens's records.
import { valueColor } from '../color/scheme'
import type { DesignedValuesReadings, DesignedValuesValidation } from '../types/lens'
import { classBands, type ClassBand } from './massMeanBands'

export interface ValuesScores {
  axis: string
  values: string[]
  layers: number[]
  chance: number // the accuracy of answering one value for every item of a balanced set
  kappa: (number | null)[] // one per layer
  accuracy: (number | null)[]
  worstFold: (number | null)[]
  right: Record<string, (number | null)[]> // each value's items answered as that value, as a share, per layer
}

// A layer's one entry: the lens has one k, the number of its values
const entryAt = (validation: DesignedValuesValidation, layer: number) => Object.values(validation.layers[String(layer)] ?? {})[0]

export function valuesScores(validation: DesignedValuesValidation): ValuesScores {
  const { axis, values } = validation.fitted_on
  const layers = Object.keys(validation.layers).map(Number).sort((a, b) => a - b)
  const held = layers.map(layer => entryAt(validation, layer)?.heldout[axis] ?? null)
  const right = Object.fromEntries(values.map((value, v) => [value, layers.map(layer => {
    const row = entryAt(validation, layer)?.confusion[v]
    const items = row?.reduce((sum, n) => sum + n, 0) ?? 0
    return row && items ? row[v] / items : null
  })]))
  return { axis, values, layers, chance: 1 / values.length, kappa: held.map(h => h?.kappa ?? null),
    accuracy: held.map(h => h?.accuracy ?? null), worstFold: held.map(h => h?.worst_fold ?? null), right }
}

// The layer with the best held-out kappa: where the table of answers opens
export function bestLayer(scores: ValuesScores): number | null {
  let at = -1
  scores.kappa.forEach((kappa, i) => { if (kappa !== null && (at < 0 || kappa > (scores.kappa[at] as number))) at = i })
  return at < 0 ? null : scores.layers[at]
}

export interface AnswerTable {
  values: string[]
  counts: number[][] // counts[i][j]: items of the i-th value answered as the j-th
  shares: number[][] // each row as shares of the value's items
  items: number[] // each value's items
}

// The table of answers at one layer, or null when the validation has none there
export function answersAt(validation: DesignedValuesValidation, layer: number): AnswerTable | null {
  const counts = entryAt(validation, layer)?.confusion
  if (!counts) return null
  const items = counts.map(row => row.reduce((sum, n) => sum + n, 0))
  return { values: validation.fitted_on.values, counts, items, shares: counts.map((row, i) => row.map(n => (items[i] ? n / items[i] : 0))) }
}

// The class an item belongs to on the lens's axis: its label, or its value of that categories field
const NO_VALUE = '(no value)'
export const classOf = (item: DesignedValuesReadings['items'][number], axis: string): string =>
  (axis === 'label' ? item.label : item.categories?.[axis]) || NO_VALUE

// Where each class of a read capture sits on the direction of the `value`-th value, layer by layer:
// the median and the middle half of its items' positions. Classes are the values of the lens's axis
// that the capture's items have: the lens's own values first, in the lens's order, then any other
// (a value the lens was not fitted on, or another capture's), in the order they first appear.
export function valueBands(found: DesignedValuesReadings, value: number): ClassBand[] {
  const bands = classBands({
    layers: found.layers,
    items: found.items.map(item => ({ ...item, label: classOf(item, found.fitted_on.axis) })),
    readings: found.positions.map(item => item.map(layer => layer[value])),
  })
  const place = (name: string) => { const at = found.values.indexOf(name); return at < 0 ? found.values.length : at }
  return bands.map((band, i) => ({ band, i })).sort((a, b) => place(a.band.name) - place(b.band.name) || a.i - b.i).map(({ band }) => band)
}

// Each class's colour in a reading: one of the lens's own values keeps the colour it has in the
// lens's other charts (its place among the lens's values), and any other class takes the next ones
export function classColours(values: string[], classes: string[]): Record<string, string> {
  const every = [...values, ...classes.filter(name => !values.includes(name))]
  return Object.fromEntries(classes.map(name => [name, valueColor(name, values.includes(name) ? values : every, 'red-blue')]))
}

// How many of the read items are the lens's own, read by the fits that did not see them
export const heldOutItems = (found: DesignedValuesReadings): number => found.items.filter(item => item.held_out).length
