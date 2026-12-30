// The body of a room that isn't built yet: what the place is like (its description, when it has one),
// that it isn't built, and what builds it (NOT_BUILT in utils/rooms.ts).
import type { InstituteRoom } from '../../types/institute'
import { NOT_BUILT } from '../../utils/rooms'

export default function RoomPlaceholder({ room }: { room: InstituteRoom }) {
  const plan = room.opens ? NOT_BUILT[room.opens] : undefined
  return (
    <div className="space-y-3 p-4 text-sm">
      {room.description && <p className="max-w-xl text-ink">{room.description}</p>}
      <div className="max-w-xl space-y-2 rounded-control border border-dashed border-line bg-panel p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Placeholder</p>
        <p className="text-ink">
          This room isn't built yet{plan ? <>: it comes with {plan.when}</> : ''}.
        </p>
      </div>
    </div>
  )
}
