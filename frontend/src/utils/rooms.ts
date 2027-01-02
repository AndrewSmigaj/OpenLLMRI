// The app's rooms (ROOM-1, ROOM-9): every room in the layout file that opens an app room has a page at
// /rooms/<room id>; the lounge, the scaffold studio and the corridors are places in the MUD only.
// Moving between rooms keeps the lens view's state in the address, so the observatory, Layers and
// Build reopen as they were left. Pure, so it is unit-tested.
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

// The room a page shows: /rooms/<id>, or null for Layers and Build
export function pageRoom(pathname: string): string | null {
  const match = /^\/rooms\/([^/]+)$/.exec(pathname)
  return match ? decodeURIComponent(match[1]) : null
}

const LAYERS = '/layers'

// Where a lens is read across its layers: the observatory's page (Layers, while the layout hasn't loaded)
export function observatoryPath(layout: InstituteLayout | null): string {
  const observatory = layout?.rooms.find(room => room.opens === 'observatory')
  return observatory ? roomPath(observatory.id) : LAYERS
}

const BUILD = '/build'

// Where lenses are made and judged: the lens workshop's page (Build, while the layout hasn't loaded)
export function workshopPath(layout: InstituteLayout | null): string {
  const workshop = layout?.rooms.find(room => room.opens === 'workshop')
  return workshop ? roomPath(workshop.id) : BUILD
}

// Whether the page is the lens workshop's, where the top bar's lens picker also lists mass-mean lenses
export const onWorkshop = (pathname: string, layout: InstituteLayout | null) =>
  layout !== null && pathname === workshopPath(layout)

// Whether the page is a lab's: a lab reads its own capture through a lens, on its own page (ROOM-21)
export function onLab(pathname: string, layout: InstituteLayout | null): boolean {
  const page = pageRoom(pathname)
  return page !== null && layout !== null && findRoom(layout, page)?.opens === 'lab'
}

// Whether a page reads a capture and a lens, so the top bar shows their pickers
export function readsLens(pathname: string, layout: InstituteLayout | null): boolean {
  return pathname === LAYERS || pathname === BUILD || onLab(pathname, layout)
    || (layout !== null && (pathname === observatoryPath(layout) || pathname === workshopPath(layout)))
}

// Whether the capture can't be changed (ROOM-14): a lab holds its capture. That is so on a lab's
// page, with the MUD closed too, and wherever the page is while the character stands in a lab (the
// old pages, when someone walks in while on them).
export const locksCapture = (pathname: string, layout: InstituteLayout | null, roomType: string | undefined) =>
  roomType === 'micro_world' || onLab(pathname, layout)

// Where a `show` command opens its view (APP-16). A command that names a workspace gets it: `build`,
// `layers`, `observatory` or `workshop`. One that names none opens where the viewer is: in the
// workshop from the workshop's page, in the observatory from any other room's page, in Layers from
// Layers or Build. From a lab's page, a view of the lab's own capture stays in the lab, which reads
// it; a view of another capture opens in the observatory, since a lab holds its capture. `session`
// is the capture the command names, and `labs` the labs' presets.
export function showPath(
  workspace: string | undefined, pathname: string, layout: InstituteLayout | null, session = '', labs: LabPresets = {},
): string {
  if (workspace === 'build') return BUILD
  if (workspace === 'observatory') return observatoryPath(layout)
  if (workspace === 'workshop') return workshopPath(layout)
  if (workspace === 'layers' || !layout) return LAYERS
  const page = pageRoom(pathname)
  const here = page === null ? null : findRoom(layout, page)
  if (!here) return LAYERS
  if (here.opens === 'workshop') return workshopPath(layout)
  if (here.opens === 'lab' && session !== '' && labs[here.id]?.session_id === session) return roomPath(here.id)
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
// page itself loads the lab's view. On Layers and Build it does nothing (there a lab's preset is
// handled apart: utils/labPreset.ts). `go` is the room to move the character to; `open` the page to show.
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
