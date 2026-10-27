// The body of a room that isn't built yet: it says so, says what builds it, and links to the view of
// today's app that does its job meanwhile (NOT_BUILT in utils/rooms.ts).
import { Link, useLocation } from 'react-router-dom'
import type { InstituteRoom } from '../../types/institute'
import { NOT_BUILT, viewSearch } from '../../utils/rooms'
import { Button } from '../controls'

export default function RoomPlaceholder({ room }: { room: InstituteRoom }) {
  const { search } = useLocation()
  const plan = room.opens ? NOT_BUILT[room.opens] : undefined
  return (
    <div className="p-4">
      <div className="max-w-xl space-y-2 rounded-control border border-dashed border-line bg-panel p-4 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">Placeholder</p>
        <p className="text-ink">
          This room isn't built yet{plan ? <>: it comes with {plan.when}</> : ''}.
        </p>
        {plan?.today && (
          <p className="flex flex-wrap items-center gap-2 text-ink-muted">
            Until then, {plan.today.name} does its job.
            <Button asChild look="main">
              <Link to={`${plan.today.path}${viewSearch(search)}`}>Open {plan.today.name}</Link>
            </Button>
          </p>
        )}
      </div>
    </div>
  )
}
