// LLM cards on a lens's current version. `useCardList` reads which cards exist, with their
// headlines (once per lens, and again after a job writes some); `useCard` reads one of them, and
// only when the list has it, so nothing is asked for that isn't there. A lens the backend writes no
// cards on (one fitted on the designed values) answers the list with its reason, kept as `refused`
// for a panel that was given only the lens's name and so could not ask the lens first.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient, ApiError } from '../api/client'
import { useShell } from '../components/shell/shellContext'
import type { Card } from '../types/cards'

export function useCardList(session: string, lens: string, enabled: boolean) {
  const [titles, setTitles] = useState<Map<string, string> | undefined>(undefined) // by card id
  const [refused, setRefused] = useState<string | null>(null) // the backend's reason for writing no cards on this lens
  const [reads, setReads] = useState(0)
  const { events } = useShell() // reports written by any job (the app's, Claude Code's) show up
  useEffect(() => {
    setTitles(undefined)
    setRefused(null)
    if (!enabled || !session || !lens) return
    let current = true
    apiClient.listCards(session, lens)
      .then(found => { if (current) setTitles(new Map(found.cards.map(c => [c.card_id, c.title ?? '']))) })
      .catch(err => {
        if (!current) return
        setTitles(new Map())
        setRefused(err instanceof ApiError && err.status === 400 ? err.message : null)
      })
    return () => { current = false }
  }, [session, lens, enabled, reads, events.lensRevision])
  const reload = useCallback(() => setReads(n => n + 1), [])
  const ids = useMemo(() => titles && new Set(titles.keys()), [titles])
  return { ids, titles, refused, reload }
}

// `listed`: whether the card exists (undefined while the list loads)
export function useCard(session: string, lens: string, cardId: string, listed: boolean | undefined) {
  const [card, setCard] = useState<Card | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reads, setReads] = useState(0)
  const { events } = useShell() // a card rewritten by any job shows its new text
  useEffect(() => {
    setCard(null)
    setError(null)
    if (!listed) return
    let current = true
    apiClient.getCard(session, lens, cardId)
      .then(found => { if (current) setCard(found) })
      .catch(err => { if (current) setError(err instanceof Error ? err.message : String(err)) })
    return () => { current = false }
  }, [session, lens, cardId, listed, reads, events.lensRevision])
  const reload = useCallback(() => setReads(n => n + 1), [])
  return { card, missing: listed === false, error, reload }
}
