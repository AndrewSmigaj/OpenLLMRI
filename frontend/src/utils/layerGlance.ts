// The layers at a glance (ROOM-34, ROOM-38): a lens with nodes as one small flat plot per layer, from
// what the 3-D view fetches. The 3-D frame turns each layer to line up with the one before, so its
// first two directions can hold little of a layer's spread; each plot here is its layer on its own
// two main directions (the best flat plane of the three it is given), turned or mirrored to sit like
// the plot before it. A flat plot has no perspective to mislead, and the row shows which layers
// separate anything. On a validated lens a line under each plot gives the layer's held-out score, and
// a click on a point leads to the observatory at its node. Pure, so its rules are unit-tested: the
// plane, the turn, the grid of cells, the colours, the scores, where a click leads, the chart and
// what an export holds.
import type * as echarts from 'echarts'
import { MUTED, NEUTRAL, pointColor, type ColourSpec } from '../color/scheme'
import type { TrajectoryItem, Validation } from '../types/lens'
import { valueOn } from './narrowing'
import type { Point3 } from './trajectory3d'

export type Point2 = [number, number]

export interface FlatLayer {
  layer: number
  points: Point2[] // one per item, in the items' order
  share: number // the share of the layer's spread the plot keeps (its two directions, of the whole embedding)
}

// The eigenvalues (largest first) and unit eigenvectors of a symmetric 3 x 3 matrix, by Jacobi rotations
export function eigenSymmetric3(matrix: number[][]): { values: number[]; vectors: Point3[] } {
  const a = matrix.map(row => [...row])
  const v = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  for (let sweep = 0; sweep < 32; sweep++) {
    const off = Math.abs(a[0][1]) + Math.abs(a[0][2]) + Math.abs(a[1][2])
    const size = Math.abs(a[0][0]) + Math.abs(a[1][1]) + Math.abs(a[2][2])
    if (off <= 1e-15 * size || off === 0) break
    for (const [p, q] of [[0, 1], [0, 2], [1, 2]]) {
      if (a[p][q] === 0) continue
      const theta = (a[q][q] - a[p][p]) / (2 * a[p][q])
      const t = (theta < 0 ? -1 : 1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1))
      const c = 1 / Math.sqrt(t * t + 1)
      const s = t * c
      for (const m of [a, v]) { // the columns p and q, of the matrix and of the vectors
        for (let k = 0; k < 3; k++) {
          const kp = m[k][p]
          const kq = m[k][q]
          m[k][p] = c * kp - s * kq
          m[k][q] = s * kp + c * kq
        }
      }
      for (let k = 0; k < 3; k++) { // the rows p and q of the matrix
        const pk = a[p][k]
        const qk = a[q][k]
        a[p][k] = c * pk - s * qk
        a[q][k] = s * pk + c * qk
      }
    }
  }
  const order = [0, 1, 2].sort((i, j) => a[j][j] - a[i][i])
  return { values: order.map(i => a[i][i]), vectors: order.map(i => [v[0][i], v[1][i], v[2][i]] as Point3) }
}

// Flat points turned or mirrored, never stretched, to lie as near as they can to `target` (the same
// items in the same order): the best of every rotation and every reflection about the centre
export function turnOnto(moving: Point2[], target: Point2[]): Point2[] {
  let xx = 0
  let xy = 0
  let yx = 0
  let yy = 0
  for (let i = 0; i < moving.length; i++) {
    xx += moving[i][0] * target[i][0]
    xy += moving[i][0] * target[i][1]
    yx += moving[i][1] * target[i][0]
    yy += moving[i][1] * target[i][1]
  }
  const turned = Math.hypot(xx + yy, xy - yx) // how well the best rotation matches
  const mirrored = Math.hypot(xx - yy, xy + yx) // and the best reflection
  if (turned === 0 && mirrored === 0) return moving
  if (turned >= mirrored) {
    const cos = (xx + yy) / turned
    const sin = (xy - yx) / turned
    return moving.map(([x, y]) => [x * cos - y * sin, x * sin + y * cos])
  }
  const cos = (xx - yy) / mirrored
  const sin = (xy + yx) / mirrored
  return moving.map(([x, y]) => [x * cos + y * sin, x * sin - y * cos])
}

// The first plot's directions point toward their longer tails, so it is drawn the same way every time
function towardTails(points: Point2[]): Point2[] {
  const sign = [0, 1].map(d => (points.reduce((sum, p) => sum + p[d] ** 3, 0) < 0 ? -1 : 1))
  return points.map(([x, y]) => [x * sign[0], y * sign[1]])
}

// Every layer of the 3-D view's points ([item][layer]) on its own two main directions, each turned to
// sit like the layer before. `share3` is the share of the embedding's spread the three given
// directions hold at each layer, so a plot's share is of the whole embedding.
export function flattenLayers(points: Point3[][], layers: number[], share3: number[]): FlatLayer[] {
  const count = points.length
  let previous: Point2[] | null = null
  return layers.map((layer, li) => {
    const mean = [0, 0, 0]
    for (const item of points) for (let d = 0; d < 3; d++) mean[d] += item[li][d] / count
    const centred = points.map(item => [item[li][0] - mean[0], item[li][1] - mean[1], item[li][2] - mean[2]])
    const spread = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]
    for (const c of centred) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) spread[i][j] += c[i] * c[j]
    const { values, vectors } = eigenSymmetric3(spread)
    const [first, second, third] = values.map(value => Math.max(0, value))
    const total = first + second + third
    const plane = centred.map(c => [0, 1].map(d => c[0] * vectors[d][0] + c[1] * vectors[d][1] + c[2] * vectors[d][2]) as Point2)
    const flat: Point2[] = previous ? turnOnto(plane, previous) : towardTails(plane)
    previous = flat
    return { layer, points: flat, share: (share3[li] ?? 1) * (total > 0 ? (first + second) / total : 1) }
  })
}

// --- the grid of cells ---

export const CELL_MIN = 110 // pixels: the narrowest a plot is drawn
export const CELL_MAX = 190 // and the widest, so a lens with few layers is not drawn huge
export const CELL_GAP = 8
export const CELL_HEAD = 16 // the line above a plot: its layer and k, and the share it keeps
export const CELL_FOOT = 14 // the line under a plot, on a validated lens: its held-out score

export interface GlanceGrid { columns: number; rows: number; cell: number; foot: number; height: number }

// The cells for `count` plots in a box `width` wide: as few rows as the narrowest plot allows, the
// plots shared evenly between them (24 layers make three rows of eight, not two of ten and one of
// four). `foot` is the room kept under each plot for a line of its own (none by default).
export function glanceGrid(width: number, count: number, foot = 0): GlanceGrid {
  if (count <= 0 || width < CELL_MIN) return { columns: 0, rows: 0, cell: 0, foot, height: 0 }
  const most = Math.floor((width + CELL_GAP) / (CELL_MIN + CELL_GAP))
  const rows = Math.ceil(count / most)
  const columns = Math.ceil(count / rows)
  const cell = Math.min(CELL_MAX, Math.floor((width - CELL_GAP * (columns - 1)) / columns))
  return { columns, rows, cell, foot, height: rows * (cell + CELL_HEAD + foot) + (rows - 1) * CELL_GAP }
}

// Where the i-th plot's square sits in the chart, under its own line
export const cellAt = (grid: GlanceGrid, i: number) => ({
  left: (i % grid.columns) * (grid.cell + CELL_GAP),
  top: Math.floor(i / grid.columns) * (grid.cell + CELL_HEAD + grid.foot + CELL_GAP) + CELL_HEAD,
})

// --- colours ---

// A point takes its node's colour, as the charts draw the node, or its own on the colour axis: the
// 3-D view's two choices. A node's colour is the mix of its members on the axis, so it means the same
// in every plot; a colour per node number would not, as numbers are each layer's own.
export type GlanceColour = 'node' | 'item'
export type Assignments = Record<string, Record<string, number>> // each item's node per layer

export const nodeAt = (assignments: Assignments | undefined, item: TrajectoryItem, layer: number): number | undefined =>
  assignments?.[item.probe_id]?.[String(layer)]

// Every point's colour, [layer][item]
export function glanceColours(items: TrajectoryItem[], layers: number[], colour: GlanceColour, spec: ColourSpec,
                              nodeColours: Record<string, string>, assignments: Assignments | undefined): string[][] {
  if (colour === 'item') {
    const axes = [spec.axis, spec.lightness?.axis, spec.fade?.axis].filter((axis): axis is string => !!axis)
    const own = items.map(item => {
      const values = Object.fromEntries(axes.map(axis => [axis, valueOn(item, axis)]))
      return values[spec.axis] === undefined ? NEUTRAL : pointColor(values, spec)
    })
    return layers.map(() => own)
  }
  return layers.map(layer => items.map(item => {
    const node = nodeAt(assignments, item, layer)
    return node === undefined ? NEUTRAL : nodeColours[`L${layer}C${node}`] ?? NEUTRAL
  }))
}

// --- the held-out scores, and where a click leads ---

// What the line under each plot says, on a validated lens: how well the layer's nodes, at the
// version's k, match an axis on held-out items (kappa, the first line of the validation's own chart)
export interface GlanceScores {
  axis: string // the axis scored
  kappa: (number | undefined)[] // by layer index; undefined where the validation has no score at that k
}

// The scores for the plots: on the colour axis when the validation scored it, so a plot's colours and
// its number are about the same thing; otherwise on the first axis the validation scored (the label)
export function glanceScores(validation: Validation, layers: number[], ks: (number | undefined)[], colourAxis: string): GlanceScores | null {
  const scored = Object.keys(validation.axes)
  const axis = scored.includes(colourAxis) ? colourAxis : scored[0]
  if (axis === undefined) return null
  return { axis, kappa: layers.map((layer, li) => validation.layers[String(layer)]?.[String(ks[li])]?.heldout[axis]?.kappa) }
}

// A score to two places, with a true minus sign and no "-0.00"
export function scoreText(score: number): string {
  const text = Math.abs(score).toFixed(2)
  return score < 0 && Number(text) > 0 ? `−${text}` : text
}

// Where a click on a point leads in the observatory: its node chosen, and the layer before its own
// first in view, so the node's arrivals show beside where its items go
export interface GlancePick { layer: number; sel: string }

export const glancePick = (layers: number[], li: number, node: number | undefined): GlancePick =>
  ({ layer: Math.max(0, li - 1), sel: node === undefined ? '' : `L${layers[li]}C${node}` })

// --- the chart ---

export interface GlanceInput {
  flat: FlatLayer[]
  grid: GlanceGrid
  colours: string[][] // [layer][item]
  ks?: (number | undefined)[] // the version's k at each layer, by layer index
  scores?: (number | undefined)[] // each layer's held-out score, for the line under its plot
  clickable?: boolean // a click on a point does something, so the pointer says so
  describe: (li: number, item: number) => string // a point's hover, as HTML
}

const FRAME = '#e5e7eb'
const INK = '#374151'
const FAINT = '#9ca3af'
const QUIET = '#6b7280'
const MARGIN = 1.08 // a plot's points stop short of its frame
// A plot's line is placed by its top edge wherever it is (left to itself, ECharts reads a line's
// `top` as how its text is aligned too), and set down within its room so that it sits just above its
// plot: ECharts draws the letters a little above the `top` it is given, which would cut the first row's
const HEAD = { padding: 0, textVerticalAlign: 'top' as const }
const HEAD_DROP = 5
const FOOT_DROP = 3 // a plot's score sits this far under its frame

// A plot's point: where it is, then its item's index, which the colour and the hover read
type GlancePoint = [number, number, number]

// A layer's window: square in the data as the cell is square on the screen, so one unit is as long
// across as it is down and the cloud keeps its shape
function windowOf(points: Point2[]): { x: [number, number]; y: [number, number] } {
  if (!points.length) return { x: [-1, 1], y: [-1, 1] }
  const range = (d: 0 | 1) => points.reduce<[number, number]>(([low, high], p) => [Math.min(low, p[d]), Math.max(high, p[d])], [Infinity, -Infinity])
  const [x, y] = [range(0), range(1)]
  const half = (Math.max(x[1] - x[0], y[1] - y[0]) / 2) * MARGIN || 1
  const centre = [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2]
  return { x: [centre[0] - half, centre[0] + half], y: [centre[1] - half, centre[1] + half] }
}

// One chart of every layer's plot: a square per layer, its layer and k above it on the left, the
// share of the layer's spread it keeps on the right, and its held-out score under it when it has one.
// The directions have no meaning of their own, so the plots have a frame and no axes. Muted and
// uncoloured points are drawn first, under the rest.
export function glanceOption({ flat, grid, colours, ks, scores, clickable, describe }: GlanceInput): echarts.EChartsOption {
  const size = Math.max(2.5, Math.min(4.5, grid.cell / 40))
  const under = (li: number, item: number) => (colours[li]?.[item] === MUTED || colours[li]?.[item] === NEUTRAL ? 0 : 1)
  const places = flat.map((_, li) => cellAt(grid, li))
  const windows = flat.map(layer => windowOf(layer.points))
  const hidden = { type: 'value' as const, show: false }
  return {
    animation: false,
    tooltip: {
      trigger: 'item', confine: true, padding: [5, 8], textStyle: { fontSize: 12 },
      formatter: (params: unknown) => {
        const { seriesIndex, value } = params as { seriesIndex?: number; value?: GlancePoint }
        return seriesIndex === undefined || !value ? '' : describe(seriesIndex, value[2])
      },
    },
    title: flat.flatMap((layer, li) => {
      const k = ks?.[li]
      const score = scores?.[li]
      const top = places[li].top - CELL_HEAD + HEAD_DROP
      return [
        { ...HEAD, text: `L${layer.layer}${k === undefined ? '' : ` · k ${k}`}`, left: places[li].left, top,
          textStyle: { fontSize: 11, fontWeight: 600 as const, color: INK } },
        { ...HEAD, text: `${Math.round(layer.share * 100)}%`, left: places[li].left + grid.cell, top, textAlign: 'right' as const,
          textStyle: { fontSize: 10, fontWeight: 400 as const, color: FAINT } },
        ...(score === undefined ? [] : [
          { ...HEAD, text: `held out κ ${scoreText(score)}`, left: places[li].left, top: places[li].top + grid.cell + FOOT_DROP,
            textStyle: { fontSize: 10, fontWeight: 400 as const, color: QUIET } }]),
      ]
    }),
    grid: flat.map((_, li) => ({ ...places[li], width: grid.cell, height: grid.cell, show: true, borderColor: FRAME,
      backgroundColor: '#ffffff' })),
    xAxis: flat.map((_, li) => ({ ...hidden, gridIndex: li, min: windows[li].x[0], max: windows[li].x[1] })),
    yAxis: flat.map((_, li) => ({ ...hidden, gridIndex: li, min: windows[li].y[0], max: windows[li].y[1] })),
    series: flat.map((layer, li) => ({
      type: 'scatter' as const, name: `L${layer.layer}`, xAxisIndex: li, yAxisIndex: li, symbolSize: size, cursor: clickable ? 'pointer' : 'default',
      itemStyle: { opacity: 0.85, color: (params: unknown) => colours[li]?.[(params as { value: GlancePoint }).value[2]] ?? NEUTRAL },
      emphasis: { scale: 1.8, itemStyle: { opacity: 1, borderColor: '#111827', borderWidth: 1 } },
      data: layer.points.map((point, item): GlancePoint => [point[0], point[1], item])
        .sort((a, b) => under(li, a[2]) - under(li, b[2])),
    })),
  } as echarts.EChartsOption
}

// What the plots are, in one line: read with them, and written into an export
export function glanceNote(flat: FlatLayer[]): string {
  if (!flat.length) return ''
  const shares = flat.map(layer => Math.round(layer.share * 100))
  return `Each layer on its own two main directions, turned to sit like the layer before; the corner number is the share of the `
    + `layer's spread the plot keeps (${Math.min(...shares)}–${Math.max(...shares)}%). Near points are neighbours in the lens's space; `
    + 'gaps between clusters, and one plot beside another, are not measures.'
}

// What the line under each plot is, in one line: which axis, which k, and where the number comes from.
// A tuned lens's own validation reuses items that chose its settings, and the line says so.
export function glanceScoreNote(scores: GlanceScores, colourAxis: string, tuned: boolean): string {
  return `Under each plot: how well the layer's nodes match ${scores.axis} on held-out items (κ at this version's k, from the lens's validation).`
    + (scores.axis === colourAxis ? '' : ` The validation did not score ${colourAxis}.`)
    + (tuned ? " This lens was tuned, so its own validation reuses items that chose its settings; its tuning's test scores are the honest ones." : '')
}

// A point's hover: the item, its layer and node, and its designed values
export function glanceHover(item: TrajectoryItem, layer: number, node: number | undefined, escape: (text: string) => string): string {
  const values = Object.entries(item.categories ?? {}).map(([axis, value]) => `${escape(axis)}: ${escape(String(value))}`)
  return `<strong>${escape(item.label ?? '')}</strong> · ${escape(item.probe_id)}<br/>L${layer}${node === undefined ? '' : ` · node C${node}`}`
    + (values.length ? `<br/>${values.join(' · ')}` : '')
}

// What an export holds: a row per item and layer, and a line per layer (with its held-out score on
// a validated lens)
export function glanceExport(flat: FlatLayer[], items: TrajectoryItem[], assignments: Assignments | undefined, ks: (number | undefined)[],
                             scores?: GlanceScores | null) {
  const round = (x: number) => Number(x.toFixed(4))
  return {
    layers: flat.map((layer, li) => ({ layer: layer.layer, k: ks[li] ?? null, share: round(layer.share),
      ...(scores ? { heldout_kappa: scores.kappa[li] ?? null } : {}) })),
    rows: flat.flatMap(layer => items.map((item, i) => ({
      layer: layer.layer, item: item.probe_id, label: item.label, node: nodeAt(assignments, item, layer.layer) ?? null,
      x: round(layer.points[i][0]), y: round(layer.points[i][1]), ...item.categories,
    }))),
  }
}
