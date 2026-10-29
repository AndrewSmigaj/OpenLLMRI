// The people in a room, with their cards: a department's scientists on duty (MUD-38), and where the
// rest of them wait. A department room's page shows it above what the room's own step will build.
import { Link, useLocation } from 'react-router-dom'
import type { InstituteLayout, RosterReport } from '../../types/institute'
import { roomLocation } from '../../utils/rooms'
import { people, peopleIn } from '../../utils/roster'
import ResidentCard from './ResidentCard'

interface WorkingHereProps {
  layout: InstituteLayout
  roomId: string
  report: RosterReport | null
}

export default function WorkingHere({ layout, roomId, report }: WorkingHereProps) {
  const { search } = useLocation()
  const here = peopleIn(report, roomId)
  if (here.length === 0) return null
  const everyone = new Map(people(report).map(p => [p.id, p]))
  const storage = layout.rooms.find(r => r.opens === 'cold_storage')
  return (
    <section className="space-y-2 p-4 pb-0" aria-label="Working here">
      <div className="flex flex-wrap items-baseline gap-3">
        <h2 className="text-sm font-semibold text-ink">Working here</h2>
        {storage && (
          <Link className="text-xs text-focus underline" to={roomLocation(storage.id, search)}>
            The department's other scientists wait in the {storage.name.toLowerCase()}
          </Link>
        )}
      </div>
      <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]">
        {here.map(p => <ResidentCard key={p.id} person={p} others={everyone} />)}
      </div>
    </section>
  )
}
