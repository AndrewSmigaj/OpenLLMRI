// The institute's roster (GET /api/institute/roster): the AI scientists, the guests and the greeter,
// with where each one stands. Read once by the shell, like the layout, and again when the event stream
// connects if the backend wasn't up (`retry` changes).
import { useEffect, useState } from 'react'
import { frameClient } from '../api/client'
import type { RosterReport } from '../types/institute'

export interface InstituteRoster {
  report: RosterReport | null // null until it has loaded
  failed: string // why it didn't load; '' otherwise
}

export function useInstituteRoster(retry: unknown): InstituteRoster {
  const [roster, setRoster] = useState<InstituteRoster>({ report: null, failed: '' })
  const loaded = roster.report !== null
  useEffect(() => {
    if (loaded) return
    let current = true
    frameClient.getInstituteRoster()
      .then(report => { if (current) setRoster({ report, failed: '' }) })
      .catch(error => { if (current) setRoster({ report: null, failed: String(error) }) })
    return () => { current = false }
  }, [loaded, retry])
  return roster
}
