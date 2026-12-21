// The observatory's tables, in tabs: the members of the selection, the output table, the pipes and
// hubs, and the expert fingerprints. Only the open tab is drawn; which one is open is kept in the
// address. Folded, the tabs stay on the panel's line, and choosing one opens the panel.
import type { ReactNode } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLists } from '../../hooks/useReadingLists'
import type { LowerTab, UpdateView, ViewState } from '../../hooks/useViewState'
import { nameOf, reportTitle } from '../../utils/readingNames'
import WindowAnalysis from '../analysis/WindowAnalysis'
import PanelErrorBoundary from '../common/PanelErrorBoundary'
import { Tab, TabList, TabPanel, Tabs } from '../controls'
import FilteredWordDisplay from '../FilteredWordDisplay'
import FingerprintPanel from '../layers/FingerprintPanel'
import RoutesPanel from '../layers/RoutesPanel'
import { PanelLine } from '../rooms/panels'

const TABS: { id: LowerTab; label: string }[] = [
  { id: 'members', label: 'Members' },
  { id: 'output', label: 'Output' },
  { id: 'routes', label: 'Pipes and hubs' },
  { id: 'experts', label: 'Expert fingerprints' },
]
const NO_VALUES: string[] = []

interface TablesPanelProps {
  view: ViewState
  update: UpdateView
  data: ReadingData
  lists: ReadingLists
  visitor: boolean
  folded: boolean
  onFold?: (folded: boolean) => void
  filled: boolean
  onFill: () => void
  onReport: (clear: boolean) => void // show the report in the details panel, on the lens itself when `clear`
}

export default function TablesPanel({ view, update, data, lists, visitor, folded, onFold, filled, onFill, onReport }: TablesPanelProps) {
  const { axes, context, sentences, layers, stepLabel } = data
  const { listSel, listSelection, pick, members, shownProbe, pipeList, readList } = lists
  const routesJob = useJobRunner(() => undefined) // the lens event reads the routes again
  const labelValues = axes.axisValues.label ?? NO_VALUES
  const selectionName = nameOf(lists.selection)
  const target = context.details?.target_word
  const openReport = (on: string | null, clear: boolean) => on && (
    <button type="button" onClick={() => onReport(clear)} className="text-[11px] text-violet-700 hover:underline">
      {reportTitle(on, selectionName)} ▸
    </button>
  )
  const list = { targetWord: target, labelValues, gradient: axes.gradient, pickedId: shownProbe ?? undefined }
  const fromList = (id: string) => pick(id, listSel)
  const panels: Record<LowerTab, () => ReactNode> = {
    members: () => (
      <div className="space-y-1">
        {openReport(lists.reportId, false)}
        {pipeList && !readList
          ? <FilteredWordDisplay {...list} sentences={pipeList} heading={`Members of ${nameOf(listSelection)}`} onPick={fromList} />
          : readList
          ? <FilteredWordDisplay {...list} sentences={readList} onPick={fromList}
              heading={listSelection && listSelection.kind !== 'probe'
                ? `Members of ${nameOf(listSelection)} at ${stepLabel.toLowerCase()} ${view.step}, read through the lens`
                : `${stepLabel} ${view.step}, read through the lens`} />
          : listSelection && listSelection.kind !== 'probe'
          ? <FilteredWordDisplay {...list} sentences={members.items} heading={`Members of ${nameOf(listSelection)}`}
              total={members.total} onLoadMore={members.loadMore} isLoading={members.loading} onPick={fromList} />
          : <FilteredWordDisplay {...list} sentences={sentences} heading="Sentences" onPick={id => pick(id, '')} />}
      </div>
    ),
    output: () => (
      <div className="space-y-1">
        {openReport(view.legacy ? null : 'lens', true)}
        <WindowAnalysis routeData={data.routes} labelValues={labelValues} gradient={axes.gradient}
          windowLabel={`Layer ${layers[layers.length - 1] ?? ''} → generated output`} />
      </div>
    ),
    routes: () => (
      <RoutesPanel state={data.pipes} axis={axes.input.axis} axisValues={axes.axisValues} gradient={axes.gradient}
        selected={view.sel} onPipeline={id => update({ sel: view.sel === `pipe:${id}` ? '' : `pipe:${id}` })}
        onHub={(layer, expert) => update({ rank: 0, sel: `L${layer}E${expert}` })}
        onWorkOut={() => void routesJob.start(() => apiClient.workOutRoutes(view.session, view.lens))}
        working={routesJob.running || routesJob.starting} disabled={visitor || view.legacy}
        report={view.legacy ? undefined : openReport('routes', false)} />
    ),
    experts: () => (
      <FingerprintPanel session={view.session} lens={view.lens} legacy={view.legacy} axes={axes.axisValues}
        selectedNode={lists.clusterNode} involved={data.pipes.routes?.involved} follow />
    ),
  }
  const open = TABS.find(t => t.id === view.tab) ?? TABS[0]

  return (
    <Tabs value={open.id} onValueChange={tab => update({ tab: tab as LowerTab })} className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name="the tables" folded={folded} onFold={onFold} filled={filled} onFill={onFill}
        label={(
          <TabList aria-label="Tables" className="self-end border-b-0">
            {TABS.map(tab => (
              // a tab chosen while the panel is folded opens it, the one already chosen too
              <Tab key={tab.id} value={tab.id} className="py-0.5" onClick={() => { if (folded) onFold?.(false) }}>{tab.label}</Tab>
            ))}
          </TabList>
        )} />
      {!folded && (
        <TabPanel value={open.id} className="min-h-0 flex-1 overflow-auto p-2">
          <PanelErrorBoundary key={open.id} name={open.label}>{panels[open.id]()}</PanelErrorBoundary>
        </TabPanel>
      )}
    </Tabs>
  )
}
