// A lab's body (ROOM-14, ROOM-21): the lab's own capture read through a lens across all its layers,
// as the observatory reads one, in the lab's department's colours. The lab holds its capture: the top
// bar locks it. The lens it opens, with its colour axis and the rest, is the lab's preset
// (data/labs/<preset>.yaml), which the shell reads from the backend, so the lab opens the same with
// the MUD closed. An address that already names a view of the lab's capture is kept (a link into the
// lab, a `show`, a lens chosen in the top bar); any other is replaced by the lab's own. Like the
// observatory, it opens with the terminal folded unless walked into through the terminal.
import { useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { apiClient } from '../api/client'
import LensReading from '../components/observatory/LensReading'
import RoomHint from '../components/rooms/RoomHint'
import { useShell, useTerminalFoldedOnOpen } from '../components/shell/shellContext'
import { useViewState, viewQuery } from '../hooks/useViewState'
import type { InstituteRoom } from '../types/institute'
import type { LensSummary } from '../types/lens'
import { keepsView, labView } from '../utils/labPreset'
import { observatoryPath } from '../utils/rooms'

export default function Lab({ room }: { room: InstituteRoom }) {
  const [view, update] = useViewState()
  const { labs, institute } = useShell()
  const navigate = useNavigate()
  const { state } = useLocation()
  useTerminalFoldedOnOpen()
  const preset = labs.presets[room.id]
  const kept = preset !== undefined && keepsView(preset, view)
  // The lab's own view, when the address names none of its capture. The capture's list says whether
  // the preset's lens is a legacy schema; if it doesn't load, the reading view says what it can't read.
  useEffect(() => {
    if (!preset || kept) return
    let current = true
    apiClient.listLenses(preset.session_id).catch((): LensSummary[] => []).then(lenses => {
      if (current) navigate({ search: `?${viewQuery(labView(preset, lenses))}` }, { replace: true, state })
    })
    return () => { current = false }
  }, [preset, kept]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!preset) {
    const failed = labs.failed[room.id]
    if (!failed) return <RoomHint>Loading the lab's view…</RoomHint>
    const observatory = observatoryPath(institute.report?.layout ?? null)
    return <RoomHint>The lab's view didn't load: {failed}. Any capture can be read
      in <Link className="text-focus underline" to={observatory}>the observatory</Link>.</RoomHint>
  }
  if (!kept) return null // a moment: the lab's own view is on its way into the address
  return <LensReading view={view} update={update} />
}
