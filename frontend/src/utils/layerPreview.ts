// The one-layer preview's rules, with no drawing in them (DESIGN.md E3): what an item is coloured
// by, the 3-D chart of the layer's items, the line that says what was fitted, the scores under the
// chart and what an export holds. A preview fits one layer in seconds with the settings and k tried,
// so they can be judged before every layer is built. Its scores leave out the test portion a later
// tune would hold out, so that tune's test score stays honest. A preview tries one approach (a
// reduction and a grouping) on its layer, and another on the same layer when switched [LENS-60].
import type * as echarts from 'echarts'
import { paletteColor } from '../color/scheme'
import type { LayerPreview, LensMethods, PreviewBody } from '../types/lens'
import { groupingBody, kLimit, kStops, type Tried } from './lensForm'
import { groupingName, groupingOf, ownSettings, reductionForm, reductionOf } from './lensKinds'

// What every preview of one form shares: the capture, the site, the filters, the seed, the held-out families
export type PreviewBase = Omit<PreviewBody, 'layer' | 'settings' | 'grouping' | 'grouping_neighbors' | 'k' | 'held_out' | 'created_by'>

// What a preview sends: the layer, the reduction with its own settings there, the grouping, and k
export function previewBody(base: PreviewBase, methods: LensMethods, layer: number, tried: Tried, heldOut: boolean): PreviewBody {
  return { ...base, layer, settings: { reduction: tried.reduction, ...tried.settings },
    ...groupingBody(methods, tried.grouping, tried.graphNeighbors), k: tried.k, held_out: heldOut, created_by: 'app' }
}

// A preview groups into two nodes or more, up to what its grouping answers
export function previewK(methods: LensMethods, grouping: string): { min: number; max: number; stops: number[] } {
  return { min: 2, max: kLimit(methods, grouping).max, stops: kStops(methods, grouping).filter(k => k >= 2) }
}

// What a finished preview tried: its approach, settings and k as its result names them (the graph's
// neighbours as last set, when its grouping has no graph)
export function triedOf(result: LayerPreview, graphNeighbors: number): Tried {
  const reduction = reductionOf(result.settings)
  return { reduction, grouping: groupingOf(result), graphNeighbors: result.grouping_neighbors ?? graphNeighbors,
    settings: ownSettings(reductionForm(reduction), result.settings), k: result.k }
}

export const BY_NODE = 'node'
export const fixed = (x: number | undefined, digits = 2) => (x === undefined ? '–' : x.toFixed(digits))

// The value an item takes on what the chart is coloured by: its node, its label, or one of its categories
export function colourOf(result: LayerPreview, colourBy: string, item: number): string {
  if (colourBy === BY_NODE) return String(result.nodes[item])
  if (colourBy === 'label') return String(result.items[item].label)
  return result.items[item].categories[colourBy] ?? ''
}

// Those values in the order the legend lists them: nodes by number, an axis's values as the capture lists them
export const colourValues = (result: LayerPreview, colourBy: string): string[] =>
  (colourBy === BY_NODE ? [...new Set(result.nodes)].sort((a, b) => a - b).map(String) : result.axes[colourBy] ?? [])

// The layer's items in the three main directions of its reduced space, one series per value. Each
// point carries its item's index, which the tooltip reads.
export function previewOption(result: LayerPreview, colourBy: string): echarts.EChartsOption {
  const series = colourValues(result, colourBy).map((value, i) => ({
    type: 'scatter3D' as const, name: colourBy === BY_NODE ? `node ${value}` : value, symbolSize: 4,
    itemStyle: { color: paletteColor(i), opacity: 0.85 },
    data: result.points.flatMap((p, j) => (colourOf(result, colourBy, j) === value ? [[...p, j]] : [])),
  }))
  // The directions have no meaning of their own: faint axes, no labels (as the 3-D trajectory view;
  // echarts-gl fails on camera moves when the axis lines are hidden outright)
  const axis = { type: 'value' as const, name: '', axisLabel: { show: false }, axisTick: { show: false },
    axisLine: { lineStyle: { color: '#d1d5db' } }, splitLine: { show: false }, axisPointer: { show: false } }
  return {
    legend: { type: 'scroll', top: 0, textStyle: { fontSize: 10 } },
    tooltip: {
      formatter: (p: unknown) => {
        const j = (p as { value: number[] }).value?.[3]
        const item = j === undefined ? null : result.items[j]
        return item ? `${item.input_text ?? item.probe_id}<br/>node ${result.nodes[j]} · ${item.label ?? ''}` : ''
      },
    },
    grid3D: { boxWidth: 100, boxDepth: 100, boxHeight: 100, axisPointer: { show: false }, viewControl: { distance: 170 } },
    xAxis3D: axis, yAxis3D: axis, zAxis3D: axis,
    series,
  } as echarts.EChartsOption
}

// What was fitted, in one line: the reduction with its settings, the grouping, and k
export function previewHeadline(result: LayerPreview): string {
  const reduction = reductionForm(reductionOf(result.settings))
  return `L${result.layer}: ${result.n_items} items, ${reduction.name} (${reduction.full(ownSettings(reduction, result.settings))}), `
    + `${groupingName(groupingOf(result))}, k ${result.k}; `
    + `three main directions hold ${Math.round(result.share * 100)}% of its spread; ${result.seconds} s`
}

export interface PreviewScores {
  axes: string[] // the designed axes scored, in the capture's order
  inSample: string[] // AMI at the previewed k, per axis
  silhouette: string
  heldOut: string[] | null // "AMI / κ" at the previewed k, per axis, when the preview held out
  scored: string // the axis whose AMI is listed across k: the one the chart is coloured by, else the label
  byK: { k: number; value: string; chosen: boolean }[]
}

export function previewScores(result: LayerPreview, colourBy: string): PreviewScores {
  const at = String(result.k)
  const axes = Object.keys(result.axes)
  const held = result.heldout?.[at]
  const scored = result.in_sample.ami[colourBy] ? colourBy : 'label'
  return {
    axes,
    inSample: axes.map(a => fixed(result.in_sample.ami[a]?.[at])),
    silhouette: fixed(result.in_sample.silhouette[at]),
    heldOut: held ? axes.map(a => `${fixed(held[a]?.ami)} / ${fixed(held[a]?.kappa)}`) : null,
    scored,
    byK: result.ks.map(k => ({
      k, chosen: k === result.k,
      value: fixed(result.heldout ? result.heldout[String(k)]?.[scored]?.ami : result.in_sample.ami[scored]?.[String(k)]),
    })),
  }
}

// What the scores rest on: the items left out for a tune's test, the folds, and what choosing on them costs
export function previewNote(result: LayerPreview): string {
  const left = result.test.weaker ? ' (a stratified share: no held-out families)' : ` (whole ${result.holdout.family_field} families)`
  const folds = result.folds ? `; held out on ${result.folds.n_folds} folds${result.folds.weaker ? ' (weaker)' : ''}` : ''
  const bias = result.heldout
    ? " Settings chosen on these held-out scores make the lens's own validation selection-biased; a tune's test score stays honest." : ''
  return `Scores leave out the ${result.test.n_items} items a tune would test on${left}${folds}.${bias}`
}

// What an export of the preview holds: its file name, how it was made, and a row per item
export function previewExport(result: LayerPreview, base: PreviewBase, colourBy: string, link: string, at: Date) {
  return {
    name: `${base.session_id}_preview_L${result.layer}_${colourBy}`,
    made: { app: 'OpenLLMRI', figure: `one-layer preview, L${result.layer}`, link, exported_at: at.toISOString(),
      capture: base.session_id, site: { source: base.source, token_position: base.token_position }, filters: base.filters,
      seed: base.seed, layer: result.layer, settings: result.settings, grouping: groupingOf(result),
      grouping_neighbors: result.grouping_neighbors ?? null, k: result.k, colour_by: colourBy,
      held_out: !!result.heldout, share: result.share, test: { n_items: result.test.n_items, weaker: result.test.weaker },
      holdout: result.holdout, seconds: result.seconds },
    rows: result.items.map((item, j) => ({ item: item.probe_id, text: item.input_text, label: item.label, node: result.nodes[j],
      x: result.points[j][0], y: result.points[j][1], z: result.points[j][2], ...item.categories })),
  }
}
