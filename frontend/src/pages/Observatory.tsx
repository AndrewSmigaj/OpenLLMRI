// The observatory's body (ROOM-3): a lens read across all its layers. The capture and the lens are
// chosen in the top bar, and kept in the address with the rest of the view. The room opens with the
// terminal folded, since its plots need the window's height (ROOM-33); walked into through the
// terminal, it leaves the terminal as it is, because it is in use.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiClient } from '../api/client'
import ReadingView from '../components/observatory/ReadingView'
import RoomHint from '../components/rooms/RoomHint'
import { useShell, type Arrival } from '../components/shell/shellContext'
import { useViewState } from '../hooks/useViewState'
import { workshopPath } from '../utils/rooms'

// The capture's mass-mean axes by name; null until its lenses are listed. An axis has no nodes to read
// across layers, and it can be the chosen lens on arriving from the lens workshop: knowing first
// keeps the reading view from asking for flows an axis doesn't have.
function useAxes(session: string): ReadonlySet<string> | null {
  const { events } = useShell() // a lens built since is listed again
  const [listed, setListed] = useState<{ session: string; axes: ReadonlySet<string> } | null>(null)
  useEffect(() => {
    if (!session) return
    let current = true
    const keep = (axes: ReadonlySet<string>) => { if (current) setListed({ session, axes }) }
    apiClient.listLenses(session)
      .then(found => keep(new Set(found.filter(l => !l.legacy && l.kind === 'mass_mean').map(l => l.name))))
      .catch(() => keep(new Set())) // not listed: the reading view says what it can't load
    return () => { current = false }
  }, [session, events.lensRevision])
  return listed?.session === session ? listed.axes : null
}

export default function Observatory() {
  const [view, update] = useViewState()
  const { room, foldTerminal, institute } = useShell()
  const { search, state } = useLocation()
  const walked = (state as Arrival | null)?.walked === true
  const axes = useAxes(view.session)
  const workshop = <Link className="text-focus underline" to={{ pathname: workshopPath(institute.report?.layout ?? null), search }}>the lens workshop</Link>
  // once, when the room opens: the terminal opened by hand afterwards stays open
  useEffect(() => { if (!walked) foldTerminal() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!view.session) return <RoomHint>Choose a capture in the top bar.</RoomHint>
  if (!view.lens) return <RoomHint>Choose a lens in the top bar, or build one in {workshop}.</RoomHint>
  if (!view.legacy) { // a legacy schema is never an axis
    if (!axes) return null // a moment: the capture's lenses are being listed
    if (axes.has(view.lens)) {
      return <RoomHint><span className="font-mono">{view.lens}</span> is a mass-mean axis: it has no nodes to read across
        layers. Its results are in {workshop}; choose a lens with nodes in the top bar to read here.</RoomHint>
    }
  }
  // A new capture or lens starts the room afresh (colours, selection data, trajectories)
  return <ReadingView key={`${view.session}|${view.lens}|${view.legacy}`} view={view} update={update}
    visitor={room?.role === 'visitor'} />
}
