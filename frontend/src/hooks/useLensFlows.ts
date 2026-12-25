// A lens's flows over every layer (its clusters, or the experts at one rank), in the route shape
// the charts, cards and contingency table read. Legacy schemas come through the same endpoints.
// With `keep`, the choice of a narrowed view (APP-38), the backend counts them for the kept items.
import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import type { RouteAnalysisResponse } from '../types/api'
import type { LensFlows } from '../types/lens'
import { flowsToRoutes } from '../utils/flowsToRoutes'

export interface LensFlowsState {
  flows: LensFlows | null
  routes: RouteAnalysisResponse | null
  loading: boolean
  error: string | null
  note?: string // why there are no flows to draw, when that is on purpose (a narrowed view)
}

const EMPTY: LensFlowsState = { flows: null, routes: null, loading: false, error: null }

// `outputAxes` groups the output column by those output axes (the output colour and blend axes).
// `keep` is a narrowed view's choice as the address writes it; '' asks for every item.
export function useLensFlows(session: string, lens: string, legacy: boolean, kind: 'cluster' | 'expert',
                             rank = 1, outputAxes: string[] = [], keep = ''): LensFlowsState {
  const [state, setState] = useState<LensFlowsState>(EMPTY)
  const rankKey = kind === 'expert' ? rank : 0 // cluster flows don't depend on the rank
  const axesKey = outputAxes.join(',')

  useEffect(() => {
    if (!session || !lens) {
      setState(EMPTY)
      return
    }
    let current = true
    setState(s => ({ ...s, loading: true, error: null }))
    const grouped = axesKey ? axesKey.split(',') : []
    const request = kind === 'cluster'
      ? apiClient.getLensFlows(session, lens, legacy, grouped, keep)
      : apiClient.getLensExpertFlows(session, lens, legacy, rankKey, grouped, keep)
    request
      .then(flows => {
        if (current) setState({ flows, routes: flowsToRoutes(flows, session), loading: false, error: null })
      })
      .catch(err => {
        if (current) setState({ ...EMPTY, error: err instanceof Error ? err.message : String(err) })
      })
    return () => { current = false }
  }, [session, lens, legacy, kind, rankKey, axesKey, keep])

  return state
}
