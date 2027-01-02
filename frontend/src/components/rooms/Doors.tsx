// A room's doors (ROOM-48): every room on the other side of one, as a link to its page. A room
// without a page is a link too: its page says what the place is and lists its own doors, so the
// building can be walked by doors alone. A door does what choosing a room anywhere does: the capture
// and the lens chosen go along, and the character in the MUD walks there (pages/MUDApp.tsx). The
// entrance's door to outside leads to no room, so it is words.
import { Link, useLocation } from 'react-router-dom'
import type { InstituteLayout, InstituteRoom } from '../../types/institute'
import { accentOf } from '../../theme/accents'
import { doorsOf, roomLocation } from '../../utils/rooms'

interface DoorsProps {
  layout: InstituteLayout
  room: InstituteRoom
  look?: 'row' | 'list' // along one line, or a door to a line (a box, a menu)
}

export default function Doors({ layout, room, look = 'row' }: DoorsProps) {
  const { search } = useLocation()
  return (
    <ul aria-label="Doors" className={look === 'row' ? 'flex flex-wrap items-baseline gap-x-3 gap-y-0.5' : 'space-y-0.5'}>
      {room.id === layout.entrance && <li>outside (the front door)</li>}
      {doorsOf(layout, room.id).map(door => (
        <li key={door.id} className="flex items-baseline gap-1.5">
          <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: accentOf(door, layout).strong }} />
          <Link className="text-focus underline" to={roomLocation(door.id, search)} title={door.summary}>{door.name}</Link>
        </li>
      ))}
    </ul>
  )
}

// The doors on a line of their own after the word "Doors": how a room's page shows them
export function DoorsLine({ layout, room }: Pick<DoorsProps, 'layout' | 'room'>) {
  return (
    <div className="flex items-baseline gap-2 text-xs">
      <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">Doors</span>
      <Doors layout={layout} room={room} />
    </div>
  )
}
