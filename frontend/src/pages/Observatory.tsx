// The observatory's body (ROOM-3): a lens read across all its layers. The capture and the lens are
// chosen in the top bar, and kept in the address with the rest of the view. The room opens with the
// terminal folded, since its plots need the window's height (ROOM-33); walked into through the
// terminal, it leaves the terminal as it is, because it is in use.
import LensReading from '../components/observatory/LensReading'
import { useTerminalFoldedOnOpen } from '../components/shell/shellContext'
import { useViewState } from '../hooks/useViewState'

export default function Observatory() {
  const [view, update] = useViewState()
  useTerminalFoldedOnOpen()
  return <LensReading view={view} update={update} />
}
