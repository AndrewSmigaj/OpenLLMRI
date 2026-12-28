// The k profile where k is set (ROOM-38; DESIGN.md C3): the validation's layers × k grid of held-out
// AMI on the label, with the k being set marked at every layer beside the held-out best and the
// build's suggestions. A click on a cell sets that layer's k. Drawn from utils/kProfile.ts, as the
// validation panel's own profile is.
import { useMemo } from 'react'
import { useEChart } from '../../hooks/useEChart'
import type { KSuggestion, Validation } from '../../types/lens'
import { K_PROFILE_HEIGHT, cellAt, kProfileOption, measuresFor } from '../../utils/kProfile'

interface KProfileChartProps {
  validation: Validation
  suggestions: Record<string, KSuggestion>
  best: Record<string, number> // the held-out best k by layer
  own: number[] // the k being set, by layer index
  edited: boolean // the k differ from the version's
  levels: boolean // the lens's grouping has a tree, so its levels are among the marks
  onPick?: (layer: number, k: number) => void // a cell was clicked
}

const AXIS = 'label'
const MEASURE = 'ami' // the held-out best is chosen by it, so the grid shows what that choice saw

export default function KProfileChart({ validation, suggestions, best, own, edited, levels, onPick }: KProfileChartProps) {
  const option = useMemo(() => {
    const measure = measuresFor(validation, AXIS).find(m => m.id === MEASURE)
    return measure ? kProfileOption({ validation, measure, own, best, suggestions, levels, ownName: edited ? 'the k set here' : undefined }) : null
  }, [validation, suggestions, best, own, edited, levels])
  const box = useEChart(option, {
    onClick: params => {
      const cell = cellAt(validation, params.value)
      if (cell) onPick?.(cell.layer, cell.k)
    },
  })
  return <div ref={box} role="img" aria-label="The k profile: held-out AMI at every layer and k, with the k set here marked"
    style={{ height: K_PROFILE_HEIGHT }} className={onPick ? 'cursor-pointer' : ''} />
}
