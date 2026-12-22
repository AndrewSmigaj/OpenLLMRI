// The network of latent space of a lens's version (DESIGN.md C7, E8): its cluster pipelines, hubs
// and meetings, each pipeline read against the expert pipelines. The backend works it out when
// asked; it is read again when the lens changes (a new version, a routes job finished).
import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'
import { useShell } from '../components/shell/shellContext'
import type { LensNetwork } from '../types/network'

export interface NetworkState {
  network: LensNetwork | null
  error: string | null
}

export function useLensNetwork(session: string, lens: string, legacy: boolean, version: string | undefined): NetworkState {
  const { events } = useShell()
  const [state, setState] = useState<NetworkState>({ network: null, error: null })
  useEffect(() => {
    if (!session || !lens) return
    let current = true
    apiClient.getLensNetwork(session, lens, legacy, version)
      .then(network => { if (current) setState({ network, error: null }) })
      .catch(err => { if (current) setState({ network: null, error: err instanceof Error ? err.message : String(err) }) })
    return () => { current = false }
  }, [session, lens, legacy, version, events.lensRevision])
  return state
}
