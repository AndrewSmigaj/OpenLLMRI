// Addresses that lead on, keeping the view they name (ARCH-5). `/layers` and `/build` were the old
// Layers and Build pages: each now leads to the room that took over its job, so that a saved link, a
// figure's recipe and a `show` that comes before the layout has loaded still open there.
import { Navigate, useLocation } from 'react-router-dom'
import { useShell } from '../components/shell/shellContext'
import type { AppRoom } from '../types/institute'
import { HALL_PATH, kindPath } from '../utils/rooms'

export function MovedTo({ path }: { path: string }) {
  const { search } = useLocation()
  return <Navigate to={`${path}${search}`} replace />
}

// To the first room of a kind, once the layout says which room that is; to the entrance hall when the
// layout didn't load or holds no such room (the hall's page says what is wrong with the layout)
export function MovedToRoom({ opens }: { opens: AppRoom }) {
  const { institute } = useShell()
  if (!institute.report && !institute.failed) return <p className="p-6 text-sm text-ink-muted">Loading the institute…</p>
  return <MovedTo path={kindPath(institute.report?.layout ?? null, opens) ?? HALL_PATH} />
}
