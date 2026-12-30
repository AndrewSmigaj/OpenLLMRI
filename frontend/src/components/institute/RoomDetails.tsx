// A room chosen on the map: what it is for, what the place is like (its description, when it has one),
// the way in when it has a page, the rooms its doors open onto, its notes and who is in it (from the
// roster).
import type { InstituteLayout, InstituteRoom } from '../../types/institute'
import { APP_ROOM_NAMES, hasPage } from '../../utils/rooms'
import { personLine, type Person } from '../../utils/roster'
import { Button } from '../controls'

const LISTED = 6 // the most names listed; a fuller room says how many more

interface RoomDetailsProps {
  layout: InstituteLayout
  room: InstituteRoom | null
  here: Person[] // who stands in the chosen room
  enter: (room: InstituteRoom) => void
}

export default function RoomDetails({ layout, room, here, enter }: RoomDetailsProps) {
  if (!room) {
    return (
      <p className="text-sm text-ink-muted">
        Choose a room to see what it is for, where its doors lead and who is in it; a double click goes in.
      </p>
    )
  }
  const name = (id: string) => layout.rooms.find(r => r.id === id)?.name ?? id
  const department = layout.departments.find(d => d.id === room.department)
  const doors = layout.doors.flatMap(([a, b]) => (a === room.id ? [b] : b === room.id ? [a] : []))
  return (
    <div className="space-y-3 text-sm">
      <div>
        <h2 className="text-base font-semibold text-ink">{room.name}</h2>
        {department && <p className="text-xs text-ink-muted">{department.name}</p>}
      </div>
      <p className="text-ink">{room.summary}</p>
      {room.description && <p className="text-ink-muted">{room.description}</p>}
      {!room.corridor && (
        <p className="text-ink-muted">
          {room.opens ? <>Opens {APP_ROOM_NAMES[room.opens]} in the app.</> : 'In the MUD only: it opens no room in the app.'}
        </p>
      )}
      {hasPage(room) && <Button look="main" size="sm" onClick={() => enter(room)}>Go in</Button>}
      {[...room.notes, ...(room.stairs ? [room.stairs] : [])].map(note =>
        <p key={note} className="text-ink-muted">{note}</p>)}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Doors to</h3>
        <ul className="mt-1 space-y-0.5">
          {room.id === layout.entrance && <li>outside (the front door)</li>}
          {doors.map(id => <li key={id}>{name(id)}</li>)}
        </ul>
      </div>
      {here.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Who is here</h3>
          <ul className="mt-1 space-y-0.5">
            {here.slice(0, LISTED).map(p => <li key={p.id}>{personLine(p)}</li>)}
            {here.length > LISTED && <li className="text-ink-muted">and {here.length - LISTED} more; go in to read their cards</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
