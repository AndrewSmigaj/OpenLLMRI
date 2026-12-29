// A lens read across all its layers, or the line that says why there is nothing to read yet: the body
// the observatory's page and a lab's page share (ROOM-3, ROOM-21), so the two can't drift. The capture
// and the lens are the top bar's, kept in the address with the rest of the view.
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { UpdateView, ViewState } from '../../hooks/useViewState'
import { workshopPath } from '../../utils/rooms'
import RoomHint from '../rooms/RoomHint'
import { useShell } from '../shell/shellContext'
import ReadingView from './ReadingView'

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
      .then(found => keep(new Set(found.filter(l => !l.legacy && l.answers.position).map(l => l.name))))
      .catch(() => keep(new Set())) // not listed: the reading view says what it can't load
    return () => { current = false }
  }, [session, events.lensRevision])
  return listed?.session === session ? listed.axes : null
}

export default function LensReading({ view, update }: { view: ViewState; update: UpdateView }) {
  const { room, institute } = useShell()
  const { search } = useLocation()
  const axes = useAxes(view.session)
  const workshop = <Link className="text-focus underline" to={{ pathname: workshopPath(institute.report?.layout ?? null), search }}>the lens workshop</Link>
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
