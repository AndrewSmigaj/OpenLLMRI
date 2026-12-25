// A view narrowed to chosen values of the designed axes (APP-38): the lens stays the one fitted on
// all its items, and the room holds only the items that have the chosen values. The choice lives in
// the address (`keep`). The backend counts the charts, the fingerprint and the members for the kept
// items (the choice goes with each request); what the app filters item by item is here: the 3-D
// view's points, a reading's rows, the outlines. The rule for which items are kept is therefore kept
// in two places, here and in the backend (`narrowed` in services/lenses/view.py), and both are
// tested on one list of cases (docs/testing/cases/keep-rule.json). Pure functions: the hooks only
// hand the results on.
import type { AxisCounts, LensMarks, LensReading, LensTrajectory } from '../types/lens'

// The values kept on each axis; an axis that is not named keeps every value
export type Keep = Record<string, string[]>

// An item with its designed values: a lens's own, or one read through the lens
export interface Valued {
  probe_id: string
  label?: string | null
  categories?: Record<string, unknown> | null
}

const BETWEEN_AXES = ';'
const AFTER_AXIS = ':'
const BETWEEN_VALUES = '|'

// The address's `keep`: "axis:value|value;axis:value". Every name is percent-encoded on its own, so
// one holding a separator still reads back as it was
export function parseKeep(raw: string): Keep {
  const keep: Keep = {}
  for (const part of raw.split(BETWEEN_AXES)) {
    const at = part.indexOf(AFTER_AXIS)
    if (at <= 0) continue
    const values = part.slice(at + 1).split(BETWEEN_VALUES).filter(Boolean).map(safeDecode)
    if (values.length) keep[safeDecode(part.slice(0, at))] = [...new Set(values)]
  }
  return keep
}

function safeDecode(text: string): string {
  try { return decodeURIComponent(text) } catch { return text } // an address typed by hand may hold a stray %
}

export function formatKeep(keep: Keep): string {
  return Object.entries(keep).filter(([, values]) => values.length)
    .map(([axis, values]) => `${encodeURIComponent(axis)}${AFTER_AXIS}${values.map(encodeURIComponent).join(BETWEEN_VALUES)}`)
    .join(BETWEEN_AXES)
}

// The choice as the lens can honour it: its own axes and values only, in the lens's order
export function validKeep(keep: Keep, axisValues: Record<string, string[]>): Keep {
  const valid: Keep = {}
  for (const [axis, values] of Object.entries(axisValues)) {
    const chosen = values.filter(value => keep[axis]?.includes(value))
    if (chosen.length) valid[axis] = chosen
  }
  return valid
}

// One value chosen or let go; an axis with nothing chosen keeps every value again
export function toggleKept(keep: Keep, axis: string, value: string): Keep {
  const now = keep[axis] ?? []
  const next = now.includes(value) ? now.filter(v => v !== value) : [...now, value]
  const rest = withoutAxis(keep, axis)
  return next.length ? { ...rest, [axis]: next } : rest
}

// An axis let go: every value of it is kept again
export const withoutAxis = (keep: Keep, axis: string): Keep =>
  Object.fromEntries(Object.entries(keep).filter(([name]) => name !== axis))

export const isNarrowed = (keep: Keep) => Object.keys(keep).length > 0

// The choice in words: "label: bird, fish · diet: carnivore"
export const describeKeep = (keep: Keep) =>
  Object.entries(keep).map(([axis, values]) => `${axis}: ${values.join(', ')}`).join(' · ')

// An item's value on a designed axis, written as the backend writes it (every set's values are text
// or whole numbers)
export function valueOn(item: Valued, axis: string): string | undefined {
  const raw = axis === 'label' ? item.label : item.categories?.[axis]
  return raw === null || raw === undefined ? undefined : String(raw)
}

// Whether an item is kept: on every axis with a choice, its value is one of those chosen
export function keeps(keep: Keep): (item: Valued) => boolean {
  const wanted = Object.entries(keep).map(([axis, values]) => [axis, new Set(values)] as const)
  return item => wanted.every(([axis, values]) => {
    const value = valueOn(item, axis)
    return value !== undefined && values.has(value)
  })
}

export const keptIds = (items: Valued[], keep: Keep): Set<string> =>
  new Set(items.filter(keeps(keep)).map(item => item.probe_id))

// How many items have each value of each axis (the numbers on the control's buttons)
export function valueCounts(items: Valued[], axes: string[]): AxisCounts {
  const counts: AxisCounts = Object.fromEntries(axes.map(axis => [axis, {}]))
  for (const item of items) {
    for (const axis of axes) {
      const value = valueOn(item, axis)
      if (value !== undefined) counts[axis][value] = (counts[axis][value] ?? 0) + 1
    }
  }
  return counts
}

// The 3-D view's points for the kept items, and for the kept items of a reading shown in it
export function narrowTrajectory(data: LensTrajectory, kept: (item: Valued) => boolean): LensTrajectory {
  const pick = <T extends Valued>(items: T[], points: [number, number, number][][]) => {
    const at = items.flatMap((item, i) => (kept(item) ? [i] : []))
    return { items: at.map(i => items[i]), points: at.map(i => points[i]) }
  }
  return { ...data, ...pick(data.items, data.points), ...(data.read ? { read: { ...data.read, ...pick(data.read.items, data.read.points) } } : {}) }
}

// A reading with its kept items alone (each item's row in every per-item table)
export function narrowReading(reading: LensReading, kept: (item: Valued) => boolean): LensReading {
  const at = reading.items.flatMap((item, i) => (kept(item) ? [i] : []))
  const rows = <T>(table: T[]) => at.map(i => table[i])
  return { ...reading, items: rows(reading.items), in_lens: rows(reading.in_lens), nodes: rows(reading.nodes),
    shares: rows(reading.shares), pct: rows(reading.pct), experts: rows(reading.experts) }
}

// The outlines counted again: for each cluster node, how many kept items raw space groups differently
export function narrowMarks(marks: LensMarks, kept: ReadonlySet<string>,
                            assignments: Record<string, Record<string, number>>): Record<string, number> {
  const outlined: Record<string, number> = {}
  for (const [layer, found] of Object.entries(marks.layers)) {
    for (const id of found.marked) {
      const node = kept.has(id) ? assignments[id]?.[layer] : undefined
      if (node === undefined) continue
      const key = `L${layer}C${node}`
      outlined[key] = (outlined[key] ?? 0) + 1
    }
  }
  return outlined
}
