// The library as the backend serves it (GET /api/library…): the map in data/library/library.yaml and
// the pieces in data/library/pieces/<id>.md (backend/src/services/library.py holds their rules).

export interface LibraryKind {
  id: string
  name: string // "paper"
  plural: string // "Papers"
}

// An area of a field: one of the library's sections
export interface LibraryArea {
  id: string
  name: string
  summary: string
}

export interface LibraryField {
  id: string
  name: string
  summary: string
  areas: LibraryArea[]
}

export interface PieceLink {
  name: string
  url: string
}

export interface Piece {
  id: string // its file's name
  title: string
  kind: string // a kind on the map
  written: 'here' | 'elsewhere' // by the institute, or by others
  authors: string[] // as the piece prints them
  date: string // the year, the year and month, or the day
  status: string // its status, or where it was published
  areas: string[] // areas on the map, by id
  note: string // the shelf note
  links: PieceLink[]
  caution: string // what a reader should know first; '' when nothing
  study: string | null // the study it was written from
  file: string | null // the piece itself, a PDF or a markdown file in the repo
  source: string[] // a PDF's source text
  digest: { by: string; date: string; basis: string } // who wrote the digest, when, and from what
  holds: { digest: boolean; text: boolean; file: boolean } // what the library has of it
  problems: string[] // what it names that doesn't resolve
}

// A piece whose file can't be read: its file's name and the error
export interface BrokenPiece {
  id: string
  error: string
}

export type PieceEntry = Piece | BrokenPiece

export const isBrokenPiece = (p: PieceEntry): p is BrokenPiece => 'error' in p

export interface Library {
  kinds: LibraryKind[]
  fields: LibraryField[]
  pieces: PieceEntry[] // in the order of their ids
}

// One piece with its digest (GET /api/library/<id>)
export interface PieceSheet extends Piece {
  digest_text: string // markdown
}

// A piece as text (GET /api/library/<id>/text): its own markdown file, its source text, or the text
// taken from its PDF, which carries a note saying what may be lost
export interface PieceText {
  id: string
  origin: 'file' | 'source' | 'pdf'
  paths: string[]
  text: string
  note?: string
}
