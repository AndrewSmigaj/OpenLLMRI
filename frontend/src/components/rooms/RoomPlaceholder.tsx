// The body of a room that isn't built yet: it says so, and says what builds it (NOT_BUILT in
// utils/rooms.ts).
import type { InstituteRoom } from '../../types/institute'
import { NOT_BUILT } from '../../utils/rooms'

export default function RoomPlaceholder({ room }: { room: InstituteRoom }) {
  const plan = room.opens ? NOT_BUILT[room.opens] : undefined
  return (
    <div className="p-4">
      <div className="max-w-xl space-y-2 rounded-control border border-dashed border-line bg-panel p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Placeholder</p>
        <p className="text-ink">
          This room isn't built yet{plan ? <>: it comes with {plan.when}</> : ''}.
        </p>
      </div>
    </div>
  )
}
