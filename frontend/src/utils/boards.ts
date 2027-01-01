// What a department's boards list (ROOM-15): its studies, the questions of those not finished, the
// lines of their ledgers still proposed, and its recent results, the lenses on its studies' captures
// newest first. Everything comes from GET /api/studies and the captures' lens lists, which an agent
// reads directly (LENS-59). Pure, so it is unit-tested against the backend's real replies.
import type { LensSummary } from '../types/lens'
import { isBroken, type Study, type StudyEntry, type StudyStatus } from '../types/studies'

export interface QuestionRow {
  study: string
  title: string
  status: StudyStatus
  question: string
}

export interface FindingRow {
  study: string
  title: string
  line: number // the line's place in the study's ledger
  idea: string
  finding: string
}

export interface Boards {
  studies: Study[] // the department's, in the backend's order
  questions: QuestionRow[] // of its studies that are not finished
  findings: FindingRow[] // the lines of its studies' ledgers still proposed
  captures: string[] // its studies' captures, each once
}

// A study whose file can't be read names no department, so it is on no board; nor is a study that
// names none. The studies room lists both.
export function departmentBoards(studies: StudyEntry[], department: string): Boards {
  const own = studies.filter((s): s is Study => !isBroken(s) && s.department === department)
  return {
    studies: own,
    questions: own.filter(s => s.status !== 'finished')
      .map(s => ({ study: s.id, title: s.title, status: s.status, question: s.question })),
    findings: own.flatMap(s => s.ledger.flatMap((entry, line) => (entry.status === 'proposed'
      ? [{ study: s.id, title: s.title, line, idea: entry.idea, finding: entry.finding }] : []))),
    captures: [...new Set(own.flatMap(s => s.captures))],
  }
}

export const unreadable = (studies: StudyEntry[]): number => studies.filter(isBroken).length

// What the board reads of a lens in a capture's list
export type ListedLens = Pick<LensSummary, 'name' | 'legacy' | 'answers' | 'session_id' | 'contrast' | 'state' | 'created_at' | 'validation'>

export interface Score {
  kappa: number // the validation's best held-out kappa
  layer: number // at this layer
  axis: string // read on this axis; a mass-mean axis on its own contrast
}

export interface ResultRow {
  session: string
  lens: string
  at: string // when the lens was built, as recorded; '' when it carries no date
  built: string // the day of it
  state: string | null // draft or saved; a mass-mean axis has none
  score: Score | null // null: not validated
}

function scoreOf(lens: ListedLens): Score | null {
  const best = lens.validation?.best
  if (!best) return null
  const axis = lens.validation?.axis ?? (lens.contrast ? `${lens.contrast.label_a} against ${lens.contrast.label_b}` : 'label')
  return { kappa: best.kappa, layer: best.layer, axis }
}

// The day a lens was built, on the viewer's own calendar (or the named zone's). The backend writes
// the time in universal time, so its first ten letters date an evening's lens a day late west of
// Greenwich. A time with no zone is the machine's own and keeps its day; one that cannot be read
// keeps its first ten letters.
function dayOf(at: string, zone?: string): string {
  const time = Date.parse(at)
  if (Number.isNaN(time)) return at.slice(0, 10)
  // en-CA writes a date as year-month-day
  return new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: zone }).format(time)
}

// The lenses of a department's captures, newest first; one with no date last. Legacy schemas are left
// out: they were made before lenses were validated and carry no score. A capture whose list has not
// come (or did not load) adds nothing. `zone` is the viewer's own unless one is named.
export function recentResults(lists: Record<string, ListedLens[] | undefined>, zone?: string): ResultRow[] {
  const when = (row: ResultRow) => (row.at ? Date.parse(row.at) : Number.NEGATIVE_INFINITY)
  return Object.entries(lists)
    .flatMap(([session, lenses]) => (lenses ?? []).filter(lens => !lens.legacy).map((lens): ResultRow => {
      const at = lens.created_at ?? ''
      return { session, lens: lens.name, at, built: dayOf(at, zone), state: lens.state ?? null, score: scoreOf(lens) }
    }))
    .sort((a, b) => when(b) - when(a) || a.session.localeCompare(b.session) || a.lens.localeCompare(b.lens))
}

export const scoreLine = (score: Score | null): string =>
  (score ? `κ ${score.kappa.toFixed(2)} at L${score.layer} · ${score.axis}` : 'not validated')

// How many recent results show before the line that shows them all
export const RESULTS_SHOWN = 8
