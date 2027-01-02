// The labs' views (GET /api/institute/labs/<room id>), read once by the shell for every lab the layout
// holds: a lab's page opens its capture and lens from its preset, and a `show` stays in a lab whose
// capture it names. Like the layout, a preset that didn't load is asked for again when the event
// stream connects (`retry` changes).
import { useEffect, useMemo, useState } from 'react'
import { frameClient } from '../api/client'
import type { InstituteLayout, LabPresets } from '../types/institute'

export interface Labs {
  presets: LabPresets // by room id; a lab is missing until its preset has loaded
  failed: Record<string, string> // by room id: why a preset didn't load
}

export function useLabPresets(layout: InstituteLayout | null, retry: unknown): Labs {
  const [labs, setLabs] = useState<Labs>({ presets: {}, failed: {} })
  const wanted = useMemo(() => (layout?.rooms ?? []).filter(room => room.opens === 'lab').map(room => room.id), [layout])
  const missing = wanted.filter(id => !(id in labs.presets)).join(' ') // room ids hold no spaces
  useEffect(() => {
    if (!missing) return
    let current = true
    const asked = missing.split(' ').map(id => frameClient.getLabPreset(id)
      .then(preset => ({ id, preset, failed: '' }), error => ({ id, preset: null, failed: String(error) })))
    Promise.all(asked).then(answers => {
      if (!current) return
      setLabs(held => {
        const presets = { ...held.presets }
        const failed = { ...held.failed }
        for (const { id, preset, failed: why } of answers) {
          if (preset) { presets[id] = preset; delete failed[id] } else failed[id] = why
        }
        return { presets, failed }
      })
    })
    return () => { current = false }
  }, [missing, retry])
  return labs
}
