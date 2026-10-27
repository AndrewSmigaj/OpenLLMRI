// What the shell hands its pages: the MUD room the viewer is in (role and room type), the backend's
// event stream (live jobs and lens changes), and the institute's layout.
import { useOutletContext } from 'react-router-dom'
import type { AppEvents } from '../../hooks/useAppEvents'
import type { Institute } from '../../hooks/useInstituteLayout'
import type { RoomContext } from '../../types/evennia'

export interface ShellContext {
  room: RoomContext | null
  events: AppEvents
  institute: Institute
}

export const useShell = () => useOutletContext<ShellContext>()
