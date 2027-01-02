// The app's rooms (ROOM-1, ROOM-9): every room in the layout file that opens an app room has a page at
// /rooms/<room id>; the lounge, the scaffold studio and the corridors are places in the MUD only.
// Moving between rooms keeps the lens view's state in the address, so the observatory and the lens
// workshop reopen as they were left. Pure, so it is unit-tested.
import type { AppRoom, InstituteLayout, InstituteRoom, LabPresets } from '../types/institute'
import { DEFAULT_VIEW, parseView, readFolds, readOpen, viewQuery, type ViewState } from '../hooks/useViewState'

export const HALL_PATH = '/rooms/entrance_hall'
export const roomPath = (id: string) => `/rooms/${encodeURIComponent(id)}`

export const hasPage = (room: InstituteRoom) => room.opens !== null && !room.corridor

export function findRoom(layout: InstituteLayout, id: string): InstituteRoom | null {
  return layout.rooms.find(r => r.id === id) ?? null
}

// The rooms on the other side of a room's doors, in the order the layout lists its doors (ROOM-48)
export function doorsOf(layout: InstituteLayout, id: string): InstituteRoom[] {
  return layout.doors.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
    .flatMap(door => layout.rooms.find(room => room.id === door) ?? [])
}

// A room whose panels need all of the window's height: its page keeps no header, so its name, what it
// is for and its doors are in the bar along the top
const WORKBENCHES: InstituteRoom['opens'][] = ['observatory', 'workshop', 'lab']
export const isWorkbench = (room: InstituteRoom) => WORKBENCHES.includes(room.opens)

// The lens view's state from an address's query, with any page's own keys (the map's `pick`) dropped
export function viewSearch(search: string): string {
  const query = viewQuery(parseView(new URLSearchParams(search))).toString()
  return query ? `?${query}` : ''
}

// Where a room's page is, with the lens view's state carried over. `at` sets the page's own keys (the
// library's `piece`, the studies room's `study`); one given as '' is left out.
export function roomLocation(id: string, search: string, at: Record<string, string> = {}): { pathname: string; search: string } {
  const query = new URLSearchParams(viewSearch(search))
  for (const [key, value] of Object.entries(at)) if (value) query.set(key, value)
  return { pathname: roomPath(id), search: query.size ? `?${query}` : '' }
}

// What each app room is called
export const APP_ROOM_NAMES: Record<AppRoom, string> = {
  entrance: 'the entrance hall', simulation: 'a simulation room', department: 'a department', lab: 'a lab',
  observatory: 'the observatory', workshop: 'the lens workshop', library: 'the library',
  studies: 'the studies room', meeting: 'the meeting room', cold_storage: 'the cold storage room',
}

// Rooms whose pages are placeholders, and what builds each. Each step that builds a room removes its line.
export interface NotBuilt {
  when: string
}

export const NOT_BUILT: Partial<Record<AppRoom, NotBuilt>> = {
  meeting: { when: "the AI scientists' meetings (slice 11)" },
}

// The room a page shows: /rooms/<id>, or null for an address that is no room's
export function pageRoom(pathname: string): string | null {
  const match = /^\/rooms\/([^/]+)$/.exec(pathname)
  return match ? decodeURIComponent(match[1]) : null
}

// The page of the first room of a kind, or null while the layout hasn't loaded or holds no such room
export function kindPath(layout: InstituteLayout | null, opens: AppRoom): string | null {
  const room = layout?.rooms.find(room => room.opens === opens)
  return room ? roomPath(room.id) : null
}

// The addresses of the old Layers and Build pages, retired in the new app's step 13. Each is kept as
// a way into the room that took over its job (pages/Moved.tsx): it waits for the layout and leads on.
export const OBSERVATORY_WAY = '/layers'
export const WORKSHOP_WAY = '/build'

// Where a lens is read across its layers: the observatory's page (its old address, while the layout hasn't loaded)
export const observatoryPath = (layout: InstituteLayout | null) => kindPath(layout, 'observatory') ?? OBSERVATORY_WAY

// Where lenses are made and judged: the lens workshop's page (its old address, while the layout hasn't loaded)
export const workshopPath = (layout: InstituteLayout | null) => kindPath(layout, 'workshop') ?? WORKSHOP_WAY

// Whether the page is the lens workshop's, where the top bar's lens picker also lists mass-mean lenses
export const onWorkshop = (pathname: string, layout: InstituteLayout | null) =>
  layout !== null && pathname === workshopPath(layout)

// Whether the page is a lab's: a lab reads its own capture through a lens, on its own page (ROOM-21)
export function onLab(pathname: string, layout: InstituteLayout | null): boolean {
  const page = pageRoom(pathname)
  return page !== null && layout !== null && findRoom(layout, page)?.opens === 'lab'
}

// Whether a page reads a capture and a lens, so the top bar shows their pickers. A lab holds its
// capture (ROOM-14): on a lab's page the capture's picker is locked, with the MUD closed too.
export function readsLens(pathname: string, layout: InstituteLayout | null): boolean {
  return layout !== null && (onLab(pathname, layout) || pathname === observatoryPath(layout) || pathname === workshopPath(layout))
}

// Where a `show` command opens its view (APP-16). A command that names a room gets it: `observatory`
// or `workshop`. One that names none, or anything else, opens where the viewer is: in the workshop
// from the workshop's page, in the observatory from any other. From a lab's page, a view of the lab's
// own capture stays in the lab, which reads it; a view of another capture opens in the observatory,
// since a lab holds its capture. `session` is the capture the command names, and `labs` the labs'
// presets. While the layout hasn't loaded, a room's old address stands in and leads on.
export function showPath(
  workspace: string | undefined, pathname: string, layout: InstituteLayout | null, session = '', labs: LabPresets = {},
): string {
  if (workspace === 'workshop') return workshopPath(layout)
  if (workspace === 'observatory' || !layout) return observatoryPath(layout)
  const page = pageRoom(pathname)
  const here = page === null ? null : findRoom(layout, page)
  if (here?.opens === 'workshop') return workshopPath(layout)
  if (here?.opens === 'lab' && session !== '' && labs[here.id]?.session_id === session) return roomPath(here.id)
  return observatoryPath(layout)
}

// The view a `show` command names, from defaults. Its values come from outside, so the folded panels
// and the workshop's open ones are read as carefully as the address's
export function showView(state: Record<string, unknown>): ViewState {
  return { ...DEFAULT_VIEW, ...(state as Partial<ViewState>), fold: readFolds(state.fold), open: readOpen(state.open) }
}

// What the app does when the MUD says the character entered a room (ARCH-12, ROOM-9). While the app
// shows a room page it follows the character into rooms that have pages; a corridor or the lounge
// leaves the page as it is. At login it doesn't jump: the character goes to the page's room instead,
// so a link to a room keeps working. A lab is a room like the others here: its page opens, and the
// page itself loads the lab's view. From an address that is no room's (an old one, on its way to a
// room) nothing is followed. `go` is the room to move the character to; `open` the page to show.
export function followRoom(
  entered: { room?: string | null; login?: boolean }, pathname: string, layout: InstituteLayout | null,
): { go?: string; open?: string } {
  const page = pageRoom(pathname)
  if (page === null || !layout || !entered.room || page === entered.room) return {}
  if (entered.login) return findRoom(layout, page) ? { go: page } : {}
  const room = findRoom(layout, entered.room)
  return room && hasPage(room) ? { open: room.id } : {}
}

// An `open` command from the MUD (ROOM-40): the page of the room it names, at the place it names
// (`at`: that page's own keys, such as the library's `section` and `piece`). Its values come from
// outside, so only text is taken. Like a walk, it is followed only while the app shows a room page;
// a room without a page, or one the layout doesn't hold, opens nothing (null).
export function openLocation(
  command: { room?: unknown; at?: unknown }, pathname: string, search: string, layout: InstituteLayout | null,
): { pathname: string; search: string } | null {
  if (pageRoom(pathname) === null || !layout || typeof command.room !== 'string') return null
  const room = findRoom(layout, command.room)
  if (!room || !hasPage(room)) return null
  const given = command.at !== null && typeof command.at === 'object' ? Object.entries(command.at) : []
  const at = Object.fromEntries(given.filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
  return roomLocation(room.id, search, at)
}

// How the app's page came to change. `walked`: the app opened it itself, following the character or
// at the MUD's `open` (the navigation carries the mark). `returned`: the reader went back or forward
// to it in the browser's history.
export interface PageChange { walked: boolean; returned: boolean }

// The room to move the character to after the app's page changed: the page's room, when the character
// is in another institute room. The MUD moves it and says so, and followRoom then has nothing to do.
// A page the app has just opened itself is no choice of the reader's: the character is there, or has
// walked on before the page showed, and sending it to the page's room would undo its walk. Going back
// or forward to such a page later is a choice like any other.
export function goFor(pathname: string, characterRoom: string | null, change?: PageChange): string | null {
  if (change?.walked && !change.returned) return null
  const page = pageRoom(pathname)
  return page !== null && characterRoom !== null && page !== characterRoom ? page : null
}
