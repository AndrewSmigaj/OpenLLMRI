// The sizes of the observatory's chart panel (FlowsPanel), in pixels: its lines and gaps, the least a
// chart is drawn at, and from those the heights the room's stack gives the panel.
import { LINE } from '../rooms/panels'

export const CHART_HEADER = 24 // a chart's title line, and the attention row's
export const LAYER_HEADER = 20
export const GAP = 8 // between an open chart and the next
export const MIN_CHART = 120

// The panel with both charts folded; `row` says whether the attention row's line is under them
export const flowsFolded = (row: boolean) => LINE + (row ? 3 : 2) * CHART_HEADER + 2
// The panel's height at which both charts (and the attention row, while it is open) are in view
// whole, at their smallest, without scrolling; and what one chart folded takes off it
export const flowsLeast = (row: boolean, rowOpen: boolean) =>
  LINE + LAYER_HEADER + (row ? 3 : 2) * CHART_HEADER + GAP + 2 * MIN_CHART + 2 + (rowOpen ? GAP + MIN_CHART : 0)
export const FLOWS_ONE_CHART = GAP + MIN_CHART
