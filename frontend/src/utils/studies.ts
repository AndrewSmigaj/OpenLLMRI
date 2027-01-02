// The studies room's list (STUDY-3, ROOM-17): the studies grouped by the department that holds them,
// in the layout's order of departments, with any study the layout doesn't place last; a status filter
// and a search; and a typed name read as a study, for the jump box's `study …`. Pure, so it is
// unit-tested.
import type { InstituteLayout } from '../types/institute'
import { isBroken, type StudyEntry, type StudyStatus } from '../types/studies'

export type StatusFilter = 'all' | StudyStatus

export interface StudyGroup {
  department: string | null // null: no department, or one the layout doesn't have
  name: string
  studies: StudyEntry[]
}

const text = (s: StudyEntry) => (isBroken(s) ? s.id : `${s.id} ${s.title} ${s.question}`).toLowerCase()

export function visible(studies: StudyEntry[], status: StatusFilter, query: string): StudyEntry[] {
  const q = query.trim().toLowerCase()
  return studies.filter(s => (status === 'all' || (!isBroken(s) && s.status === status)) && (!q || text(s).includes(q)))
}

export function groupByDepartment(studies: StudyEntry[], layout: InstituteLayout): StudyGroup[] {
  const known = new Set(layout.departments.map(d => d.id))
  const groups: StudyGroup[] = layout.departments.map(d => ({
    department: d.id, name: d.name,
    studies: studies.filter(s => !isBroken(s) && s.department === d.id),
  }))
  const rest = studies.filter(s => isBroken(s) || !s.department || !known.has(s.department))
  return [...groups, { department: null, name: 'No department', studies: rest }].filter(g => g.studies.length > 0)
}

// The study a typed name means: its id, or the one study whose title holds every word typed
export function findStudy(studies: StudyEntry[], typed: string): StudyEntry | null {
  const q = typed.trim().toLowerCase()
  if (!q) return null
  const byId = studies.find(s => s.id === q || s.id === q.replace(/\s+/g, '_'))
  if (byId) return byId
  const words = q.split(/\s+/)
  const fits = studies.filter(s => !isBroken(s) && words.every(w => s.title.toLowerCase().includes(w)))
  return fits.length === 1 ? fits[0] : null
}

// A lens reference, "<session>/<lens>@<version>", as the parts the observatory opens it with
export function lensParts(ref: string): { session: string; lens: string; version: string } {
  const [where, version = ''] = ref.split('@')
  const at = where.indexOf('/')
  return { session: where.slice(0, at), lens: where.slice(at + 1), version }
}
