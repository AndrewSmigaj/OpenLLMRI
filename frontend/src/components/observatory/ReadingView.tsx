// A lens read across all its layers (ROOM-3): the observatory's body, and the polysemy lab's when its
// page is built. One bar (colour, legend, step), then panels that resize, fold to their title lines
// and fill the room (ROOM-12, APP-10): the two Sankeys, the 3-D view and the tables on the left, the
// details panel on the right. Which panels are folded, and everything else about the view, is kept in
// the address.
import type * as echarts from 'echarts'
import { useMemo } from 'react'
import type { Fill, Fold, UpdateView, ViewState } from '../../hooks/useViewState'
import { useReadingData } from '../../hooks/useReadingData'
import { useReadingLight } from '../../hooks/useReadingLight'
import { useReadingLists } from '../../hooks/useReadingLists'
import { useReadingSpace } from '../../hooks/useReadingSpace'
import type { ExportFormat } from '../../utils/exportFigure'
import { exportFlows, exportTrajectories, type FlowKind } from '../../utils/readingExport'
import { chartsFolded, foldPatch, shownFolds, type ReadingPanel } from '../../utils/readingFolds'
import { nameOf } from '../../utils/readingNames'
import type { TrajectoryExport } from '../charts/SteppedTrajectoryPlot'
import { FoldStack, STRIP, SideStrip } from '../rooms/panels'
import DetailsSide from './DetailsSide'
import FlowsPanel, { FLOWS_FOLDED } from './FlowsPanel'
import SpacePanel from './SpacePanel'
import TablesPanel from './TablesPanel'
import ViewBar from './ViewBar'

interface ReadingViewProps {
  view: ViewState
  update: UpdateView
  visitor: boolean // visitors look: nothing that starts a job or changes what others see
}

export default function ReadingView({ view, update, visitor }: ReadingViewProps) {
  const data = useReadingData(view, update)
  const light = useReadingLight(view, data)
  const lists = useReadingLists(view, update, data, light)
  const space = useReadingSpace(view, data, light)
  const { axes } = data

  // What is folded. A change is worked out from the address as it is when the change is made, so two
  // quick ones (a click, a divider let go) don't undo each other
  const folds = shownFolds(view)
  const folded = (id: Fold) => folds.fold.includes(id)
  const fold = (panel: ReadingPanel) => (on: boolean) =>
    update(current => foldPatch(shownFolds(current), panel, on), { replace: true })
  const fill = (id: Fill) => () => update({ fill: view.fill === id ? '' : id })
  const filled = (id: Fill) => view.fill === id
  // The tables' links to a report: it is in the details panel, which opens if it was folded
  const showReport = (clear: boolean) => {
    update(current => ({ ...(clear ? { sel: '' } : {}), ...foldPatch(shownFolds(current), 'side', false), fill: '' }))
    requestAnimationFrame(() => document.getElementById('analysis-report')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const colours = useMemo(() => ({ input: axes.input, output: axes.output, stripes: axes.stripes }),
    [axes.input, axes.output, axes.stripes])
  const pipelines = useMemo(() => (light.pipelines ?? []).slice(0, 3).map(p => ({ id: p.id, members: p.members,
    title: `${p.id}: L${p.layers[0]}–L${p.layers[p.layers.length - 1]}, ${p.members} members` })), [light.pipelines])
  const flowsOut = (kind: FlowKind, format: ExportFormat, chart: echarts.ECharts | null) =>
    exportFlows(view, axes, kind, kind === 'cluster' ? data.cluster : data.expert, format, chart)
  const spaceOut = (format: ExportFormat, handle: TrajectoryExport) => exportTrajectories(format, {
    view, colours: axes, handle, layers: data.layersInView, lens: data.cluster.flows?.recipe, lit: light.litList.length,
    frame: { fit: space.trajectory.data?.fit, note: space.frameNote, share: space.trajectory.data?.share },
    reading: space.trajectory.data?.read?.key ?? null,
  })

  const bar = (
    <ViewBar axes={axes} answers={data.answers} visitor={visitor}
      steps={data.allSteps.length > 1 ? { label: data.stepLabel, steps: data.allSteps, step: view.step,
        onStep: step => update({ step }), reading: data.stepReading } : null} />
  )
  const flows = (
    <FlowsPanel cluster={data.cluster} expert={data.expert} view={view} update={update} colours={colours}
      outlined={data.outlined} lit={light.lit} ghosts={light.ghosts} pipelines={pipelines} visitor={visitor}
      folded={{ clusters: folded('clusters'), experts: folded('experts') }} onFold={(chart, on) => fold(chart)(on)}
      filled={filled('charts')} onFill={fill('charts')} onExport={flowsOut} />
  )
  // A panel that fills the room is open, whatever the address says of its fold
  const space3d = (
    <SpacePanel space={space} layers={data.layersInView} axis={axes.input.axis} shapeValues={axes.shapeAxis?.values}
      lit={light.litSet} showRead={!!data.reading} onPick={probeId => lists.pick(probeId, '')} onExport={spaceOut}
      folded={!folds.d3 && !filled('d3')} onFold={filled('d3') ? undefined : fold('d3')}
      filled={filled('d3')} onFill={fill('d3')} />
  )
  const tables = (
    <TablesPanel view={view} update={update} data={data} lists={lists} visitor={visitor} onReport={showReport}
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
      <FoldStack orientation="vertical" className="min-h-0 flex-1" panels={[
        { id: 'charts', share: 42, minSize: 150, folded: chartsFolded(folds), onFold: fold('charts'), foldedSize: FLOWS_FOLDED, children: flows },
        { id: 'd3', share: 36, minSize: 110, folded: !folds.d3, onFold: fold('d3'), children: space3d },
        { id: 'lower', share: 22, minSize: 90, folded: folded('lower'), onFold: fold('lower'), children: tables },
      ]} />
    </div>
  )
  return (
    <FoldStack orientation="horizontal" className="h-full" panels={[
      { id: 'main', share: 74, minSize: 480, children: main },
      { id: 'side', share: 26, minSize: 220, folded: folded('side'), onFold: fold('side'), foldedSize: STRIP,
        children: folded('side') ? <SideStrip name="Details" note={nameOf(lists.selection)} onOpen={() => fold('side')(false)} /> : side },
    ]} />
  )
}
