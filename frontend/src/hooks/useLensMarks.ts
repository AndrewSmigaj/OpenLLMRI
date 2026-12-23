// Where a validated UMAP lens and raw space disagree: each cluster node holding items whose
// co-members differ in the best raw grouping, with how many. Nothing for legacy schemas or lenses
// not yet validated (`validated` comes from the lens's listing; undefined while it loads). Given the
// kept items of a narrowed view with their nodes, the nodes are counted again for those items alone.
import { useEffect, useMemo, useState } from 'react'
import { apiClient } from '../api/client'
import type { LensMarks } from '../types/lens'
import { narrowMarks } from '../utils/narrowing'

interface Narrowed {
  kept: ReadonlySet<string>
  assignments: Record<string, Record<string, number>>
}

export function useLensMarks(session: string, lens: string, legacy: boolean, validated: boolean | undefined,
                             narrowed?: Narrowed | null): Record<string, number> | undefined {
  const [marks, setMarks] = useState<LensMarks | undefined>(undefined)
  useEffect(() => {
    if (legacy || !session || !lens || !validated) { setMarks(undefined); return }
    let current = true
    apiClient.getLensMarks(session, lens)
      .then(found => { if (current) setMarks(found) })
      .catch(() => { if (current) setMarks(undefined) }) // not validated yet
    return () => { current = false }
  }, [session, lens, legacy, validated])
  return useMemo(() => {
    if (!marks) return undefined
    if (narrowed) return narrowMarks(marks, narrowed.kept, narrowed.assignments)
    return Object.assign({}, ...Object.values(marks.layers).map(layer => layer.nodes)) as Record<string, number>
  }, [marks, narrowed])
}
