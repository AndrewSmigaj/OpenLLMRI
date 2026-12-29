// The people in a room, with their cards: a department's scientists on duty (MUD-38), and where the
// rest of them wait. On a department's page it is a band that folds to its title line (ROOM-12),
// which names each one by the view's label and the name; opened, it shows the cards whole. A room
// that passes no `fold` shows the cards as they are, and nothing when nobody is there.
import { Link, useLocation } from 'react-router-dom'
import type { InstituteLayout, RosterReport } from '../../types/institute'
import { roomLocation } from '../../utils/rooms'
import { people, peopleIn, personLabel, personName } from '../../utils/roster'
import ResidentCard from './ResidentCard'

interface WorkingHereProps {
  layout: InstituteLayout
  roomId: string
  report: RosterReport | null
  fold?: { open: boolean; onChange: (open: boolean) => void } // a department's page: the cards fold away
}

const CARDS = 'grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]'

export default function WorkingHere({ layout, roomId, report, fold }: WorkingHereProps) {
  const { search } = useLocation()
  const here = peopleIn(report, roomId)
  if (here.length === 0 && !fold) return null
  const everyone = new Map(people(report).map(p => [p.id, p]))
  const storage = layout.rooms.find(r => r.opens === 'cold_storage')
  const others = storage && here.length > 0 && (
    <Link className="text-xs text-focus underline" to={roomLocation(storage.id, search)}>
      The department's other scientists wait in the {storage.name.toLowerCase()}
    </Link>
  )
  const cards = <div className={CARDS}>{here.map(p => <ResidentCard key={p.id} person={p} others={everyone} />)}</div>

  if (!fold) {
    return (
      <section className="space-y-2 p-4 pb-0" aria-label="Working here">
        <div className="flex flex-wrap items-baseline gap-3">
          <h2 className="text-sm font-semibold text-ink">Working here</h2>
          {others}
        </div>
        {cards}
      </section>
    )
  }
  return (
    <section className="shrink-0 border-b border-line bg-panel" aria-label="Working here">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-4 py-2">
        <h2 className="text-sm font-semibold text-ink">
          <button type="button" aria-expanded={fold.open} disabled={here.length === 0} onClick={() => fold.onChange(!fold.open)}
            className="flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-focus"
            title={here.length ? (fold.open ? 'Fold the cards away' : 'Show their cards') : undefined}>
            {here.length > 0 && <span aria-hidden className={`text-ink-faint transition-transform ${fold.open ? 'rotate-90' : ''}`}>▸</span>}
            Working here ({here.length})
          </button>
        </h2>
        {here.length === 0 && <p className="text-xs text-ink-muted">No one is on duty here yet.</p>}
        {here.length > 0 && !fold.open && (
          <ul className="flex min-w-0 flex-wrap gap-x-4 gap-y-0.5 text-xs" aria-label="On duty">
            {here.map(p => (
              <li key={p.id}>
                <span className="font-medium text-accent">{personLabel(p)}</span> <span className="text-ink-muted">{personName(p)}</span>
              </li>
            ))}
          </ul>
        )}
        <span className="flex-1" />
        {others}
      </div>
      {fold.open && here.length > 0 && <div className="px-4 pb-4">{cards}</div>}
    </section>
  )
}
