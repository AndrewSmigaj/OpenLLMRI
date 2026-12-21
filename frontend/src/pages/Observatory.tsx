// The observatory's body (ROOM-3): a lens read across all its layers. The capture and the lens are
// chosen in the top bar, and kept in the address with the rest of the view.
import type { ReactNode } from 'react'
import ReadingView from '../components/observatory/ReadingView'
import { useShell } from '../components/shell/shellContext'
import { useViewState } from '../hooks/useViewState'

function Hint({ children }: { children: ReactNode }) {
  return <p className="m-4 rounded-control border border-line bg-panel p-3 text-xs text-ink-muted">{children}</p>
}

export default function Observatory() {
  const [view, update] = useViewState()
  const { room } = useShell()
  if (!view.session) return <Hint>Choose a capture in the top bar.</Hint>
  if (!view.lens) return <Hint>Choose a lens in the top bar, or build one in Build.</Hint>
  // A new capture or lens starts the room afresh (colours, selection data, trajectories)
  return <ReadingView key={`${view.session}|${view.lens}|${view.legacy}`} view={view} update={update}
    visitor={room?.role === 'visitor'} />
}
