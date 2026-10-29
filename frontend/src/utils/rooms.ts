// The app's rooms (ROOM-1, ROOM-9): every room in the layout file that opens an app room has a page at
// /rooms/<room id>; the lounge, the scaffold studio and the corridors are places in the MUD only.
// Moving between rooms keeps the lens view's state in the address, so Layers and Build reopen as
// they were left. Pure, so it is unit-tested.
import type { AppRoom, InstituteLayout, InstituteRoom } from '../types/institute'
import { parseView, viewQuery } from '../hooks/useViewState'

export const HALL_PATH = '/rooms/entrance_hall'
export const roomPath = (id: string) => `/rooms/${encodeURIComponent(id)}`

export const hasPage = (room: InstituteRoom) => room.opens !== null && !room.corridor

export function findRoom(layout: InstituteLayout, id: string): InstituteRoom | null {
  return layout.rooms.find(r => r.id === id) ?? null
}

// The lens view's state from an address's query, with any page's own keys (the map's `pick`) dropped
export function viewSearch(search: string): string {
  const query = viewQuery(parseView(new URLSearchParams(search))).toString()
  return query ? `?${query}` : ''
}

// Where a room's page is, with the lens view's state carried over
export const roomLocation = (id: string, search: string) => ({ pathname: roomPath(id), search: viewSearch(search) })

// What each app room is called
export const APP_ROOM_NAMES: Record<AppRoom, string> = {
  entrance: 'the entrance hall', simulation: 'a simulation room', department: 'a department', lab: 'a lab',
  observatory: 'the observatory', workshop: 'the lens workshop', library: 'the library',
  studies: 'the studies room', meeting: 'the meeting room', cold_storage: 'the cold storage room',
}

// Rooms whose pages are placeholders: what builds each, and which of today's views does its job
// meanwhile. Each step that builds a room removes its line.
export interface NotBuilt {
  when: string
  today?: { path: '/layers' | '/build'; name: string }
}

export const NOT_BUILT: Partial<Record<AppRoom, NotBuilt>> = {
  studies: { when: 'step 5 of the new app' },
  observatory: { when: 'step 6 of the new app', today: { path: '/layers', name: 'Layers' } },
  workshop: { when: 'step 7 of the new app', today: { path: '/build', name: 'Build' } },
  department: { when: 'step 8 of the new app' },
  lab: { when: 'step 8 of the new app', today: { path: '/layers', name: 'Layers' } },
  simulation: { when: 'step 9 of the new app' },
  library: { when: 'step 10 of the new app' },
  meeting: { when: "the AI scientists' meetings (slice 11)" },
}

// The room a page shows: /rooms/<id>, or null for Layers and Build
export function pageRoom(pathname: string): string | null {
  const match = /^\/rooms\/([^/]+)$/.exec(pathname)
  return match ? decodeURIComponent(match[1]) : null
}

// What the app does when the MUD says the character entered a room (ARCH-12, ROOM-9). While the app
// shows a room page it follows the character into rooms that have pages; a corridor or the lounge
// leaves the page as it is. At login it doesn't jump: the character goes to the page's room instead,
// so a link to a room keeps working. On Layers and Build it does nothing (a lab's preset is handled
// apart). `go` is the room to move the character to; `open` the page to show.
export function followRoom(
  entered: { room?: string | null; login?: boolean }, pathname: string, layout: InstituteLayout | null,
): { go?: string; open?: string } {
  const page = pageRoom(pathname)
  if (page === null || !layout || !entered.room || page === entered.room) return {}
  if (entered.login) return findRoom(layout, page) ? { go: page } : {}
  const room = findRoom(layout, entered.room)
  return room && hasPage(room) ? { open: room.id } : {}
}

// The room to move the character to after the app's page changed: the page's room, when the character
// is in another institute room. The MUD moves it and says so, and followRoom then has nothing to do.
export function goFor(pathname: string, characterRoom: string | null): string | null {
  const page = pageRoom(pathname)
  return page !== null && characterRoom !== null && page !== characterRoom ? page : null
}
