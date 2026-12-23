// What surrounds a lens on the page: the capture's sentences and target word, the lens described
// as a schema summary, and for a legacy schema its /analyze reports and written descriptions.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient } from '../api/client'
import { useShell } from '../components/shell/shellContext'
import type { ClusteringSchema, SessionDetailResponse } from '../types/api'
import type { LensSummary } from '../types/lens'
import { lensAsSchema } from '../utils/lensAsSchema'

export interface LensContext {
  details: SessionDetailResponse | null
  summary: ClusteringSchema | undefined
  lens?: LensSummary // a lens's own listing (not a legacy schema's): what has been worked out for it
  lenses: LensSummary[] // the capture's lenses, as listed with it (none for a legacy schema)
  reports: Record<string, string>
  descriptions: Record<string, string>
}

// The context, and a way to read the lens's listing again (after a job the page itself followed)
export type LensContextState = LensContext & { reload: () => void }

const NO_LENSES: LensSummary[] = []
const EMPTY: LensContext = { details: null, summary: undefined, lenses: NO_LENSES, reports: {}, descriptions: {} }

export function useLensContext(session: string, lens: string, legacy: boolean): LensContextState {
  const [context, setContext] = useState<LensContext>(EMPTY)
  const [reads, setReads] = useState(0)
  const { events } = useShell() // a lens change (validated, worked out, cut, saved) reads the listing again

  useEffect(() => {
    let current = true
    apiClient.getSessionDetails(session)
      .then(details => { if (current) setContext(c => ({ ...c, details })) })
      .catch(() => undefined) // the sentence list stays empty; the charts don't need it
    return () => { current = false }
  }, [session])

  useEffect(() => {
    let current = true
    if (legacy) {
      apiClient.getClusteringDetails(session, lens)
        .then(d => {
          if (current) setContext(c => ({ ...c, summary: d.meta, reports: d.reports ?? {}, descriptions: d.element_descriptions ?? {} }))
        })
        .catch(() => undefined)
    } else {
      apiClient.listLenses(session)
        .then(all => {
          const found = all.find(l => !l.legacy && l.name === lens)
          if (current) setContext(c => ({ ...c, summary: found ? lensAsSchema(found) : undefined, lens: found, lenses: all, reports: {}, descriptions: {} }))
        })
        .catch(() => undefined)
    }
    return () => { current = false }
  }, [session, lens, legacy, events.lensRevision, reads])

  const reload = useCallback(() => setReads(n => n + 1), [])
  return useMemo(() => ({ ...context, reload }), [context, reload])
}
