// The observatory's exports (APP-15): each figure leaves with its recipe (the view, the lens's own
// recipe, the colours, the link that reopens it), as PNG or SVG carrying the recipe, CSV or JSON.
import type * as echarts from 'echarts'
import type { AxisControlsState } from '../hooks/useAxisControls'
import type { LensFlowsState } from '../hooks/useLensFlows'
import type { ViewState } from '../hooks/useViewState'
import type { TrajectoryExport } from '../components/charts/TrajectorySpace'
import { chartPng, chartSvg, dataJson, download, rowsCsv, sankeyRows, type ExportFormat, type Recipe } from './exportFigure'

type Colours = Pick<AxisControlsState, 'input' | 'output' | 'stripes' | 'shapeAxisId'>

export function recipeFor(view: ViewState, colours: Colours, figure: string, lens: Record<string, unknown> | undefined): Recipe {
  return {
    app: 'OpenLLMRI', figure, link: window.location.href, exported_at: new Date().toISOString(), view, lens: lens ?? null,
    colours: { input: colours.input, output: colours.output, stripes: colours.stripes, shape: colours.shapeAxisId },
  }
}

export type FlowKind = 'cluster' | 'expert' | 'attention' // 'attention': the attention row's chart (APP-37)

export const flowsFigure = (kind: FlowKind, rank: number, attn = '') =>
  kind === 'cluster' ? 'cluster flows, all layers' : kind === 'expert' ? `expert flows at rank ${rank}, all layers`
    : `cluster flows of ${attn}, a lens on attention's write for the same items, all layers`

export const flowsFileName = (view: ViewState, kind: FlowKind) =>
  kind === 'cluster' ? `${view.session}_${view.lens}_clusters` : kind === 'expert' ? `${view.session}_${view.lens}_experts_rank${view.rank}`
    : `${view.session}_${view.lens}_attention_${view.attn}`

export const trajectoriesFileName = (view: ViewState, layers: number[]) =>
  `${view.session}_${view.lens}_trajectories_L${layers[0]}-${layers[layers.length - 1]}`

// `viewed` is the recipe of the lens in view: the attention row's figure is drawn from another lens,
// so its recipe names both (`lens`, the one in view, and `attention_lens`, the one drawn)
export function exportFlows(view: ViewState, colours: Colours, kind: FlowKind, state: LensFlowsState, format: ExportFormat,
                            chart: echarts.ECharts | null, viewed?: Record<string, unknown>): void {
  if (!state.routes || !state.flows) return
  const made = kind === 'attention'
    ? { ...recipeFor(view, colours, flowsFigure(kind, view.rank, view.attn), viewed), attention_lens: state.flows.recipe }
    : recipeFor(view, colours, flowsFigure(kind, view.rank), state.flows.recipe)
  const name = flowsFileName(view, kind)
  if (format === 'png' && chart) download(`${name}.png`, chartPng(chart, made))
  if (format === 'svg' && chart) download(`${name}.svg`, chartSvg(chart, made))
  if (format === 'csv') download(`${name}.csv`, rowsCsv(sankeyRows(state.routes.nodes, state.routes.links), made))
  if (format === 'json') download(`${name}.json`, dataJson({ flows: state.flows }, made))
}

interface TrajectoriesExport {
  view: ViewState
  colours: Colours
  handle: TrajectoryExport // the 3-D chart, its camera, its sample and its rows
  layers: number[] // the layers in view
  lens: Record<string, unknown> | undefined // the lens's own recipe
  frame: Record<string, unknown> // what the positions are
  lit: number
  reading: string | null
}

export function exportTrajectories(format: ExportFormat, { view, colours, handle, layers, lens, frame, lit, reading }: TrajectoriesExport): void {
  const made = { ...recipeFor(view, colours, `3-D trajectories, layers ${layers.join(', ')}`, lens),
    frame, camera: handle.camera, sample: handle.sample, lit, reading }
  const name = trajectoriesFileName(view, layers)
  if (format === 'png') download(`${name}.png`, chartPng(handle.chart, made))
  if (format === 'csv') download(`${name}.csv`, rowsCsv(handle.rows, made))
  if (format === 'json') download(`${name}.json`, dataJson({ points: handle.rows }, made))
}
