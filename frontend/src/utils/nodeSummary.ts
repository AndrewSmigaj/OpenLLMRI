// A node or a route in a few lines, for every hover in the observatory (ROOM-30, ROOM-34): a bar and
// a band of the two charts, and a 3-D mark. First its written name where it has one (its report's
// headline), then what it is and its size, then what it holds on the colour axis and on the other
// axes, and for a node the tokens it favours more than its layer's average item (when its details
// are worked out). A legacy schema's longer description goes under the size, cut to a few lines.
// Pure, so it is unit-tested.

interface Held {
  axis: string // the colour axis, listed first
  counts: Record<string, Record<string, number>> // per axis, its items by value
  description?: string // its report's headline, or a legacy schema's written description
}

export interface NodeFacts extends Held {
  id: string // "L3C2", "L3E17"
  count: number // its items
  total: number // the lens's items, or the items shown when the view is narrowed
  of?: string // what the total is, in words; "the lens" unless given
  tokens?: string[] // what it favours more than the layer's average item
}

export interface RouteFacts extends Held {
  source: string // "L3C2"
  target: string // "L4C0"
  count: number // the items that take it
  sourceCount: number // its two ends' items
  targetCount: number
}

const AXES = 3 // axes listed
const VALUES = 3 // values listed per axis
const TOKENS = 6
const NAME = 80 // characters: a description this short is a name, and goes first
const DESCRIPTION = 240 // characters

const percent = (part: number, whole: number) => `${Math.round(100 * part / Math.max(1, whole))}%`
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

// An axis's line: its largest values with their shares of the node, "label: vehicle 84%, scuba 6%"
function axisLine(axis: string, values: Record<string, number>): string | null {
  const entries = Object.entries(values).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  if (!entries.length) return null
  const whole = entries.reduce((sum, [, n]) => sum + n, 0)
  const shown = entries.slice(0, VALUES).map(([value, n]) => `${value} ${percent(n, whole)}`)
  return `${axis}: ${shown.join(', ')}${entries.length > VALUES ? `, +${entries.length - VALUES} more` : ''}`
}

// The lines every summary shares: the name first when it is one, the identity, a longer description,
// then what the thing holds
function summary(identity: string, held: Held): string[] {
  const axes = [held.axis, ...Object.keys(held.counts).filter(axis => axis !== held.axis).sort()]
  const lines = axes.flatMap(axis => axisLine(axis, held.counts[axis] ?? {}) ?? []).slice(0, AXES)
  const description = held.description?.replace(/\s+/g, ' ').trim()
  const named = !!description && description.length <= NAME
  return [
    ...(named ? [description] : []),
    identity,
    ...(description && !named ? [`${description.slice(0, DESCRIPTION).trimEnd()}${description.length > DESCRIPTION ? '…' : ''}`] : []),
    ...lines,
  ]
}

export function nodeSummary(node: NodeFacts): string[] {
  const tokens = [...new Set((node.tokens ?? []).map(token => token.trim()).filter(Boolean))].slice(0, TOKENS) // " Army" and "Army" once
  return [
    ...summary(`${node.id} · ${items(node.count)} (${percent(node.count, node.total)} of ${node.of ?? 'the lens'})`, node),
    ...(tokens.length ? [`tokens it favours: ${tokens.join(', ')}`] : []),
  ]
}

export function routeSummary(route: RouteFacts): string[] {
  return summary(`${route.source} → ${route.target} · ${items(route.count)} (${percent(route.count, route.sourceCount)} of `
    + `${route.source}, ${percent(route.count, route.targetCount)} of ${route.target})`, route)
}
