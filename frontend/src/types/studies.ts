// The studies as GET /api/studies serves them (docs/studies/<id>/study.yaml; backend/src/services/
// studies.py holds their rules).

export type StudyStatus = 'proposed' | 'active' | 'finished'

export interface LedgerLine {
  idea: string
  experiment: string
  finding: string
  status: 'proposed' | 'reviewed' | 'retracted'
  evidence: string[]
}

export interface Study {
  id: string
  title: string
  question: string
  status: StudyStatus
  started: string | null
  department: string | null
  sets: string[]
  captures: string[]
  lenses: string[] // <session>/<lens>, with @<version> for a saved one
  findings: string[] // notes, from the repo root
  showcase: { page: string; figure: string } | null
  ledger: LedgerLine[]
  problems: string[] // the references that don't resolve
}

// A study whose file can't be read: its folder's name and the error
export interface BrokenStudy {
  id: string
  error: string
}

export type StudyEntry = Study | BrokenStudy

export const isBroken = (s: StudyEntry): s is BrokenStudy => 'error' in s
