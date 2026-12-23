// A view narrowed to chosen values of the designed axes (APP-38): the lens stays the one fitted on
// all its items, and the room holds only the items that have the chosen values. The choice lives in
// the address (`keep`). The flows are counted again for the kept items from each item's own path, in
// the shape the backend sends them, so everything that reads a lens reads a narrowed one the same
// way. Pure functions: the hooks only hand the results on.
import type { AxisCounts, FlowLink, LensFlows, LensMarks, LensReading, LensTrajectory } from '../types/lens'
import { linkKey } from './lighting'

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

interface Tally { count: number; counts: AxisCounts }

// On an output axis, the kept items' counts are known only where every item of the node or the band
// has one and the same value (as on the axes the output column is grouped by); the app does not hold
// each item's own output values, so any other axis is left out
function narrowOutputCounts(whole: AxisCounts | undefined, wholeCount: number, count: number): AxisCounts | undefined {
  if (!whole) return undefined
  const known = Object.entries(whole).flatMap(([axis, tally]) => {
    const values = Object.entries(tally)
    return values.length === 1 && values[0][1] === wholeCount ? [[axis, { [values[0][0]]: count }] as const] : []
  })
  return Object.fromEntries(known)
}

// The flows of the kept items alone: every bar and band counted again from those items' paths, with
// its make-up on every designed axis. Bars and bands no kept item takes are left out; ids, order and
// the axes' values stay the whole lens's, so a value keeps its colour. An expert's mean gate weight is
// left out (the app does not hold each item's weights), and so the weighted view of all four ranks
// cannot be narrowed here. `outputOf` is each item's output node (the cluster flows carry it).
export function narrowFlows(flows: LensFlows, kept: ReadonlySet<string>, valued: ReadonlyMap<string, Valued>, keep: Keep,
                            outputOf: Record<string, string> | undefined = flows.output_of): LensFlows {
  const prefix = flows.kind === 'cluster' ? 'C' : 'E'
  const axes = Object.keys(flows.axes)
  const tallies = new Map<string, Tally>()
  const add = (id: string, item: Valued | undefined) => {
    let tally = tallies.get(id)
    if (!tally) {
      tally = { count: 0, counts: Object.fromEntries(axes.map(axis => [axis, {}])) }
      tallies.set(id, tally)
    }
    tally.count += 1
    if (!item) return
    for (const axis of axes) {
      const value = valueOn(item, axis)
      if (value !== undefined) tally.counts[axis][value] = (tally.counts[axis][value] ?? 0) + 1
    }
  }

  const assignments: Record<string, Record<string, number>> = {}
  const keptOutputs: Record<string, string> = {}
  for (const [id, path] of Object.entries(flows.assignments ?? {})) {
    if (!kept.has(id)) continue
    assignments[id] = path
    const item = valued.get(id)
    const nodes = flows.layers.map(layer => (path[String(layer)] === undefined ? null : `L${layer}${prefix}${path[String(layer)]}`))
    const output = flows.output ? outputOf?.[id] : undefined
    if (output !== undefined) {
      nodes.push(`Generated:${output}`)
      keptOutputs[id] = output
    }
    nodes.forEach((node, i) => {
      if (!node) return
      add(node, item)
      const next = nodes[i + 1]
      if (next) add(linkKey(node, next), item)
    })
  }

  const narrowLink = (link: FlowLink): FlowLink[] => {
    const tally = tallies.get(linkKey(link.source, link.target))
    if (!tally) return []
    const outputCounts = narrowOutputCounts(link.output_counts, link.count, tally.count)
    return [{ source: link.source, target: link.target, count: tally.count, counts: tally.counts,
      ...(outputCounts ? { output_counts: outputCounts } : {}) }]
  }
  const total = Object.keys(flows.assignments ?? {}).length
  return {
    ...flows,
    nodes: flows.nodes.flatMap(node => {
      const tally = tallies.get(node.id)
      return tally ? [{ id: node.id, layer: node.layer, index: node.index, count: tally.count, counts: tally.counts }] : []
    }),
    links: flows.links.flatMap(narrowLink),
    output: flows.output && {
      axes: flows.output.axes,
      nodes: flows.output.nodes.flatMap(node => {
        const tally = tallies.get(node.id)
        if (!tally) return []
        const outputCounts = narrowOutputCounts(node.output_counts, node.count, tally.count)
        return [{ ...node, count: tally.count, counts: tally.counts, output_counts: outputCounts }]
      }),
      links: flows.output.links.flatMap(narrowLink),
    },
    assignments,
    ...(flows.output_of ? { output_of: keptOutputs } : {}),
    recipe: { ...flows.recipe, narrowed: { keep, items: Object.keys(assignments).length, of: total } },
  }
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
