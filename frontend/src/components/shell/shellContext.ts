// What the shell hands its pages: the MUD room the viewer is in (role and room type), the backend's
// event stream (live jobs and lens changes), the institute's layout and its roster, and a way to fold
// the terminal's dock for a room that needs the window's height.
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
  foldTerminal: () => void // folds the terminal's dock to its line; one press on the line opens it again
}

// How a room page was reached, carried in the navigation's state: `walked` when the character walked
// in through the terminal and the page followed (ARCH-12)
export interface Arrival { walked?: boolean }

export const useShell = () => useOutletContext<ShellContext>()
