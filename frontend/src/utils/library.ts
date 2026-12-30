// The library's rules (ROOM-5, ROOM-39, ROOM-40): its sections with their counts, a section's pieces
// in order, narrowing by words typed, the piece a typed name means, what the library offers of a
// piece, the pieces written from a study, and the address that keeps the place. Everything comes from
// GET /api/library…, which an agent reads directly and the MUD's library prints (LENS-59). Pure, so
// it is unit-tested against the backend's real replies.
import {
  isBrokenPiece, type Library, type LibraryArea, type LibraryField, type Piece, type PieceEntry,
} from '../types/library'

export const readable = (pieces: PieceEntry[]): Piece[] => pieces.filter((p): p is Piece => !isBrokenPiece(p))

// ---- The sections: everything, what was written here, and each field's areas ----

export const EVERYTHING = 'everything'
export const WRITTEN_HERE = 'written-here'

export interface SectionLine {
  id: string
  name: string
  summary: string
  count: number
}

export interface FieldLines extends SectionLine { // its count: the pieces in any of its areas, each once
  areas: SectionLine[]
}

export interface Sections {
  everything: number // every piece, one that can't be read too
  here: number // written by the institute
  fields: FieldLines[]
}

const inArea = (pieces: Piece[], area: string) => pieces.filter(p => p.areas.includes(area))

// The map with its counts. A piece in two areas is counted in both, and once in a field that holds both.
export function sections(library: Library): Sections {
  const pieces = readable(library.pieces)
  return {
    everything: library.pieces.length,
    here: pieces.filter(p => p.written === 'here').length,
    fields: library.fields.map(field => ({
      id: field.id, name: field.name, summary: field.summary,
      count: pieces.filter(p => field.areas.some(area => p.areas.includes(area.id))).length,
      areas: field.areas.map(area => ({ ...area, count: inArea(pieces, area.id).length })),
    })),
  }
}

export type Section =
  | { kind: 'everything' }
  | { kind: 'here' }
  | { kind: 'area'; field: LibraryField; area: LibraryArea }

// The section an id names; null for an id the map doesn't have
export function findSection(library: Library, id: string): Section | null {
  if (id === EVERYTHING) return { kind: 'everything' }
  if (id === WRITTEN_HERE) return { kind: 'here' }
  for (const field of library.fields) {
    const area = field.areas.find(a => a.id === id)
    if (area) return { kind: 'area', field, area }
  }
  return null
}

export const areaOf = (library: Library, id: string): LibraryArea | null =>
  library.fields.flatMap(f => f.areas).find(a => a.id === id) ?? null

// Newest first, then by title. A date is a year, a year and month, or a day, so the text compares;
// a year alone sorts before that year's months.
const newestFirst = (a: Piece, b: Piece) => (a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1)

export const ordered = (pieces: PieceEntry[]): PieceEntry[] =>
  [...readable(pieces).sort(newestFirst), ...pieces.filter(isBrokenPiece)]

// A section's pieces, newest first. Everything ends with the pieces that can't be read, so they are seen.
export function piecesOf(library: Library, section: Section): PieceEntry[] {
  if (section.kind === 'everything') return ordered(library.pieces)
  const pieces = readable(library.pieces)
  return (section.kind === 'here' ? pieces.filter(p => p.written === 'here') : inArea(pieces, section.area.id)).sort(newestFirst)
}

// ---- Narrowing by words ----

const WORD = /[\p{L}\p{N}]+/gu // letters and digits: "in-context" is two words, as typed and as read
const wordsOf = (text: string): string[] => text.toLowerCase().match(WORD) ?? []

// The words a search reads of a piece: its id, title, authors, kind, date and note, and the names of
// its areas. Where it was published is left out: a venue's name would bring every piece it printed.
// The backend narrows by the same rule (GET /api/library?q=…; services/library.py), which the MUD's
// library uses; the tests hold the two together on the backend's real answers.
function searchWords(piece: PieceEntry, library: Library): string[] {
  if (isBrokenPiece(piece)) return wordsOf(piece.id)
  const areas = piece.areas.map(id => areaOf(library, id)?.name ?? id)
  return wordsOf([piece.id, piece.title, ...piece.authors, piece.kind, piece.date, piece.note, ...areas].join(' '))
}

// The pieces in which every word typed starts a word of what a search reads, whatever its case
export function narrow(pieces: PieceEntry[], typed: string, library: Library): PieceEntry[] {
  const words = wordsOf(typed)
  if (!words.length) return pieces
  return pieces.filter(piece => {
    const held = searchWords(piece, library)
    return words.every(word => held.some(w => w.startsWith(word)))
  })
}

// The piece a typed name means (the jump box's `library …`): its id, or the only piece the words
// narrow to. Null when nothing fits or more than one does: the page then shows what fits.
export function findPiece(library: Library, typed: string): PieceEntry | null {
  const name = typed.trim().toLowerCase()
  if (!name) return null
  const byId = library.pieces.find(p => p.id === name || p.id === name.replace(/\s+/g, '-'))
  if (byId) return byId
  const fits = narrow(library.pieces, typed, library)
  return fits.length === 1 ? fits[0] : null
}

// ---- A piece ----

export const kindName = (library: Library, kind: string): string => library.kinds.find(k => k.id === kind)?.name ?? kind

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December']

// "10 March 2020", "July 2025" or "2022", by how much of the date the card gives
export function dateText(date: string): string {
  const [year, month, day] = date.split('-')
  const named = month ? MONTHS[Number(month) - 1] : ''
  if (!named) return year
  return day ? `${Number(day)} ${named} ${year}` : `${named} ${year}`
}

// The first authors and how many more: a list's line has room for three names
export function authorsLine(authors: string[], shown = 3): string {
  if (authors.length <= shown) return authors.join(', ')
  const more = authors.length - shown
  return `${authors.slice(0, shown).join(', ')} and ${more} other${more === 1 ? '' : 's'}`
}

// What the library offers of a piece beside its digest: the piece itself to read here (a PDF in the
// browser's own reader, or a markdown file drawn by the page), or only the way to its source.
export type Reader = 'pdf' | 'markdown' | null

export interface Offers {
  reader: Reader
  held: string // what the library holds, in words
}

export function offers(piece: Piece): Offers {
  const file = piece.holds.file ? piece.file ?? '' : ''
  const reader: Reader = file.endsWith('.pdf') ? 'pdf' : file.endsWith('.md') ? 'markdown' : null
  if (reader === 'pdf') {
    return { reader, held: piece.source.length ? 'The library holds the paper and its source text.' : 'The library holds the paper.' }
  }
  if (reader === 'markdown') return { reader, held: 'The library holds the piece itself.' }
  const links = piece.links.length
  if (piece.written === 'elsewhere') {
    return { reader, held: `The library holds a digest and ${links === 1 ? 'a link' : 'links'}: the piece itself is at its source.` }
  }
  return { reader, held: 'The library holds a digest of this piece, not its text.' }
}

// The pieces written from a study, newest first: a study's panel names them (ROOM-17)
export const piecesOfStudy = (library: Library, studyId: string): Piece[] =>
  readable(library.pieces).filter(p => p.study === studyId).sort(newestFirst)

// ---- The address: the place in the library ----

export interface Place {
  section: string // a section's id; '' for none
  piece: string // a piece's id; '' for none
  q: string // the words searched; '' for none
}

export const PLACE_KEYS = ['section', 'piece', 'q'] as const

export const readPlace = (params: URLSearchParams): Place =>
  ({ section: params.get('section') ?? '', piece: params.get('piece') ?? '', q: params.get('q') ?? '' })

// The address with the place changed: a key given as '' is taken out, one not given stays, and the
// address's other keys (the lens view's state) are kept
export function writePlace(params: URLSearchParams, place: Partial<Place>): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const key of PLACE_KEYS) {
    const value = place[key]
    if (value === undefined) continue
    if (value) next.set(key, value)
    else next.delete(key)
  }
  return next
}

export type Shown =
  | { kind: 'piece'; piece: string }
  | { kind: 'search'; q: string }
  | { kind: 'section'; section: string }
  | { kind: 'map' }

// What the page's main part shows: a piece over a search, a search over a section, and with nothing
// chosen the map laid out
export function shown(place: Place): Shown {
  if (place.piece) return { kind: 'piece', piece: place.piece }
  if (place.q.trim()) return { kind: 'search', q: place.q }
  if (place.section) return { kind: 'section', section: place.section }
  return { kind: 'map' }
}
