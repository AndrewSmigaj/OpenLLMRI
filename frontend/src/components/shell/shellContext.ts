// What the shell hands its pages: the MUD room the viewer is in (role and room type) and whether the
// MUD is connected, the backend's event stream (live jobs and lens changes), the institute's layout,
// its roster and its labs' presets, a way to fold the terminal's dock for a room that needs the
// window's height, and ways to open it and to type a line into it for a room where play starts.
import { useEffect } from 'react'
import { useLocation, useOutletContext } from 'react-router-dom'
import type { AppEvents } from '../../hooks/useAppEvents'
import type { ConnectionStatus } from '../../hooks/useEvennia'
import type { Institute } from '../../hooks/useInstituteLayout'
import type { InstituteRoster } from '../../hooks/useInstituteRoster'
import type { Labs } from '../../hooks/useLabPresets'
import type { RoomContext } from '../../types/evennia'

export interface ShellContext {
  room: RoomContext | null
  mudStatus: ConnectionStatus
  events: AppEvents
  institute: Institute
  roster: InstituteRoster
  labs: Labs
  foldTerminal: () => void // folds the terminal's dock to its line; one press on the line opens it again
  openTerminal: () => void // opens the dock if it is folded
  typeLine: (line: string) => void // types a line into the terminal as if at its box, opening the dock so it shows
}

// How a room page was reached, carried in the navigation's state: `walked` when the character walked
// in through the terminal and the page followed (ARCH-12)
export interface Arrival { walked?: boolean }

export const useShell = () => useOutletContext<ShellContext>()

// A room whose plots need the window's height opens with the terminal folded (ROOM-33). Walked into
// through the terminal, it leaves the terminal as it is, because it is in use. Once, when the room
// opens: the terminal opened by hand afterwards stays open.
export function useTerminalFoldedOnOpen() {
  const { foldTerminal } = useShell()
  const walked = (useLocation().state as Arrival | null)?.walked === true
  useEffect(() => { if (!walked) foldTerminal() }, []) // eslint-disable-line react-hooks/exhaustive-deps
}

// A room where play starts in the terminal opens with the terminal open (ROOM-7), however it was
// reached. Once for each such room entered: folded by hand afterwards, it stays folded.
export function useTerminalOpenOnEnter(roomId: string) {
  const { openTerminal } = useShell()
  useEffect(() => { openTerminal() }, [roomId]) // eslint-disable-line react-hooks/exhaustive-deps
}
