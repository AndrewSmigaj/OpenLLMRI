// What every hover in the observatory says of a node or a route (ROOM-34): one summary for a bar
// and a band of the cluster chart and of the expert chart, and for a 3-D mark. It is built from what
// the page already holds: the flows, the written reports' headlines (a legacy schema's descriptions),
// and a cluster node's worked-out details. Output nodes and the weighted view of all four ranks keep
// the chart's own lines. A bar or a band of the attention row (APP-37) is summed up from the row's
// lens: its flows, its reports' headlines and its nodes' details. An expert bar says last how many of
// its items their own attention brought there (LENS-56). A node or a route of a lens of designed
// values, which has no reports to name it, is named by the values its items were answered with.
import { useCallback, useMemo } from 'react'
import { isOutputNode } from '../constants/outputNodes'
import type { RouteAnalysisResponse } from '../types/api'
import { asClusterSelection, isAttentionSelection, toClusterId } from '../utils/attentionRow'
import { broughtLine } from '../utils/brought'
import { cardIdFor } from '../utils/cardId'
import { linkKey } from '../utils/lighting'
import { nodeSummary, routeSummary } from '../utils/nodeSummary'
import { parseNodeId, parseSelection } from '../utils/selection'
import { valueName } from '../utils/valueNodes'
import type { ReadingData } from './useReadingData'
import type { ViewState } from './useViewState'

export type Describe = (kind: 'node' | 'link', id: string) => string[] | undefined

type Counted = { label_distribution?: Record<string, number>; category_distributions?: Record<string, Record<string, number>> }
const countsOf = (record: Counted) => ({ ...(record.label_distribution ? { label: record.label_distribution } : {}), ...record.category_distributions })

const indexOf = (routes: RouteAnalysisResponse | null) => ({
  nodes: new Map((routes?.nodes ?? []).map(node => [node.id, node])),
  links: new Map((routes?.links ?? []).map(link => [linkKey(link.source, link.target), link])),
  total: routes?.statistics.total_probes ?? 0,
})

export function useReadingSummaries(view: ViewState, data: ReadingData): Describe {
  const clusterRoutes = data.cluster.routes
  const expertRoutes = data.expert.routes
  const rowRoutes = data.attention.state?.routes ?? null
  const index = useMemo(() => ({ cluster: indexOf(clusterRoutes), expert: indexOf(expertRoutes), row: indexOf(rowRoutes) }),
    [clusterRoutes, expertRoutes, rowRoutes])
  const details = data.nodeDetails.details
  const rowDetails = data.attention.details.details
  const rowHeadlines = data.attention.cards.titles
  const descriptions = data.context.descriptions // a legacy schema's
  const headlines = data.cards.titles // a lens's written reports'
  const axis = data.axes.input.axis
  const rank = view.rank
  const of = data.narrowing.kept ? 'the items shown' : undefined // a narrowed view's shares are of what it holds
  const brought = data.brought.count
  const fitted = data.listing?.answers.values
  const rowFitted = data.attention.lens?.answers.values

  return useCallback((kind, id) => {
    const first = kind === 'node' ? id : id.split('>')[0]
    const inRow = isAttentionSelection(first) // read in the row's lens, where the node is a cluster
    const at = isOutputNode(first) ? null : parseNodeId(inRow ? toClusterId(first) : first)
    if (!at || (at.kind === 'expert' && rank === 0)) return undefined
    const chart = inRow ? index.row : index[at.kind]
    const card = cardIdFor(parseSelection(inRow ? asClusterSelection(id) : id), rank)
    const written = (card ? (inRow ? rowHeadlines : headlines)?.get(card) : undefined)
      || (inRow ? valueName(rowFitted, kind, asClusterSelection(id)) : valueName(fitted, kind, id))
    if (kind === 'node') {
      const record = chart.nodes.get(id)
      if (!record) return undefined
      const from = inRow ? rowDetails : details
      const worked = at.kind === 'cluster' && from && from.kind !== 'mass_mean' ? from.layers[String(at.layer)]?.nodes[String(at.index)] : undefined
      const lines = nodeSummary({
        id, count: record.token_count, total: chart.total, of, axis, counts: countsOf(record),
        tokens: worked?.logit_lens.distinctive.map(([token]) => token),
        description: written || (inRow ? undefined : descriptions[`${at.kind}-${at.index}-L${at.layer}`]),
      })
      const byAttention = at.kind === 'expert' ? broughtLine(brought(at.layer, at.index, rank)) : undefined
      return byAttention ? [...lines, byAttention] : lines
    }
    const link = chart.links.get(id)
    const source = link && chart.nodes.get(link.source)
    const target = link && chart.nodes.get(link.target)
    if (!link || !source || !target || isOutputNode(link.target)) return undefined
    return routeSummary({
      source: link.source, target: link.target, count: link.value, sourceCount: source.token_count, targetCount: target.token_count,
      axis, counts: countsOf(link), description: written || (inRow ? undefined : descriptions[`route-${link.route_signature}`]),
    })
  }, [index, details, rowDetails, descriptions, headlines, rowHeadlines, axis, rank, of, brought, fitted, rowFitted])
}
