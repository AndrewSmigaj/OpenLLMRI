// A lens read across all its layers (ROOM-3): the observatory's body, and the polysemy lab's when its
// page is built. One bar (colour, legend, step), then panels that resize, fold to their title lines
// and fill the room (ROOM-12, APP-10): the pictures on the left (the two Sankeys over the 3-D view),
// and what is read beside them on the right (the details of the selection over the tables). The 3-D
// view's scene is as wide as its panel at the spread it starts with, so past the height that scene
// takes the room goes to the charts (ROOM-29, ROOM-33). Which panels are folded, and everything else
// about the view, is kept in the address. Under the expert chart sits the attention row (APP-37): a
// lens on attention's write for the same items, one line until it is opened.
import type * as echarts from 'echarts'
import { useMemo } from 'react'
import type { Fill, Fold, UpdateView, ViewState } from '../../hooks/useViewState'
import { useReadingData } from '../../hooks/useReadingData'
import { useReadingLight } from '../../hooks/useReadingLight'
import { useReadingLists } from '../../hooks/useReadingLists'
import { useReadingSpace } from '../../hooks/useReadingSpace'
import { useReadingSummaries } from '../../hooks/useReadingSummaries'
import type { ExportFormat } from '../../utils/exportFigure'
import { lensNearness } from '../../utils/lensKinds'
import { exportFlows, exportTrajectories, type FlowKind } from '../../utils/readingExport'
import { chainNodes, pipelineChips } from '../../utils/network'
import { chartsFolded, foldPatch, shownFolds, type ReadingPanel } from '../../utils/readingFolds'
import { nameOf } from '../../utils/readingNames'
import { parseSelection } from '../../utils/selection'
import { valuesChartNote } from '../../utils/valueNodes'
import type { TrajectoryExport } from '../charts/TrajectorySpace'
import { FoldStack, STRIP, SideStrip } from '../rooms/panels'
import DetailsSide, { SIDE } from './DetailsSide'
import FlowsPanel from './FlowsPanel'
import { FLOWS_ONE_CHART, flowsFolded, flowsLeast } from './flowsSizes'
import SpacePanel from './SpacePanel'
import TablesPanel from './TablesPanel'
import ViewBar from './ViewBar'

const PIPELINE_CHIPS = 6 // the strongest pipelines offered as chips on each chart's header
const SPACE_LEAST = 200 // pixels: the 3-D view's height at least, while the stack has the room
// The left column's shares. Layers side by side make a scene several times as wide as it is tall,
// and the camera fits it to the panel's width, so more height than this only adds empty bands above
// and below it; a scene spread taller by hand gets its height from the divider or from filling the room
const CHARTS_SHARE = 62
const SPACE_SHARE = 38
const SIDE_MIN = 448 // pixels: the side column at its narrowest, where the tables' tabs still fit on their line

interface ReadingViewProps {
  view: ViewState
  update: UpdateView
  visitor: boolean // visitors look: nothing that starts a job or changes what others see
}

export default function ReadingView({ view, update, visitor }: ReadingViewProps) {
  const data = useReadingData(view, update)
  const light = useReadingLight(view, data)
  const lists = useReadingLists(view, update, data, light)
  const describe = useReadingSummaries(view, data)
  const space = useReadingSpace(data, light, describe)
  const { axes } = data
  const network = data.network.network

  // What is folded. A change is worked out from the address as it is when the change is made, so two
  // quick ones (a click, a divider let go) don't undo each other
  const folds = shownFolds(view)
  const folded = (id: Fold) => folds.fold.includes(id)
  const fold = (panel: ReadingPanel) => (on: boolean) =>
    update(current => foldPatch(shownFolds(current), panel, on), { replace: true })
  const fill = (id: Fill) => () => update({ fill: view.fill === id ? '' : id })
  const filled = (id: Fill) => view.fill === id
  // The tables' links to a report: it is in the details panel, which opens if it was folded, and
  // the report the link names is brought into view (the details can show two)
  const showReport = (clear: boolean, cardId: string) => {
    update(current => ({ ...(clear ? { sel: '' } : {}), ...foldPatch(shownFolds(current), 'side', false), fill: '' }))
    requestAnimationFrame(() => {
      const named = [...document.querySelectorAll('[data-report]')].find(report => report.getAttribute('data-report') === cardId)
      ;(named ?? document.getElementById('analysis-report'))?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const colours = useMemo(() => ({ input: axes.input, output: axes.output, stripes: axes.stripes }),
    [axes.input, axes.output, axes.stripes])
  // The nodes a selection is: a node itself, a route's two ends, or a cluster pipeline's chain (an
  // item or an expert pipeline names none)
  const ringed = useMemo(() => {
    const selection = parseSelection(view.sel)
    if (selection?.kind === 'pipe') {
      const pipeline = network?.pipelines.find(p => p.id === selection.id)
      return new Set(pipeline ? chainNodes(pipeline) : [])
    }
    return new Set(view.sel && !view.sel.includes(':') ? view.sel.split('>') : [])
  }, [view.sel, network])
  const pipelines = useMemo(() => pipelineChips(light.pipelines ?? [], network, view.sel, PIPELINE_CHIPS),
    [light.pipelines, network, view.sel])
  // The attention row: for a lens with nodes that is not itself on attention's write
  const { attention } = data
  const row = useMemo(() => (attention.viewed?.answers.nodes && !attention.onWrite
    ? { viewed: attention.viewed, pairs: attention.pairs, lens: attention.lens, state: attention.state, quiet: !!data.reading } : null),
    [attention.viewed, attention.onWrite, attention.pairs, attention.lens, attention.state, data.reading])
  // The lens the row built is listed again, and the row opens on it
  const rowBuilt = (lens: string) => {
    data.context.reload()
    update({ attn: lens })
  }
  // Said beside the cluster chart's title: what its nodes are, when they are not groups the lens found in the token's state
  const clusterNote = [attention.onWrite ? 'of what attention writes: this lens is built on attention\'s write' : undefined,
    valuesChartNote(attention.viewed?.answers.values)].filter(Boolean).join('; ') || undefined
  const flowsOut = (kind: FlowKind, format: ExportFormat, chart: echarts.ECharts | null) => {
    const state = kind === 'cluster' ? data.cluster : kind === 'expert' ? data.expert : attention.state
    if (state) exportFlows(view, axes, kind, state, format, chart, data.cluster.flows?.recipe)
  }
  const spaceOut = (format: ExportFormat, handle: TrajectoryExport) => exportTrajectories(format, {
    view, colours: axes, handle, layers: data.layersInView, lens: data.cluster.flows?.recipe, lit: light.litList.length,
    frame: { fit: space.trajectory.data?.fit, note: space.frameNote, share: space.trajectory.data?.share },
    reading: space.trajectory.data?.read?.key ?? null,
  })

  const bar = (
    <ViewBar axes={axes} narrowing={data.narrowing} answers={data.answers} visitor={visitor}
      steps={data.allSteps.length > 1 ? { label: data.stepLabel, steps: data.allSteps, step: view.step,
        onStep: step => update({ step }), reading: data.stepReading } : null} />
  )
  const flows = (
    <FlowsPanel cluster={data.cluster} expert={data.expert} attention={row} columns={data.columns} view={view} update={update} colours={colours}
      clusterNote={clusterNote}
      outlined={data.outlined} lit={light.lit} ghosts={light.ghosts} pipelines={pipelines} describe={describe} visitor={visitor}
      folded={{ clusters: folded('clusters'), experts: folded('experts') }} onFold={(chart, on) => fold(chart)(on)}
      filled={filled('charts')} onFill={fill('charts')} onExport={flowsOut} onBuilt={rowBuilt} />
  )
  // A panel that fills the room is open, whatever the address says of its fold
  const space3d = (
    <SpacePanel space={space} layers={data.layersInView} axis={axes.input.axis} shapeValues={axes.shapeAxis?.values}
      lit={light.litSet} selected={ringed} showRead={!!data.reading} onPick={probeId => lists.pick(probeId, '')}
      onPickNode={sel => update({ sel: view.sel === sel ? '' : sel })} onExport={spaceOut}
      folded={!folds.d3 && !filled('d3')} onFold={filled('d3') ? undefined : fold('d3')}
      filled={filled('d3')} onFill={fill('d3')}
      nearness={attention.viewed && !attention.viewed.legacy ? lensNearness(attention.viewed) : undefined} />
  )
  const tables = (
    <TablesPanel view={view} update={update} data={data} light={light} lists={lists} visitor={visitor} onReport={showReport}
      folded={folded('lower') && !filled('lower')} onFold={filled('lower') ? undefined : fold('lower')}
      filled={filled('lower')} onFill={fill('lower')} />
  )
  const side = (
    <DetailsSide view={view} update={update} data={data} light={light} lists={lists} visitor={visitor}
      onFold={filled('side') ? undefined : fold('side')} filled={filled('side')} onFill={fill('side')} />
  )

  if (view.fill) {
    return (
      <div className="flex h-full min-w-0 flex-col">
        {view.fill !== 'side' && bar}
        <div className="min-h-0 flex-1">{{ charts: flows, d3: space3d, lower: tables, side }[view.fill]}</div>
      </div>
    )
  }
  const main = (
    <div className="flex h-full min-w-0 flex-col">
      {bar}
      <FoldStack orientation="vertical" className="min-h-0 flex-1" layoutKey={row?.lens ? 'row' : ''} panels={[
        // the charts are given the height that shows each open one whole; the 3-D view takes the rest
        // an open attention row keeps the panel open while both charts are folded
        { id: 'charts', share: CHARTS_SHARE, minSize: 150,
          least: flowsLeast(!!row, !!row?.lens) - (folded('clusters') || folded('experts') ? FLOWS_ONE_CHART : 0),
          folded: chartsFolded(folds) && !row?.lens, onFold: fold('charts'), foldedSize: flowsFolded(!!row), children: flows },
        { id: 'd3', share: SPACE_SHARE, minSize: 110, least: SPACE_LEAST, folded: !folds.d3, onFold: fold('d3'), children: space3d },
      ]} />
    </div>
  )
  const beside = (
    <FoldStack orientation="vertical" className="h-full" panels={[
      { id: 'details', share: 58, minSize: 120, children: side },
      { id: 'lower', share: 42, minSize: 90, folded: folded('lower'), onFold: fold('lower'), children: tables },
    ]} />
  )
  return (
    <FoldStack orientation="horizontal" className="h-full" panels={[
      { id: 'main', share: 72, minSize: 480, children: main },
      { id: 'side', share: 28, minSize: SIDE_MIN, folded: folded('side'), onFold: fold('side'), foldedSize: STRIP,
        children: folded('side')
          ? <SideStrip name={SIDE} note={nameOf(lists.selection)} onOpen={() => fold('side')(false)} /> : beside },
    ]} />
  )
}
