// The observatory's details panel (ROOM-12): beside the charts, over the tables, whatever is
// selected. Its line folds the whole side column, the tables with it. From the top:
// what the lens is (a section that folds), then the selection's card: its figures first (its size and
// what it holds), the LLM reports on it after, then a lens node's details or an item's path, and its
// examples (ROOM-34). With nothing selected the report is the lens's own, or its two networks' while
// the pipes and hubs are open. Last, a legacy schema's reports.
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLight } from '../../hooks/useReadingLight'
import type { ReadingLists } from '../../hooks/useReadingLists'
import type { UpdateView, ViewState } from '../../hooks/useViewState'
import { nameOf, reportTitle } from '../../utils/readingNames'
import { descriptionKey } from '../../utils/selectionCard'
import AnalysisReport from '../analysis/AnalysisReport'
import ContextSensitiveCard from '../analysis/ContextSensitiveCard'
import SchemaSummary from '../analysis/SchemaSummary'
import PanelErrorBoundary from '../common/PanelErrorBoundary'
import { FoldingPanel } from '../controls'
import ItemPath from '../layers/ItemPath'
import LegacyReports from '../layers/LegacyReports'
import NodeDetails from '../layers/NodeDetails'
import { PanelLine } from '../rooms/panels'

export const SIDE = 'Details and tables' // the side column, as its fold names it

interface DetailsSideProps {
  view: ViewState
  update: UpdateView
  data: ReadingData
  light: ReadingLight
  lists: ReadingLists
  visitor: boolean
  onFold?: (folded: boolean) => void
  filled: boolean
  onFill: () => void
}

export default function DetailsSide({ view, update, data, light, lists, visitor, onFold, filled, onFill }: DetailsSideProps) {
  const { context, axes, cards, reading, stepLabel } = data
  const { card, pickedNode, shownProbe, shownRead, reportIds, splitId } = lists
  const selectionName = nameOf(lists.selection)
  const key = card ? descriptionKey(card) : ''
  // each report is marked with its card, so a link elsewhere in the room can bring the one it names into view
  const reportOn = (id: string, label: string) => (
    <div key={id} data-report={id}>
      <PanelErrorBoundary name="Report">
        <AnalysisReport session={view.session} lens={view.lens} cardId={id} label={label}
          listed={cards.ids ? cards.ids.has(id) : undefined} onWritten={cards.reload} disabled={visitor} />
      </PanelErrorBoundary>
    </div>
  )
  // the reports on the selection: inside its card, under the figures; on their own when there is no card
  const reports = reportIds.length > 0 && (
    <>
      {reportIds.map(id => reportOn(id, `${reportTitle(id, selectionName)}${/r\d$/.test(id) ? ` at rank ${view.rank}` : ''}`))}
      {splitId && reportOn(splitId, `Where ${selectionName}'s items part ways`)}
    </>
  )
  return (
    <div className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name="Details" foldName={SIDE} folded={false} onFold={onFold} filled={filled} onFill={onFill}>
        <span className="min-w-0 truncate text-[11px] text-ink-muted">{selectionName || (shownProbe ? 'one item' : 'the lens')}</span>
      </PanelLine>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto overflow-x-hidden p-2">
        {context.summary && (
          // open while the panel is about the lens; with something selected it folds, leaving the room to the selection
          <FoldingPanel key={view.sel ? 'summary-folded' : 'summary-open'} title="This lens" defaultOpen={!view.sel}><SchemaSummary schema={context.summary} /></FoldingPanel>
        )}
        {!card && reports}
        {card ? (
          <PanelErrorBoundary key={key} name="Details card">
            <ContextSensitiveCard cardType={card.type} selectedData={card.data} valuesByAxis={axes.axisValues}
              gradient={axes.gradient} elementDescription={context.descriptions[key]} clusterAssignments={lists.clusterPath}
              legacyHint={view.legacy} onClose={() => update({ sel: '' })}>
              {reports}
              {!view.legacy && pickedNode?.kind === 'cluster' && (
                <PanelErrorBoundary name="Node details">
                  <NodeDetails state={data.nodeDetails} layer={pickedNode.layer} node={pickedNode.index} disabled={visitor} />
                </PanelErrorBoundary>
              )}
              {shownProbe && (
                <ItemPath experts={light.maps.experts[shownProbe]} rank={view.rank} output={light.maps.outputOf?.[shownProbe]}
                  read={reading && shownRead >= 0 ? { layers: reading.layers, nodes: reading.nodes[shownRead],
                    shares: reading.shares[shownRead], pct: reading.pct[shownRead] } : undefined}
                  stepLabel={stepLabel} steps={lists.runSteps} step={view.step} onStep={step => update({ step })} />
              )}
            </ContextSensitiveCard>
          </PanelErrorBoundary>
        ) : (
          <p className="py-6 text-center text-[10px] text-ink-faint">Click a node or a flow for its details</p>
        )}
        <PanelErrorBoundary name="Reports">
          <LegacyReports reports={context.reports} layer={data.layers[data.first] ?? 0} />
        </PanelErrorBoundary>
      </div>
    </div>
  )
}
