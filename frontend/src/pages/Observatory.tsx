// The observatory's body (ROOM-3): a lens read across all its layers. The capture and the lens are
// chosen in the top bar, and kept in the address with the rest of the view. The room opens with the
// terminal folded, since its plots need the window's height (ROOM-33); walked into through the
// terminal, it leaves the terminal as it is, because it is in use.
import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import ReadingView from '../components/observatory/ReadingView'
import { useShell, type Arrival } from '../components/shell/shellContext'
import { useViewState } from '../hooks/useViewState'

function Hint({ children }: { children: ReactNode }) {
  return <p className="m-4 rounded-control border border-line bg-panel p-3 text-xs text-ink-muted">{children}</p>
}

export default function Observatory() {
  const [view, update] = useViewState()
  const { room, foldTerminal } = useShell()
  const walked = (useLocation().state as Arrival | null)?.walked === true
  // once, when the room opens: the terminal opened by hand afterwards stays open
  useEffect(() => { if (!walked) foldTerminal() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  if (!view.session) return <Hint>Choose a capture in the top bar.</Hint>
  if (!view.lens) return <Hint>Choose a lens in the top bar, or build one in Build.</Hint>
  // A new capture or lens starts the room afresh (colours, selection data, trajectories)
  return <ReadingView key={`${view.session}|${view.lens}|${view.legacy}`} view={view} update={update}
    visitor={room?.role === 'visitor'} />
}
