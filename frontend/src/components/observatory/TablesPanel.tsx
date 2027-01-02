// The observatory's tables, in tabs: the members of the selection, the output table, the pipes and
// hubs (of the network of latent space and of the expert network, one at a time), and the expert
// fingerprints under a table of clusters against experts (with the attention row open, of any two of
// the three views: clusters, experts, attention's nodes; APP-37). Only the open tab is drawn; which one is
// open is kept in the address. Folded, the tabs stay on the panel's line, and choosing one opens the
// panel. In a narrowed view (APP-38) the tables count the kept items, the fingerprint among them;
// the networks stay the whole lens's and say so.
import { useMemo, useState, type ReactNode } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLight } from '../../hooks/useReadingLight'
import type { ReadingLists } from '../../hooks/useReadingLists'
import type { LowerTab, UpdateView, ViewState } from '../../hooks/useViewState'
import { isAttentionSelection, toClusterId } from '../../utils/attentionRow'
import { formatKeep } from '../../utils/narrowing'
import { CROSS_PAIRS, isClusterPipe, type CrossPair } from '../../utils/network'
import { nameOf, reportTitle } from '../../utils/readingNames'
import { parseNodeId, selectionKind, type Selection } from '../../utils/selection'
import WindowAnalysis from '../analysis/WindowAnalysis'
import PanelErrorBoundary from '../common/PanelErrorBoundary'
import { Segmented, Tab, TabList, TabPanel, Tabs } from '../controls'
import FilteredWordDisplay from '../FilteredWordDisplay'
import FingerprintPanel from '../layers/FingerprintPanel'
import RoutesPanel from '../layers/RoutesPanel'
import { PanelLine } from '../rooms/panels'
import CrossTable from './CrossTable'
import NetworkPanel from './NetworkPanel'

const TABS: { id: LowerTab; label: string }[] = [
  { id: 'members', label: 'Members' },
  { id: 'output', label: 'Output' },
  { id: 'routes', label: 'Pipes and hubs' },
  { id: 'experts', label: 'Expert fingerprints' },
]
const NO_VALUES: string[] = []

// What stays the whole lens's while the view is narrowed
export const NETWORKS_WHOLE = "The pipelines, meetings and hubs are the lens's, worked out on every item. In this narrowed view a pipeline lights its kept members."
export const FINGERPRINT_KEPT = 'The fingerprint below is of the items shown. By class it outlines no expert: the experts involved are worked out on every item.'
const whole = (text: string) => <p className="rounded-control bg-line-soft px-2 py-1 text-[11px] text-ink-muted" role="note">{text}</p>

// The two networks the pipes and hubs are of: latent space's (clusters) and the experts'
type Network = 'clusters' | 'experts'
// The network a selection belongs to: a pipeline's own, a node's or a route's chart; none for an item
const networkOf = (selection: Selection | null): Network | null => {
  if (!selection) return null
  if (selection.kind === 'pipe') return isClusterPipe(selection.id) ? 'clusters' : 'experts'
  const kind = selectionKind(selection)
  return kind === 'cluster' ? 'clusters' : kind === 'expert' ? 'experts' : null
}
// The layer a selection is read at in the table of clusters against experts: a node's own, a route's
// far end (where its items have parted). A node of the attention row is read where its lens has it
const nodeAt = (id: string) => parseNodeId(isAttentionSelection(id) ? toClusterId(id) : id)
const layerOf = (selection: Selection | null): number | null => {
  if (selection?.kind === 'node') return nodeAt(selection.id)?.layer ?? null
  if (selection?.kind === 'link') return (nodeAt(selection.target) ?? nodeAt(selection.source))?.layer ?? null
  return null
}

interface TablesPanelProps {
  view: ViewState
  update: UpdateView
  data: ReadingData
  light: ReadingLight
  lists: ReadingLists
  visitor: boolean
  folded: boolean
  onFold?: (folded: boolean) => void
  filled: boolean
  onFill: () => void
  onReport: (clear: boolean, cardId: string) => void // show that card's report in the details panel, letting the selection go when `clear`
}

export default function TablesPanel({ view, update, data, light, lists, visitor, folded, onFold, filled, onFill, onReport }: TablesPanelProps) {
  const { axes, context, layers, stepLabel } = data
  // Which network's pipes and hubs are shown: the selection's own; chosen by hand, it holds until the
  // selection changes; with neither, the clusters', as the charts put them first
  const [network, setNetwork] = useState<{ under: string; of: Network } | null>(null)
  const shownNetwork = network?.under === view.sel ? network.of : networkOf(lists.selection) ?? network?.of ?? 'clusters'
  const everyItem = useMemo(() => Object.keys(data.routes?.probe_assignments ?? {}), [data.routes])
  // The three views of the items that the table can cross, two at a time: the attention row's nodes
  // while the row is open, and then the pair is chosen by hand; folded, clusters against experts
  const [chosen, setChosen] = useState<CrossPair>(CROSS_PAIRS[0])
  const sides = { clusters: light.maps.assignments, experts: light.maps.experts, attention: light.maps.attention }
  const crossed = sides.attention ? chosen : CROSS_PAIRS[0]
  // a row's written name: its report's headline, a row node's from the row's lens
  const titleOf = (id: string) => (isAttentionSelection(id) ? data.attention.cards.titles?.get(toClusterId(id)) : data.cards.titles?.get(id))
  const { listSel, listSelection, pick, members, shownProbe, ownList, readList } = lists
  const narrowed = data.narrowing.kept !== null
  const routesJob = useJobRunner(() => undefined) // the lens event reads the routes again
  const labelValues = axes.axisValues.label ?? NO_VALUES
  const selectionName = nameOf(lists.selection)
  const target = context.details?.target_word
  const select = (sel: string) => update({ sel })
  const openReport = (on: string | null | undefined, clear: boolean) => on && (
    <button type="button" onClick={() => onReport(clear, on)} className="text-[11px] text-violet-700 hover:underline">
      {reportTitle(on, selectionName)} ▸
    </button>
  )
  const list = { targetWord: target, labelValues, gradient: axes.gradient, pickedId: shownProbe ?? undefined }
  const fromList = (id: string) => pick(id, listSel)
  const panels: Record<LowerTab, () => ReactNode> = {
    members: () => (
      <div className="space-y-1">
        {openReport(lists.reportIds[0], false)}
        {ownList && !readList
          ? <FilteredWordDisplay {...list} sentences={ownList} heading={`Members of ${nameOf(listSelection)}`} onPick={fromList} />
          : readList
          ? <FilteredWordDisplay {...list} sentences={readList} onPick={fromList}
              heading={listSelection && listSelection.kind !== 'probe'
                ? `Members of ${nameOf(listSelection)} at ${stepLabel.toLowerCase()} ${view.step}, read through the lens`
                : `${stepLabel} ${view.step}, read through the lens`} />
          : listSelection && listSelection.kind !== 'probe'
          ? <FilteredWordDisplay {...list} sentences={members.items} heading={`Members of ${nameOf(listSelection)}`}
              total={members.total} onLoadMore={members.loadMore} isLoading={members.loading} onPick={fromList} />
          : <FilteredWordDisplay {...list} sentences={data.listed} heading="Sentences" total={data.listedOf} onPick={id => pick(id, '')} />}
      </div>
    ),
    output: () => (
      <div className="space-y-1">
        {openReport(data.reported ? 'lens' : null, true)}
        <WindowAnalysis routeData={data.routes} labelValues={labelValues} gradient={axes.gradient}
          windowLabel={`Layer ${layers[layers.length - 1] ?? ''} → generated output`} />
      </div>
    ),
    routes: () => (
      <div className="space-y-2">
        <Segmented<Network> label="Network of" value={shownNetwork} onChange={of => setNetwork({ under: view.sel, of })}
          choices={[{ value: 'clusters', label: 'clusters', name: 'The network of latent space',
            title: 'The network of latent space: cluster pipelines, where they meet, and cluster hubs' },
          { value: 'experts', label: 'experts', name: 'The expert network',
            title: 'The expert network: expert pipelines, expert hubs and the experts involved in each designed value' }]} />
        {narrowed && whole(NETWORKS_WHOLE)}
        {shownNetwork === 'clusters' ? (
          <NetworkPanel state={data.network} axis={axes.input.axis} axisValues={axes.axisValues} gradient={axes.gradient}
            selected={view.sel} onSelect={select}
            report={data.reported ? openReport('network', !lists.reportIds.includes('network')) : undefined} />
        ) : (
          <RoutesPanel state={data.pipes} axis={axes.input.axis} axisValues={axes.axisValues} gradient={axes.gradient}
            selected={view.sel} onPipeline={id => update({ sel: view.sel === `pipe:${id}` ? '' : `pipe:${id}` })}
            onHub={(layer, expert) => update({ rank: 0, sel: `L${layer}E${expert}` })}
            onWorkOut={() => void routesJob.start(() => apiClient.workOutRoutes(view.session, view.lens))}
            working={routesJob.running || routesJob.starting} disabled={visitor || view.legacy}
            report={data.reported ? openReport('routes', !lists.reportIds.includes('routes')) : undefined} />
        )}
      </div>
    ),
    experts: () => (
      <div className="space-y-3">
        <CrossTable items={light.litList.length ? light.litList : everyItem} everyItem={everyItem}
          every={narrowed ? 'every item shown' : undefined}
          population={light.litList.length ? `the ${light.litList.length} item${light.litList.length === 1 ? '' : 's'} of ${selectionName || 'the selection'}`
            : narrowed ? 'every item shown' : 'every item'}
          pair={crossed} onPair={sides.attention ? setChosen : undefined} rows={sides[crossed.rows]} columns={sides[crossed.columns]}
          rank={view.rank || 1} layers={layers} startLayer={layerOf(lists.selection) ?? layers[data.first] ?? 0} under={view.sel}
          titleOf={titleOf} selected={view.sel} onSelect={select} />
        {narrowed && whole(FINGERPRINT_KEPT)}
        <FingerprintPanel session={view.session} lens={view.lens} legacy={view.legacy} axes={axes.axisValues}
          selectedNode={lists.clusterNode} involved={narrowed ? undefined : data.pipes.routes?.involved} follow offerEveryItem
          keep={narrowed ? formatKeep(data.narrowing.keep) : undefined} every={narrowed ? 'every item shown' : undefined} />
      </div>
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
