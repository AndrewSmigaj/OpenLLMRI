// A capture's lenses with what its forms need: the capture's own options (labels, sources, layers)
// and the backend's methods and defaults. Kept current: the lenses are read again when a lens changes
// anywhere (the shell's event stream) and when the page asks, after a job it followed itself.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiClient } from '../api/client'
import { useShell } from '../components/shell/shellContext'
import type { LensMethods, LensOptions, LensSummary } from '../types/lens'

export interface CaptureLenses {
  lenses: LensSummary[] | null // null while they load
  options: LensOptions | null
  methods: LensMethods | null
  problem: string // why the options or the methods didn't load, or ''
  reload: () => void
}

const told = (error: unknown) => (error instanceof Error ? error.message : String(error))

export function useCaptureLenses(session: string): CaptureLenses {
  const { events } = useShell()
  const [lenses, setLenses] = useState<LensSummary[] | null>(null)
  const [options, setOptions] = useState<LensOptions | null>(null)
  const [methods, setMethods] = useState<LensMethods | null>(null)
  const [problem, setProblem] = useState('')
  const [reads, setReads] = useState(0)

  useEffect(() => {
    let current = true
    apiClient.getLensMethods()
      .then(found => { if (current) setMethods(found) })
      .catch(error => { if (current) setProblem(told(error)) })
    return () => { current = false }
  }, [])

  useEffect(() => {
    setOptions(null)
    setLenses(null)
    if (!session) return
    let current = true
    apiClient.getLensOptions(session)
      .then(found => { if (current) setOptions(found) })
      .catch(error => { if (current) setProblem(told(error)) })
    return () => { current = false }
  }, [session])

  useEffect(() => {
    if (!session) return
    let current = true
    apiClient.listLenses(session)
      .then(found => { if (current) setLenses(found) })
      .catch(() => { if (current) setLenses([]) })
    return () => { current = false }
  }, [session, events.lensRevision, reads])

  const reload = useCallback(() => setReads(n => n + 1), [])
  return useMemo(() => ({ lenses, options, methods, problem, reload }), [lenses, options, methods, problem, reload])
}
