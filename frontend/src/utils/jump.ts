// How the jump box reads what is typed (APP-4, ROOM-10): a room's name or part of it, its department,
// or a MUD-style `go <room>`. Names match whole, from the start, or word by word ("ling sim" is the
// linguistics simulation room). `study <name>` opens the studies room with that study; `lens show
// <name>` opens a lens of the chosen capture in the observatory, and `lens` lists them, as the lab's
// command does in the MUD. Pure, so it is unit-tested.
import type { InstituteLayout, InstituteRoom } from '../types/institute'
import type { LensSummary } from '../types/lens'
import { hasPage } from './rooms'

export type Jump =
  | { kind: 'none' } // nothing typed
  | { kind: 'room'; room: InstituteRoom } // go there
  | { kind: 'choose'; rooms: InstituteRoom[]; message: string } // more than one room fits equally
  | { kind: 'answer'; message: string } // no page to go to: why
  | { kind: 'study'; room: InstituteRoom; name: string } // the studies room, with the study typed
  | { kind: 'lens'; name: string } // the observatory, with that lens of the chosen capture; '' lists them

const words = (text: string) => text.toLowerCase().replace(/[_\-.,]/g, ' ').split(/\s+/).filter(Boolean)

// The names a room answers to: its name, its id, and a department room's department name
function names(room: InstituteRoom, layout: InstituteLayout): string[][] {
  const out = [words(room.name), words(room.id)]
  const department = layout.departments.find(d => d.id === room.department)
  if (room.opens === 'department' && department) out.push(words(department.name))
  return out
}

// How well a name fits the query: 0 the whole name, 1 the name's start, 2 each word the start of a
// word of the name, in order; null if it doesn't fit
function fit(name: string[], query: string[]): number | null {
  const whole = name.join(' ')
  const typed = query.join(' ')
  if (whole === typed) return 0
  if (whole.startsWith(typed)) return 1
  let at = 0
  for (const word of query) {
    while (at < name.length && !name[at].startsWith(word)) at++
    if (at === name.length) return null
    at++
  }
  return 2
}

// Every room the query fits with how well, best first (ties keep the layout's order)
function ranked(query: string, layout: InstituteLayout): { room: InstituteRoom; score: number }[] {
  const typed = words(query)
  if (!typed.length) return []
  const scored = layout.rooms.flatMap((room, order) => {
    const fits = names(room, layout).map(name => fit(name, typed)).filter((s): s is number => s !== null)
    return fits.length ? [{ room, score: Math.min(...fits), order }] : []
  })
  return scored.sort((a, b) => a.score - b.score || a.order - b.order)
}

export const matchRooms = (query: string, layout: InstituteLayout) => ranked(query, layout).map(r => r.room)

// The rooms worth suggesting while typing: those with a page
export const suggestRooms = (query: string, layout: InstituteLayout, limit = 8) =>
  matchRooms(stripGo(query), layout).filter(hasPage).slice(0, limit)

const GO = /^(go to|go|enter|walk to)\s+/
const stripGo = (text: string) => text.trim().toLowerCase().replace(GO, '').replace(/^the\s+/, '')

export function readJump(text: string, layout: InstituteLayout): Jump {
  const typed = text.trim().toLowerCase()
  if (!typed) return { kind: 'none' }
  if (/^lens\s+build\b/.test(typed)) {
    return { kind: 'answer', message: 'Lenses are built in Build for now; the lens workshop will take that over.' }
  }
  const lens = /^lens(?:\s+list|\s+show(?:\s+(\S+))?)?$/i.exec(text.trim()) // read from the text as typed: a name keeps its case
  if (lens) return { kind: 'lens', name: lens[1] ?? '' }
  const study = /^study\s+(\S.*)$/.exec(typed)
  if (study) {
    const room = layout.rooms.find(r => r.opens === 'studies')
    return room ? { kind: 'study', room, name: study[1].trim() } : { kind: 'answer', message: 'The institute has no studies room.' }
  }

  const query = stripGo(typed)
  const found = ranked(query, layout)
  if (!found.length) return { kind: 'answer', message: `No room called "${query}". Try a room's name, or go <room>.` }
  const tied = found.filter(r => r.score === found[0].score).map(r => r.room)
  const pages = tied.filter(hasPage)
  if (pages.length > 1) {
    return { kind: 'choose', rooms: pages, message: `"${query}" fits ${pages.length} rooms: choose one.` }
  }
  if (pages.length === 1) return { kind: 'room', room: pages[0] }
  const named = tied.map(room => `the ${room.name.toLowerCase()}`)
  const list = named.length > 1 ? `${named.slice(0, -1).join(', ')} and ${named[named.length - 1]}` : named[0]
  const are = named.length > 1 ? 'are places' : 'is a place'
  return { kind: 'answer', message: `${list[0].toUpperCase()}${list.slice(1)} ${are} in the MUD, with no page in the app.` }
}

// The lens a typed name means among a capture's lenses: the name itself, or the only one it starts.
// A mass-mean lens has no nodes to read across layers, so it isn't opened here. With no name, or one
// that fits nothing, the answer lists what the capture has.
export function findLens(name: string, lenses: LensSummary[]): { lens: LensSummary } | { message: string } {
  const readable = lenses.filter(l => l.legacy || l.kind === 'umap')
  const listed = readable.length
    ? `This capture's lenses: ${readable.map(l => (l.legacy ? `${l.name} (legacy)` : l.name)).join(', ')}.`
    : 'This capture has no lenses yet.'
  if (!name) return { message: listed }
  const typed = name.toLowerCase()
  const exact = lenses.filter(l => l.name.toLowerCase() === typed)
  const found = exact.length ? exact : lenses.filter(l => l.name.toLowerCase().startsWith(typed))
  const open = found.filter(l => readable.includes(l))
  if (open.length === 1) return { lens: open[0] }
  if (open.length > 1) return { message: `"${name}" fits ${open.length} lenses: ${open.map(l => l.name).join(', ')}.` }
  if (found.length) return { message: `${found[0].name} is a mass-mean lens: it opens in Build.` }
  return { message: `No lens called "${name}". ${listed}` }
}
