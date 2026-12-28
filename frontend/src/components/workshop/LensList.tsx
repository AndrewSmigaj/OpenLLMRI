// The lens workshop's list (ROOM-38): the capture's lenses in groups by approach (lenses with nodes,
// mass-mean axes, legacy schemas), each with one line saying where it stands; a lens with nodes has its
// kind (its reduction and grouping) beside its name, where a long name gives way and the kind stays whole.
// Choosing one puts it on the bench; it is the same chosen lens as the top bar's, kept in the address.
import type { LensSummary } from '../../types/lens'
import { groupLenses, listKind, listLine } from '../../utils/workshopPanels'

interface LensListProps {
  lenses: LensSummary[] | null // null while they load
  chosen: LensSummary | null
  onChoose: (lens: LensSummary) => void
  disabled?: boolean // a visitor is shown a lens; they don't choose one
}

export default function LensList({ lenses, chosen, onChoose, disabled = false }: LensListProps) {
  if (lenses === null) return <p className="p-3 text-xs text-ink-muted">Loading the lenses…</p>
  if (lenses.length === 0) return <p className="p-3 text-xs text-ink-muted">No lenses on this capture yet.</p>
  return (
    <nav aria-label="The capture's lenses" className="min-h-0 flex-1 space-y-3 overflow-auto p-2">
      {groupLenses(lenses).map(group => (
        <section key={group.approach} aria-label={group.title}>
          <h2 className="px-1 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{group.title} ({group.lenses.length})</h2>
          <ul className="mt-1 space-y-0.5">
            {group.lenses.map(lens => {
              const current = chosen !== null && chosen.name === lens.name && !!chosen.legacy === !!lens.legacy
              const kind = listKind(lens)
              return (
                <li key={lens.name}>
                  <button type="button" onClick={() => onChoose(lens)} disabled={disabled} aria-current={current ? 'true' : undefined}
                    className={`block w-full rounded-control border-l-2 px-2 py-1 text-left disabled:cursor-default focus-visible:outline-2
                      focus-visible:-outline-offset-2 focus-visible:outline-focus ${current
                        ? 'border-accent bg-accent-soft' : 'border-transparent hover:bg-line-soft'}`}>
                    <span className="flex items-baseline gap-2">
                      <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink" title={lens.name}>{lens.name}</span>
                      {kind && <span data-kind className="shrink-0 text-[10px] text-ink-muted">{kind}</span>}
                    </span>
                    <span className="block truncate text-[11px] text-ink-muted" title={listLine(lens)}>{listLine(lens)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </nav>
  )
}
