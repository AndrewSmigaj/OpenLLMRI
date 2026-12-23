// Brought by attention (LENS-56), counted for one expert node from the lens's record
// (backend/src/services/lenses/brought.py). At each layer the router reads the token after that
// layer's attention; the record holds, for every item and layer, the four experts the item has
// (captured) and the four it would have with its own attention replaced by its mean over the lens's
// items. At rank r an item of an expert is brought there when the expert is its rank-r expert and
// would not be without its own attention; it may still keep the expert among its four, at another
// rank (a change of order, not of company). With all four ranks in view an item counts when the
// expert is among its four and would not be. Where the routing worked out from the stored states
// differs from the captured routing, the item is set apart there and not called brought. The mean
// is the whole lens's, so a narrowed view counts fewer items against the same baseline.
import type { BroughtRecord } from '../types/brought'

export const RANKS_PER_ITEM = 4
export const ALL_FOUR = 0 // the rank that stands for all four (the expert chart's weighted view)

export interface BroughtIndex {
  record: BroughtRecord
  layerAt: Map<number, number> // a layer's place in the record
  workedOut: Map<string, number[]> // "item:layer place": the worked-out four, where they are not the captured four
}

export function indexBrought(record: BroughtRecord): BroughtIndex {
  const layerAt = new Map(record.layers.map((layer, place) => [layer, place]))
  const workedOut = new Map(record.apart.flatMap(entry => {
    const place = layerAt.get(entry.layer)
    return place === undefined ? [] : [[`${entry.item}:${place}`, entry.worked_out] as [string, number[]]]
  }))
  return { record, layerAt, workedOut }
}

export interface BroughtCount {
  items: number // the expert's items in view (at the rank; with it among their four at all ranks)
  brought: number // of them, those there because of their own attention
  stillAmongFour: number // of the brought, those that would keep the expert among their four (always none at all ranks)
  apart: number // the expert's items set apart: worked out, their routing there is not the captured one
  layerItems: number // the layer's items in view (at all ranks: its item-and-expert pairs)
  layerBrought: number // of them, those brought to their expert
  values: Record<string, number> // the brought items by their value on the colour axis
}

// One item's part at a layer: the captured four, the four without its own attention, and the
// worked-out four where they are not the captured ones
function fours(index: BroughtIndex, item: number, place: number) {
  const from = place * RANKS_PER_ITEM
  const { experts, without } = index.record
  return { captured: experts[item].slice(from, from + RANKS_PER_ITEM), without: without[item].slice(from, from + RANKS_PER_ITEM),
    workedOut: index.workedOut.get(`${item}:${place}`) }
}

// What one of the item's captured experts is at this layer: whether the item is set apart there, and
// whether its own attention brought it. `slot` is the rank's place among the four, or -1 for all four
function standing(four: ReturnType<typeof fours>, expert: number, slot: number): { apart: boolean; brought: boolean; still: boolean } {
  const { captured, without, workedOut } = four
  const among = without.includes(expert)
  if (slot < 0) {
    const apart = !!workedOut && !workedOut.includes(expert) // worked out, the expert is not among the four at all
    return { apart, brought: !apart && !among, still: false }
  }
  const apart = !!workedOut && workedOut[slot] !== captured[slot]
  const brought = !apart && without[slot] !== expert
  return { apart, brought, still: brought && among }
}

// The count for expert `expert` at `layer`, at `rank` (1 to 4, or 0 for all four). `shown` narrows it
// to the items in view; `valueOf` gives an item's value on the colour axis. Null when the record does
// not hold the layer.
export function countBrought(index: BroughtIndex, layer: number, expert: number, rank: number,
                             shown?: ReadonlySet<string> | null, valueOf?: (probeId: string) => string | undefined): BroughtCount | null {
  const place = index.layerAt.get(layer)
  if (place === undefined || rank < ALL_FOUR || rank > RANKS_PER_ITEM) return null
  const slot = rank === ALL_FOUR ? -1 : rank - 1
  const count: BroughtCount = { items: 0, brought: 0, stillAmongFour: 0, apart: 0, layerItems: 0, layerBrought: 0, values: {} }
  index.record.probe_ids.forEach((probeId, item) => {
    if (shown && !shown.has(probeId)) return
    const four = fours(index, item, place)
    // the layer's share: every expert the item has at the rank (one), or among its four (each of them)
    for (const own of slot < 0 ? four.captured : [four.captured[slot]]) {
      count.layerItems += 1
      if (standing(four, own, slot).brought) count.layerBrought += 1
    }
    if (slot < 0 ? !four.captured.includes(expert) : four.captured[slot] !== expert) return
    count.items += 1
    const here = standing(four, expert, slot)
    if (here.apart) count.apart += 1
    if (!here.brought) return
    count.brought += 1
    if (here.still) count.stillAmongFour += 1
    const value = valueOf?.(probeId)
    if (value !== undefined) count.values[value] = (count.values[value] ?? 0) + 1
  })
  return count
}

const percent = (part: number, whole: number) => (whole > 0 ? `${Math.round(100 * part / whole)}%` : '0%')

// The hover's line for an expert bar; nothing when the expert has no items in view
export function broughtLine(count: BroughtCount | null): string | undefined {
  if (!count || count.items === 0) return undefined
  return `brought here by their own attention: ${count.brought} of ${count.items} (${percent(count.brought, count.items)}; the layer: ${percent(count.layerBrought, count.layerItems)})`
}
