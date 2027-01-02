// The institute's floor plan as GET /api/institute/layout serves it (data/institute/layout.yaml;
// backend/src/services/institute.py holds the rules a whole layout keeps).

export type AppRoom = 'entrance' | 'simulation' | 'department' | 'lab' | 'observatory' | 'workshop'
  | 'library' | 'studies' | 'meeting' | 'cold_storage'

export interface InstituteDepartment {
  id: string
  name: string
}

export interface InstituteRoom {
  id: string
  name: string
  area: [number, number, number, number] // first column, first row, last column, last row (rows from the back)
  summary: string // one sentence: what the room is for
  description: string // one paragraph: what the place is like, which the MUD prints on `look`; '' while none
  opens: AppRoom | null // the app room it opens; null: in the MUD only
  department: string | null
  corridor: boolean // a way through, drawn as circulation
  notes: string[]
  stairs: string | null // what the room's out-of-service stairs say (MUD-30)
  preset: string | null // a lab's view: data/labs/<preset>.yaml
}

export interface InstituteLayout {
  version: number
  title: string
  about: string
  grid: { columns: number[]; rows: number[] } // sizes in metres
  departments: InstituteDepartment[]
  rooms: InstituteRoom[]
  doors: [string, string][]
  entrance: string // the room the front door opens into
}

export interface InstituteLayoutReport {
  layout: InstituteLayout | null
  problems: string[]
  error: string | null
}

// A lab's view settings (its preset's `viz_preset`): what the lab's page opens its lens with
export interface VizPreset {
  primary_axis?: string | null // the colour axis
  gradient?: string | null
  window?: string | null // w0 to w3: the old six-layer windows; the page opens at each one's first layer
  top_routes?: number | null
}

// A lab's preset as GET /api/institute/labs/<room id> serves it (data/labs/<preset>.yaml): the
// capture the lab holds and `lens`, the lens its page opens (none when the file names none).
export interface LabPreset {
  room: string
  preset: string
  name: string
  description: string
  session_id: string // the capture the lab holds
  lens: string | null
  lens_defaults: Record<string, unknown> // what `lens build` in the lab's room uses
  viz_preset: VizPreset
}

// The labs' presets by room id, as the shell holds them
export type LabPresets = Record<string, LabPreset>

// The institute's roster as GET /api/institute/roster serves it (data/institute/roster/;
// backend/src/services/roster.py holds its rules and where everyone stands).

export type LabelStatus = 'accepted' | 'ours' // the field's own name for the view, or one Claude made
export type CardStatus = 'draft' | 'kept'

export interface Reference {
  title: string
  authors: string
  year: number | string
  link: string
}

export interface Scientist {
  id: string
  name: string | null
  label: string
  label_status: LabelStatus
  asks: string
  believes: string
  evidence: string // what the view counts as evidence
  doubts: string
  reads_our_work: string
  reaches_for: string[]
  draws_on: Reference[]
  disagrees_with: string[]
  status: 'listed' | CardStatus // listed: only the label and the question so far
}

export interface DepartmentRoster {
  department: string
  on_duty: string[]
  scientists: Scientist[]
}

export interface Guest {
  id: string
  name: string
  lived: string
  label: string
  label_status: LabelStatus
  asks: string
  believes: string
  why_here: string
  draws_on: Reference[]
  suggested_by: 'andrew' | 'claude'
  status: CardStatus
}

export interface Greeter {
  id: string
  name: string | null // still open
  room: string
  form: string
  does: string
  status: CardStatus
}

export interface Roster {
  departments: DepartmentRoster[]
  guests: Guest[]
  greeter: Greeter | null
}

export interface RosterReport {
  roster: Roster | null
  where: Record<string, string> // person id -> the room they stand in
  problems: string[]
  error: string | null
}
