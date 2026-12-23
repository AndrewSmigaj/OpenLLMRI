// What every hover in the observatory says of a node or a route (ROOM-34): one summary for a bar
// and a band of the cluster chart and of the expert chart, and for a 3-D mark. It is built from what
// the page already holds: the flows, the written reports' headlines (a legacy schema's descriptions),
// and a cluster node's worked-out details. Output nodes and the weighted view of all four ranks keep
// the chart's own lines.
import { useCallback, useMemo } from 'react'
import { isOutputNode } from '../constants/outputNodes'
import type { RouteAnalysisResponse } from '../types/api'
import { cardIdFor } from '../utils/cardId'
import { linkKey } from '../utils/lighting'
import { nodeSummary, routeSummary } from '../utils/nodeSummary'
import { parseNodeId, parseSelection } from '../utils/selection'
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
  const index = useMemo(() => ({ cluster: indexOf(clusterRoutes), expert: indexOf(expertRoutes) }), [clusterRoutes, expertRoutes])
  const details = data.nodeDetails.details
  const descriptions = data.context.descriptions // a legacy schema's
  const headlines = data.cards.titles // a lens's written reports'
  const axis = data.axes.input.axis
  const rank = view.rank
  const of = data.narrowing.kept ? 'the items shown' : undefined // a narrowed view's shares are of what it holds

  return useCallback((kind, id) => {
    const first = kind === 'node' ? id : id.split('>')[0]
    const at = isOutputNode(first) ? null : parseNodeId(first)
    if (!at || (at.kind === 'expert' && rank === 0)) return undefined
    const chart = index[at.kind]
    const card = cardIdFor(parseSelection(id), rank)
    const written = card ? headlines?.get(card) : undefined
    if (kind === 'node') {
      const record = chart.nodes.get(id)
      if (!record) return undefined
      const worked = at.kind === 'cluster' && details?.kind === 'umap' ? details.layers[String(at.layer)]?.nodes[String(at.index)] : undefined
      return nodeSummary({
        id, count: record.token_count, total: chart.total, of, axis, counts: countsOf(record),
        tokens: worked?.logit_lens.distinctive.map(([token]) => token),
        description: written || descriptions[`${at.kind}-${at.index}-L${at.layer}`],
      })
    }
    const link = chart.links.get(id)
    const source = link && chart.nodes.get(link.source)
    const target = link && chart.nodes.get(link.target)
    if (!link || !source || !target || isOutputNode(link.target)) return undefined
    return routeSummary({
      source: link.source, target: link.target, count: link.value, sourceCount: source.token_count, targetCount: target.token_count,
      axis, counts: countsOf(link), description: written || descriptions[`route-${link.route_signature}`],
    })
  }, [index, details, descriptions, headlines, axis, rank, of])
}
