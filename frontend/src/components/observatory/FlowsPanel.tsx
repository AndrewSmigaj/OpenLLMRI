// The observatory's two all-layer charts, clusters above experts, in one area that scrolls sideways
// so their columns stay lined up (APP-11); the first layer in view is kept in the address. On the
// panel's line: how many layers are in view, and the overview strip. Each chart folds to its header,
// and the open ones share the panel's height, the cluster chart taking the larger part. The expert
// chart's own controls (the rank, how many links and what share of the routing they draw) sit on its
// header, and each chart's header offers its strongest pipelines as chips: cluster pipelines on the
// cluster chart, expert pipelines on the expert chart. A chip marked with a ring lines up with the
// pipeline chosen in the other chart. Under the two, the attention row (APP-37): one title line until
// it is opened, then a third chart on the same columns, of the lens on attention's write that holds
// the same items; opened, it takes its part of the panel's height.
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import type * as echarts from 'echarts'
import type { LensFlowsState } from '../../hooks/useLensFlows'
import { useElementSize } from '../../hooks/useElementSize'
import { ALL_RANKS, RANKS, ZOOMS, type UpdateView, type ViewState } from '../../hooks/useViewState'
import type { ExportFormat } from '../../utils/exportFigure'
import { isAttentionSelection } from '../../utils/attentionRow'
import { LEFT, NODE_WIDTH, RIGHT, STRIPED_NODE_WIDTH, chartWidth, columnsOf, lastFirst, rowHeights, spacingFor, stepsInView } from '../../utils/layerGeometry'
import type { Lit } from '../../utils/lighting'
import type { PipelineChip } from '../../utils/network'
import type { FlowKind } from '../../utils/readingExport'
import { parseSelection, selectionKind } from '../../utils/selection'
import AllLayerSankeyView from '../charts/AllLayerSankeyView'
import { shareDrawn, topLinks, type SankeyColours } from '../charts/sankeyOption'
import ExportMenu from '../common/ExportMenu'
import { Segmented, Slider } from '../controls'
import { LayerHeader } from '../layers/LayerStrip'
import { PanelLine } from '../rooms/panels'
import AttentionLine, { type AttentionRowView } from './AttentionLine'
import { CHART_HEADER, GAP, LAYER_HEADER, MIN_CHART } from './flowsSizes'

export type Chart = 'clusters' | 'experts'
const KIND: Record<Chart, FlowKind> = { clusters: 'cluster', experts: 'expert' }

interface FlowsPanelProps {
  cluster: LensFlowsState
  expert: LensFlowsState
  columns?: string[] // the lens's columns, for when neither chart has flows to read them from
  view: ViewState
  update: UpdateView
  colours: SankeyColours
  outlined?: Record<string, number> // cluster nodes holding items raw space groups differently
  attention: AttentionRowView | null // the row under the charts; null where the lens in view has none
  clusterNote?: string // said beside the cluster chart's title (a lens that is itself on attention's write)
  lit: { cluster: Lit | null; expert: Lit | null; attention: Lit | null } // what the selection lights in each chart
  ghosts: { cluster: Lit | null; expert: Lit | null } // what only read items take, in each chart
  pipelines: { cluster: PipelineChip[]; expert: PipelineChip[] } // the strongest of each network, as chips on its chart's header
  describe?: (kind: 'node' | 'link', id: string) => string[] | undefined // what a hover says of a bar or a band
  folded: Record<Chart, boolean>
  onFold: (chart: Chart, folded: boolean) => void
  filled: boolean
  onFill: () => void
  visitor: boolean
  onExport: (kind: FlowKind, format: ExportFormat, chart: echarts.ECharts | null) => void
  onBuilt: (lens: string) => void // the attention row built its lens
}

// A chart with no flows to draw: still loading, failed, or left out on purpose (a narrowed view says
// why). It keeps to the part of the charts in sight, however far they are scrolled sideways
function Status({ state, height, width }: { state: LensFlowsState; height: number; width: number }) {
  return (
    <div className="sticky left-0 flex items-center justify-center px-6 text-center text-xs text-ink-muted"
      style={{ height, width: width || undefined }} role="status">
      {state.error ? <span className="text-danger">Could not load: {state.error}</span> : state.note ?? 'Loading…'}
    </div>
  )
}

// The overview strip: one cell per column (each layer, then the output), the ones in view marked; a
// click brings that layer into view
function Strip({ columns, first, shown, onPick }: { columns: string[]; first: number; shown: number; onPick: (column: number) => void }) {
  return (
    <div className="flex min-w-0 flex-1 gap-px" role="navigation" aria-label="Layers">
      {columns.map((label, i) => {
        const inView = i >= first && i < first + shown
        return (
          <button key={label} type="button" onClick={() => onPick(i)} title={label} aria-label={`Go to ${label}`}
            aria-current={inView ? 'true' : undefined}
            className={`h-4 min-w-0 flex-1 overflow-hidden rounded-sm text-[9px] leading-4 ${inView
              ? 'bg-accent text-on-accent' : 'bg-line text-ink-muted hover:bg-line-soft'}`}>
            {label.replace(/^L/, '')}
          </button>
        )
      })}
    </div>
  )
}

// A chart's strongest pipelines: choosing one lights it; a ringed one lines up with the pipeline
// chosen in the other chart
function Chips({ chips, selected, onPick }: { chips: PipelineChip[]; selected: string; onPick: (sel: string) => void }) {
  if (!chips.length) return null
  return (
    <span className="flex shrink-0 items-center gap-0.5 text-[11px] text-ink-muted">
      Pipelines
      {chips.map(chip => {
        const on = selected === `pipe:${chip.id}`
        return (
          <button key={chip.id} type="button" onClick={() => onPick(on ? '' : `pipe:${chip.id}`)} title={chip.title} aria-pressed={on}
            data-marked={chip.marked || undefined}
            className={`h-5 rounded px-1 text-[10px] ${on ? 'bg-accent text-on-accent' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'}
              ${chip.marked ? 'ring-2 ring-accent' : ''}`}>
            {chip.id}
          </button>
        )
      })}
    </span>
  )
}

export default function FlowsPanel({ cluster, expert, attention, clusterNote, columns: lensColumns, view, update, colours, outlined, lit, ghosts,
                                     pipelines, describe, folded, onFold, filled, onFill, visitor, onExport, onBuilt }: FlowsPanelProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const box = useElementSize(scroller)
  const charts = useRef<Record<FlowKind, echarts.ECharts | null>>({ cluster: null, expert: null, attention: null })
  const fromScroll = useRef<number | null>(null) // the layer the user's own scrolling last set
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const now = useRef({ layer: view.layer, spacing: 1 }) // as of the latest draw, for a handler that runs later

  const shownRoutes = cluster.routes ?? expert.routes
  const columns = shownRoutes || !lensColumns ? columnsOf(shownRoutes) : lensColumns
  const steps = stepsInView(columns.length, view.zoom)
  const nodeWidth = colours.stripes ? STRIPED_NODE_WIDTH : NODE_WIDTH
  const spacing = spacingFor(box.width, steps, nodeWidth)
  const width = chartWidth(columns.length, spacing, nodeWidth)
  const rowOpen = !!attention?.lens
  const open = (folded.clusters ? 0 : 1) + (folded.experts ? 0 : 1) + (rowOpen ? 1 : 0)
  // every title line, and a gap between each open chart and the next
  const room = box.height - LAYER_HEADER - (attention ? 3 : 2) * CHART_HEADER - GAP * Math.max(1, open - 1)
  const heights = rowHeights(room, { clusters: !folded.clusters, experts: !folded.experts, attention: rowOpen }, MIN_CHART)
  const geometry = { width, left: LEFT, right: RIGHT, nodeWidth, showLabels: view.zoom <= 12 }
  // what share of the routing the expert chart's strongest links carry, when it draws only those
  const drawn = useMemo(() => (view.top !== null && expert.routes
    ? shareDrawn(expert.routes.links, topLinks(expert.routes.links, view.top)) : null), [expert.routes, view.top])
  const first = Math.min(view.layer, lastFirst(columns.length, steps))
  now.current = { layer: view.layer, spacing }

  // In a short window three open charts are taller than their panel, which then scrolls. The row is the
  // last of them: when it opens (by a press, or with the address) the panel is brought to its foot. It
  // comes before the next effect, whose glide to a layer a later jump would cut short
  const rowDrawn = rowOpen && !!attention?.state
  const sized = box.height > 0
  useEffect(() => {
    const element = scroller.current
    if (element && rowDrawn && sized) element.scrollTop = element.scrollHeight - element.clientHeight
  }, [rowDrawn, sized])

  // The address's first layer brings that column into view, unless the user's scrolling set it
  useEffect(() => {
    const element = scroller.current
    if (!element || !box.width) return
    if (fromScroll.current === view.layer) {
      fromScroll.current = null // used once: a later change to the same layer still scrolls
      return
    }
    element.scrollTo({ left: first * spacing, behavior: 'smooth' })
  }, [first, spacing, view.layer, box.width])

  // Once the scrolling rests, the layer at the left edge becomes the first layer in view. Read when the
  // timer runs, not when it was set: a glide to a layer passes through others, and a busy page can let
  // the timer run half-way, so a position or a layer remembered from an earlier draw would be kept
  const onScroll = () => {
    if (!scroller.current || open === 0) return
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const element = scroller.current
      if (!element) return
      const layer = Math.round(element.scrollLeft / now.current.spacing)
      if (layer === now.current.layer) return
      fromScroll.current = layer
      update({ layer }, { replace: true })
    }, 150)
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const header = (title: string, chart: Chart, extra?: ReactNode, note?: string) => {
    const shut = folded[chart]
    return (
      <div className="sticky left-0 z-10 flex items-center gap-2 overflow-hidden bg-panel px-1.5"
        style={{ height: CHART_HEADER, width: box.width || undefined }}>
        <button type="button" onClick={() => onFold(chart, !shut)} aria-expanded={!shut}
          aria-label={`${shut ? 'Open' : 'Fold'} ${title}`} title={`${shut ? 'Open' : 'Fold'} ${title}`}
          className="flex shrink-0 items-center gap-1 rounded-control text-xs font-semibold text-ink
            focus-visible:outline-2 focus-visible:outline-focus">
          <span aria-hidden className={`inline-block text-ink-faint transition-transform ${shut ? '' : 'rotate-90'}`}>▸</span>
          {title}
        </button>
        {note && <span className="shrink-0 text-[11px] text-ink-muted" role="note">{note}</span>}
        {!shut && extra}
        {!shut && (
          <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!(chart === 'clusters' ? cluster : expert).routes}
            onExport={format => onExport(KIND[chart], format, charts.current[KIND[chart]])} />
        )}
      </div>
    )
  }

  // An expert's id belongs to its rank, so an expert selection ends when the rank changes
  const parsed = parseSelection(view.sel)
  const expertSelected = !!parsed && selectionKind(parsed) === 'expert'
  const expertControls = (
    <>
      <Segmented label="Rank" value={view.rank} onChange={rank => update({ rank, ...(expertSelected ? { sel: '' } : {}) })}
        choices={[...RANKS.map(rank => ({ value: rank as number, label: String(rank), name: `Rank ${rank}` })),
          { value: ALL_RANKS as number, label: 'all', name: 'All four ranks',
            title: 'All four ranks, each expert sized by the gate weight its items give it: a pipeline shows wherever all its steps exist' }]} />
      <Segmented label="Links" value={view.top === null ? 'all' : 'top'} disabled={visitor}
        onChange={links => update({ top: links === 'all' ? null : view.top ?? 10 })}
        choices={[{ value: 'top', label: 'top', title: 'Only the strongest links leaving each layer; a selection\'s own links are always drawn' },
          { value: 'all', label: 'all', title: 'Every link' }]} />
      {view.top !== null && (
        <Slider size="narrow" label="how many" value={view.top} min={1} max={100} disabled={visitor}
          onValueChange={top => update({ top }, { replace: true })} />
      )}
      {drawn !== null && (
        <span className="shrink-0 text-[11px] text-ink-muted"
          title="The share of the items' steps from one layer's expert to the next that these links carry; the rest is not drawn. Choose all to draw every link">
          {Math.round(100 * drawn)}% drawn
        </span>
      )}
      <Chips chips={pipelines.expert} selected={view.sel} onPick={sel => update({ sel })} />
    </>
  )
  const select = (sel: string) => update({ sel })
  // A node of the row belongs to the row's lens, so a selection in the row ends when the row folds or
  // shows another lens
  const showRow = (lens: string) => update({ attn: lens, ...(isAttentionSelection(view.sel) ? { sel: '' } : {}) })
  const clusterControls = (
    <>
      <Chips chips={pipelines.cluster} selected={view.sel} onPick={select} />
      {outlined && Object.keys(outlined).length > 0 && (
        <span className="min-w-0 truncate text-[10px] text-ink-muted" title="Outlined: nodes holding items that raw space groups differently">
          outlined: nodes holding items that raw space groups differently
        </span>
      )}
    </>
  )

  return (
    <div className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name="the charts" filled={filled} onFill={onFill}
        label={<Segmented label="Layers in view" value={view.zoom} onChange={zoom => update({ zoom })}
          choices={ZOOMS.map(zoom => {
            // zoom counts the steps from one layer to the next; a reader counts the layers they join.
            // The widest zoom holds every layer of the model, and the output column
            const every = zoom === ZOOMS[ZOOMS.length - 1]
            const count = every ? 'all' : String(zoom + 1)
            return { value: zoom, label: count, name: every ? 'All layers in view' : `${count} layers in view`,
              title: every ? 'Every layer, and the output column where there is one' : `${count} layers side by side: ${zoom} steps from one to the next` }
          })} />}>
        <Strip columns={columns} first={first} shown={steps + 1}
          onPick={column => update({ layer: Math.min(column, lastFirst(columns.length, steps)) })} />
      </PanelLine>
      <div ref={scroller} onScroll={onScroll} className="min-h-0 flex-1 overflow-auto">
        <div style={{ width: open ? width : undefined }}>
          {open > 0 && (
            <div className="sticky top-0 z-20">
              <LayerHeader columns={columns} left={LEFT} spacing={spacing} width={width} />
            </div>
          )}
          {header('Clusters', 'clusters', clusterControls, clusterNote)}
          {!folded.clusters && (cluster.routes
            ? <AllLayerSankeyView routes={cluster.routes} geometry={{ ...geometry, height: heights.clusters }} colours={colours} outlined={outlined} lit={lit.cluster}
                ghosts={ghosts.cluster} selected={view.sel} tidy describe={describe} onSelect={select} onChartReady={chart => { charts.current.cluster = chart }} />
            : <Status state={cluster} height={heights.clusters} width={box.width} />)}
          {!folded.clusters && !folded.experts && <div style={{ height: GAP }} />}
          {header('Experts', 'experts', expertControls)}
          {!folded.experts && (expert.routes
            ? <AllLayerSankeyView routes={expert.routes} geometry={{ ...geometry, height: heights.experts }} colours={colours} top={view.top} keepOrder lit={lit.expert}
                ghosts={ghosts.expert} selected={view.sel} tidy describe={describe} onSelect={select} onChartReady={chart => { charts.current.expert = chart }} />
            : <Status state={expert} height={heights.experts} width={box.width} />)}
          {attention && (
            <>
              {rowOpen && open > 1 && <div style={{ height: GAP }} />}
              <AttentionLine row={attention} height={CHART_HEADER} width={box.width} visitor={visitor} onShow={showRow} onBuilt={onBuilt}>
                <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!attention.state?.routes}
                  onExport={format => onExport('attention', format, charts.current.attention)} />
              </AttentionLine>
              {rowOpen && attention.state && (attention.state.routes
                ? <AllLayerSankeyView routes={attention.state.routes} geometry={{ ...geometry, height: heights.attention }} colours={colours}
                    lit={attention.quiet ? null : lit.attention} selected={view.sel} tidy describe={describe} onSelect={select}
                    onChartReady={chart => { charts.current.attention = chart }} />
                : <Status state={attention.state} height={heights.attention} width={box.width} />)}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
