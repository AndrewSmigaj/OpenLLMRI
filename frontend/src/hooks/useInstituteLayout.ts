// The institute's layout (GET /api/institute/layout), read once by the shell for the map, the room
// pages, the top bar and the jump box. If the backend wasn't up, it is read again when the event
// stream connects (`retry` changes).
import { useEffect, useState } from 'react'
import { frameClient } from '../api/client'
import type { InstituteLayoutReport } from '../types/institute'

export interface Institute {
  report: InstituteLayoutReport | null // null until it has loaded
  failed: string // why it didn't load; '' otherwise
}

export function useInstituteLayout(retry: unknown): Institute {
  const [institute, setInstitute] = useState<Institute>({ report: null, failed: '' })
  const loaded = institute.report !== null
  useEffect(() => {
    if (loaded) return
    let current = true
    frameClient.getInstituteLayout()
      .then(report => { if (current) setInstitute({ report, failed: '' }) })
      .catch(error => { if (current) setInstitute({ report: null, failed: String(error) }) })
    return () => { current = false }
  }, [loaded, retry])
  return institute
}
