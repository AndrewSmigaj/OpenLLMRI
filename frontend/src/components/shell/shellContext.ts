// What the shell hands its pages: the MUD room the viewer is in (role and room type), the backend's
// event stream (live jobs and lens changes), the institute's layout and its roster.
import { useOutletContext } from 'react-router-dom'
import type { AppEvents } from '../../hooks/useAppEvents'
import type { Institute } from '../../hooks/useInstituteLayout'
import type { InstituteRoster } from '../../hooks/useInstituteRoster'
import type { RoomContext } from '../../types/evennia'

export interface ShellContext {
  room: RoomContext | null
  events: AppEvents
  institute: Institute
  roster: InstituteRoster
}

export const useShell = () => useOutletContext<ShellContext>()
