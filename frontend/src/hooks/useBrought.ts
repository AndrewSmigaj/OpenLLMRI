// A lens's record of what attention brought (LENS-56): for every item and layer, the four experts it
// has and the four it would have without its own attention, indexed for counting (utils/brought.ts).
// Read once for the lens in view and again when the lens changes (a build or a routes job finished).
// A legacy schema has none, and neither has a lens built before the record was, or without the
// model's files: `missing` says so, and the card says how to get it.
import { useEffect, useMemo, useState } from 'react'
import { apiClient, ApiError } from '../api/client'
import { useShell } from '../components/shell/shellContext'
import type { BroughtRecord } from '../types/brought'
import { indexBrought, type BroughtIndex } from '../utils/brought'

export interface BroughtState {
  index: BroughtIndex | null
  missing: boolean // not worked out for this lens
  error: string | null
}

interface Read { of: string; record: BroughtRecord | null; missing: boolean; error: string | null }

const NONE: BroughtState = { index: null, missing: false, error: null }

export function useBrought(session: string, lens: string, legacy: boolean): BroughtState {
  const { events } = useShell()
  const of = session && lens && !legacy ? `${session}/${lens}` : ''
  const [read, setRead] = useState<Read | null>(null)
  useEffect(() => {
    if (!of) return
    let current = true
    apiClient.getLensBrought(session, lens)
      .then(record => { if (current) setRead({ of, record, missing: false, error: null }) })
      .catch(err => {
        if (!current) return
        const missing = err instanceof ApiError && err.status === 404
        setRead({ of, record: null, missing, error: missing ? null : err instanceof Error ? err.message : String(err) })
      })
    return () => { current = false }
  }, [of, session, lens, events.lensRevision])
  // another lens's record is never counted for this one
  const own = read && read.of === of ? read : null
  const index = useMemo(() => (own?.record ? indexBrought(own.record) : null), [own])
  return useMemo(() => (own ? { index, missing: own.missing, error: own.error } : NONE), [own, index])
}
