// The observatory's details panel (ROOM-12): beside the charts, over the tables, whatever is
// selected. Its line folds the whole side column, the tables with it. From the top:
// what the lens is (a section that folds), then the selection's card: its figures first (its size and
// what it holds), the LLM reports on it after, then a lens node's details or an item's path, and its
// examples (ROOM-34). With nothing selected the report is the lens's own, or its two networks' while
// the pipes and hubs are open. A node or a route of the attention row (APP-37) is carded from the
// row's lens: its report and its node details are that lens's, and a link opens it as the lens in
// view. An expert's card says how many of its items their own attention brought there (LENS-56).
// Last, a legacy schema's reports. A lens fitted on the designed values has no reports: where the
// lens's own would be, a line says so, and a node's or a route's card says which values it stands for.
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLight } from '../../hooks/useReadingLight'
import type { ReadingLists } from '../../hooks/useReadingLists'
import type { UpdateView, ViewState } from '../../hooks/useViewState'
import { nameOf, reportTitle } from '../../utils/readingNames'
import { parseSelection } from '../../utils/selection'
import { descriptionKey } from '../../utils/selectionCard'
import { NO_REPORTS, valueCardLine } from '../../utils/valueNodes'
import AnalysisReport from '../analysis/AnalysisReport'
import ContextSensitiveCard from '../analysis/ContextSensitiveCard'
import SchemaSummary from '../analysis/SchemaSummary'
import PanelErrorBoundary from '../common/PanelErrorBoundary'
import { FoldingPanel } from '../controls'
import ItemPath from '../layers/ItemPath'
import LegacyReports from '../layers/LegacyReports'
import NodeDetails from '../layers/NodeDetails'
import { PanelLine } from '../rooms/panels'
import BroughtBlock from './BroughtBlock'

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
  const { card, pickedNode, shownProbe, shownRead, reportIds, splitId, row } = lists
  const selectionName = nameOf(lists.selection)
  const key = card ? descriptionKey(card) : ''
  const expert = !view.legacy && pickedNode?.kind === 'expert' ? pickedNode : null
  // what a node or a route of a lens of designed values stands for (a selection in the row is the row's lens's)
  const stands = row ? undefined : valueCardLine(data.listing?.answers.values, lists.selection)
  // each report is marked with its card, so a link elsewhere in the room can bring the one it names into view;
  // `of` is the lens the report is on (the lens in view, or the attention row's)
  const reportOn = (id: string, label: string, of = { lens: view.lens, cards }) => (
    <div key={id} data-report={id}>
      <PanelErrorBoundary name="Report">
        <AnalysisReport session={view.session} lens={of.lens} cardId={id} label={label}
          listed={of.cards.ids ? of.cards.ids.has(id) : undefined} onWritten={of.cards.reload} disabled={visitor} />
      </PanelErrorBoundary>
    </div>
  )
  // What a selection in the attention row adds to its card: where it is read, the way into that lens,
  // its report and, for a node, its details
  const inRow = row && (
    <>
      <p className="text-[11px] text-ink-muted" data-attention-card>
        {selectionName} is read in <span className="font-medium text-ink">{row.lens}</span>, the lens on attention's write for the same
        items; there it is {nameOf(parseSelection(row.sel))}.{' '}
        <button type="button" className="text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-focus"
          onClick={() => update({ lens: row.lens, legacy: false, sel: row.sel, attn: '' })}>
          Open that lens
        </button>
      </p>
      {row.reportIds.map(id => reportOn(id, `Report on ${selectionName}`, { lens: row.lens, cards: data.attention.cards }))}
      {row.node && (
        <PanelErrorBoundary name="Node details">
          <NodeDetails state={data.attention.details} layer={row.node.layer} node={row.node.index} disabled={visitor} />
        </PanelErrorBoundary>
      )}
    </>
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
        {!card && data.listing?.answers.supervised && <p className="text-[11px] text-ink-muted" role="note" data-no-reports>{NO_REPORTS}</p>}
        {card ? (
          <PanelErrorBoundary key={key} name="Details card">
            <ContextSensitiveCard cardType={card.type} selectedData={card.data} valuesByAxis={axes.axisValues}
              gradient={axes.gradient} elementDescription={context.descriptions[key] ?? stands} clusterAssignments={lists.clusterPath}
              legacyHint={view.legacy} onClose={() => update({ sel: '' })}>
              {reports}
              {inRow}
              {!view.legacy && pickedNode?.kind === 'cluster' && (
                <PanelErrorBoundary name="Node details">
                  <NodeDetails state={data.nodeDetails} layer={pickedNode.layer} node={pickedNode.index} disabled={visitor} />
                </PanelErrorBoundary>
              )}
              {expert && (
                <PanelErrorBoundary name="Brought by attention">
                  <BroughtBlock name={selectionName} layer={expert.layer} expert={expert.index} rank={view.rank}
                    count={data.brought.count(expert.layer, expert.index, view.rank)} why={data.brought.why}
                    axis={axes.input.axis} narrowed={data.narrowing.on} />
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
