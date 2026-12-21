// A node in a few lines, for the 3-D view's hover (ROOM-30): its name and size, its description
// where one is written (its report's headline, or a legacy schema's description), what it holds on
// the colour axis and on the other axes, and the tokens it favours more than its layer's average
// item (when its details are worked out). Pure, so it is unit-tested.

export interface NodeFacts {
  id: string // "L3C2"
  count: number // its items
  total: number // the lens's items
  axis: string // the colour axis, listed first
  counts: Record<string, Record<string, number>> // per axis, its items by value
  tokens?: string[] // what it favours more than the layer's average item
  description?: string // its report's headline, or a legacy schema's written description
}

const AXES = 3 // axes listed
const VALUES = 3 // values listed per axis
const TOKENS = 6
const DESCRIPTION = 240 // characters

const percent = (part: number, whole: number) => `${Math.round(100 * part / Math.max(1, whole))}%`

// An axis's line: its largest values with their shares of the node, "label: vehicle 84%, scuba 6%"
function axisLine(axis: string, values: Record<string, number>): string | null {
  const entries = Object.entries(values).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  if (!entries.length) return null
  const whole = entries.reduce((sum, [, n]) => sum + n, 0)
  const shown = entries.slice(0, VALUES).map(([value, n]) => `${value} ${percent(n, whole)}`)
  return `${axis}: ${shown.join(', ')}${entries.length > VALUES ? `, +${entries.length - VALUES} more` : ''}`
}

export function nodeSummary(node: NodeFacts): string[] {
  const axes = [node.axis, ...Object.keys(node.counts).filter(axis => axis !== node.axis).sort()]
  const lines = axes.flatMap(axis => axisLine(axis, node.counts[axis] ?? {}) ?? []).slice(0, AXES)
  const tokens = [...new Set((node.tokens ?? []).map(token => token.trim()).filter(Boolean))].slice(0, TOKENS) // " Army" and "Army" once
  const description = node.description?.replace(/\s+/g, ' ').trim()
  return [
    `${node.id} · ${node.count} item${node.count === 1 ? '' : 's'} (${percent(node.count, node.total)} of the lens)`,
    ...(description ? [description.length > DESCRIPTION ? `${description.slice(0, DESCRIPTION).trimEnd()}…` : description] : []),
    ...lines,
    ...(tokens.length ? [`tokens it favours: ${tokens.join(', ')}`] : []),
  ]
}
