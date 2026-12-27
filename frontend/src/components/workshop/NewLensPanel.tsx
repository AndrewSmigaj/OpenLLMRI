// The workshop's new-lens panel (ROOM-38, LENS-60): one panel for every approach to a lens, with a
// switch at its head, so one approach's form is in view at a time and none is set aside. Nodes per
// layer is the build form (also where "Rebuild with…" lands, filled in from a lens), with its
// one-layer preview; one mass-mean axis is its own form.
import { FoldingPanel, Segmented } from '../controls'
import type { CaptureLenses } from '../../hooks/useCaptureLenses'
import type { LensSummary } from '../../types/lens'
import type { LensFormStart } from '../../utils/lensForm'
import { canHaveAxis } from '../../utils/massMeanForm'
import BuildPanel from './BuildPanel'
import MassMeanPanel from './MassMeanPanel'

export type NewLensApproach = 'nodes' | 'axis'

interface NewLensPanelProps {
  session: string
  capture: CaptureLenses
  approach: NewLensApproach | null // null while the panel is folded
  onApproach: (approach: NewLensApproach | null) => void
  rebuildFrom: LensSummary | null // the lens the build form starts from
  onClearRebuild: () => void
  visitor: boolean
  previewing: boolean // the build form's one-layer preview is open
  onPreviewing: (on: boolean) => void
  onBuilt: (name: string) => void // a lens with nodes has been built
  onAxisBuilt: (name: string) => void // a mass-mean axis has been built
}

const APPROACHES = [
  { value: 'nodes' as const, label: 'Nodes per layer', title: 'A reduction and a grouping at every layer: each item belongs to a node, and items flow between nodes' },
  { value: 'axis' as const, label: 'One mass-mean axis', title: "One designed contrast: each item's position between two labels, at every layer" },
]

// The build form's start from a lens: its settings, k, site, filters and held-out families
const startFrom = (lens: LensSummary): LensFormStart => ({
  from: lens.name, settings: lens.settings, k_per_layer: lens.k_per_layer ?? null,
  site: lens.site ?? { source: 'residual_stream', token_position: 1 },
  filters: lens.filters ?? {}, holdout: lens.holdout ?? null,
})

export default function NewLensPanel({ session, capture, approach, onApproach, rebuildFrom, onClearRebuild, visitor, previewing,
                                       onPreviewing, onBuilt, onAxisBuilt }: NewLensPanelProps) {
  const { lenses, options, methods, problem } = capture
  const taken = (lenses ?? []).map(lens => lens.name)
  const title = <>New lens{rebuildFrom && approach === 'nodes' &&
    <span className="font-normal text-ink-muted">from <span className="font-mono">{rebuildFrom.name}</span></span>}</>
  return (
    <FoldingPanel title={title} open={approach !== null} onOpenChange={on => onApproach(on ? 'nodes' : null)}>
      <div className="space-y-2">
        <Segmented label="Approach" value={approach} choices={APPROACHES} onChange={onApproach} />
        {problem && <p className="text-xs text-danger">{problem}</p>}
        {!options || !methods ? !problem && <p className="text-xs text-ink-muted">Reading the capture…</p>
          : approach === 'nodes'
            ? <BuildPanel key={`${session}:${rebuildFrom?.name ?? ''}`} session={session} options={options} methods={methods}
                disabled={visitor} start={rebuildFrom && startFrom(rebuildFrom)} onClearStart={onClearRebuild}
                takenNames={taken} onBuilt={onBuilt} previewing={previewing} onPreviewing={onPreviewing} />
            : canHaveAxis(options)
              ? <MassMeanPanel key={session} session={session} options={options} disabled={visitor} takenNames={taken}
                  onBuilt={onAxisBuilt} />
              : <p className="text-xs text-ink-muted">A mass-mean axis runs between two labels, and this capture's items have fewer than two.</p>}
      </div>
    </FoldingPanel>
  )
}
