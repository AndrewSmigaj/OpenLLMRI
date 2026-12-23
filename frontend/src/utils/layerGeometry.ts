// Where the columns of the all-layer charts fall. Zoom z fits z layer-to-layer steps in view
// (z + 1 columns), as the old six-step windows did; both charts share these numbers, so their
// columns line up as they scroll together.
import { isOutputNode } from '../constants/outputNodes'
import type { RouteAnalysisResponse } from '../types/api'

export const LEFT = 8 // pixels before the first column
export const RIGHT = 110 // room for the last column's labels
export const NODE_WIDTH = 6
export const STRIPED_NODE_WIDTH = 14 // wide enough to read a node's bands

// The column labels: every layer, then the output column when the capture has generated outputs
export function columnsOf(routes: RouteAnalysisResponse | null): string[] {
  if (!routes) return []
  const layers = (routes.window_layers ?? []).map(l => `L${l}`)
  return routes.nodes.some(n => isOutputNode(n.name)) ? [...layers, 'Output'] : layers
}

// Steps in view: the zoom, or every step when there are fewer
export const stepsInView = (columns: number, zoom: number) => Math.max(1, Math.min(zoom, columns - 1))

// Pixels from one column to the next, so `steps` steps fill the visible width
export const spacingFor = (visibleWidth: number, steps: number, nodeWidth = NODE_WIDTH) =>
  Math.max(24, (visibleWidth - LEFT - RIGHT - nodeWidth) / steps)

export const chartWidth = (columns: number, spacing: number, nodeWidth = NODE_WIDTH) =>
  LEFT + RIGHT + nodeWidth + spacing * Math.max(0, columns - 1)

// The two charts' heights in a panel with `room` pixels for them. Both open, the cluster chart takes
// three parts in five: membership is the main instrument, and a lens can hold ten clusters a layer
// (ROOM-34). Neither is drawn under `least`; a panel too short for that scrolls.
export const CLUSTER_SHARE = 0.6
export function chartHeights(room: number, open: { clusters: boolean; experts: boolean },
                             least: number): { clusters: number; experts: number } {
  if (!(open.clusters && open.experts)) {
    const one = Math.max(least, Math.floor(room))
    return { clusters: one, experts: one }
  }
  if (room < 2 * least) return { clusters: least, experts: least }
  const clusters = Math.min(Math.max(least, Math.floor(room * CLUSTER_SHARE)), Math.floor(room) - least)
  return { clusters, experts: Math.floor(room) - clusters }
}

// The heights with the attention row under the two charts (APP-37). Folded, the row takes nothing
// and the two charts share the room as above. Open, it takes three parts in ten, never under `least`
// and never so much that an open chart falls under `least`; the two charts share the rest as above.
export const ATTENTION_SHARE = 0.3
export function rowHeights(room: number, open: { clusters: boolean; experts: boolean; attention: boolean },
                           least: number): { clusters: number; experts: number; attention: number } {
  if (!open.attention) return { ...chartHeights(room, open, least), attention: 0 }
  const others = Number(open.clusters) + Number(open.experts)
  if (others === 0) return { clusters: 0, experts: 0, attention: Math.max(least, Math.floor(room)) }
  const attention = room < (others + 1) * least ? least
    : Math.min(Math.max(least, Math.floor(room * ATTENTION_SHARE)), Math.floor(room) - others * least)
  return { ...chartHeights(room - attention, open, least), attention }
}

// The furthest first column, so the last steps still fill the view
export const lastFirst = (columns: number, steps: number) => Math.max(0, columns - 1 - steps)
