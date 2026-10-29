// The studies room's body (STUDY-2, STUDY-3, ROOM-8): every study, grouped by the department that
// holds it, with a search and a status filter; the chosen study opens beside the list, and its notes
// open in its place. The address keeps the chosen study (`study`) and the note being read (`note`), so
// a link reopens either; `study` may also be a typed name (the jump box's `study animals`).
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import NoteReader from '../components/studies/NoteReader'
import StudyDetails, { StatusChip } from '../components/studies/StudyDetails'
import type { InstituteLayout } from '../types/institute'
import { isBroken, type StudyEntry } from '../types/studies'
import { findStudy, groupByDepartment, visible, type StatusFilter } from '../utils/studies'

const FILTERS: StatusFilter[] = ['all', 'active', 'proposed', 'finished']

export default function StudiesRoom({ layout }: { layout: InstituteLayout }) {
  const [studies, setStudies] = useState<StudyEntry[] | null>(null)
  const [failed, setFailed] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')
  const [params, setParams] = useSearchParams()

  useEffect(() => {
    let current = true
    apiClient.getStudies()
      .then(found => { if (current) setStudies(found) })
      .catch(error => { if (current) setFailed(String(error)) })
    return () => { current = false }
  }, [])

  const typed = params.get('study') ?? ''
  const chosen = useMemo(() => (studies ? findStudy(studies, typed) : null), [studies, typed])
  const note = params.get('note') ?? ''

  // A typed name that names one study is replaced by its id, so the address names the study
  useEffect(() => {
    if (chosen && chosen.id !== typed) {
      const next = new URLSearchParams(params)
      next.set('study', chosen.id)
      setParams(next, { replace: true })
    }
  }, [chosen, typed, params, setParams])

  const choose = (id: string) => {
    const next = new URLSearchParams(params)
    next.set('study', id)
    next.delete('note')
    setParams(next)
  }
  const read = (path: string | null) => {
    const next = new URLSearchParams(params)
    if (path) next.set('note', path)
    else next.delete('note')
    setParams(next)
  }

  if (failed) return <p className="p-4 text-sm text-danger">The studies didn't load: {failed}</p>
  if (!studies) return <p className="p-4 text-sm text-ink-muted">Loading the studies…</p>
  const groups = groupByDepartment(visible(studies, status, query), layout)

  return (
    <div className="flex h-full min-h-0 flex-wrap">
      <nav className="w-full shrink-0 space-y-3 overflow-auto border-line bg-panel p-4 md:h-full md:w-80 md:border-r" aria-label="The studies">
        <label className="block">
          <span className="sr-only">Search the studies</span>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search titles and questions"
            className="w-full rounded-control border border-line bg-surface px-2 py-1 text-sm text-ink" />
        </label>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Status">
          {FILTERS.map(f => (
            <button key={f} type="button" aria-pressed={status === f} onClick={() => setStatus(f)}
              className={`rounded-full border px-2 py-0.5 text-xs ${status === f ? 'border-accent bg-accent-soft text-ink' : 'border-line text-ink-muted'}`}>
              {f}
            </button>
          ))}
        </div>
        {groups.length === 0 && <p className="text-sm text-ink-muted">No study fits.</p>}
        {groups.map(g => (
          <section key={g.department ?? 'none'} aria-label={g.name}>
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{g.name} ({g.studies.length})</h2>
            <ul className="mt-1 space-y-0.5">
              {g.studies.map(s => (
                <li key={s.id}>
                  <button type="button" onClick={() => choose(s.id)} aria-current={chosen?.id === s.id ? 'true' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-control px-2 py-1 text-left text-sm ${chosen?.id === s.id ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-surface'}`}>
                    <span>{isBroken(s) ? s.id : s.title}</span>
                    {isBroken(s) ? <span className="text-xs text-danger">can't be read</span> : <StatusChip status={s.status} />}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <section className="min-w-0 flex-1 overflow-auto p-4 md:h-full" aria-label="The study chosen">
        {!chosen && (
          <p className="text-sm text-ink-muted">
            {typed ? `No single study called "${typed}". ` : ''}Choose a study to see its question, sets, captures, lenses,
            findings and ledger.
          </p>
        )}
        {chosen && isBroken(chosen) && <p className="text-sm text-danger">Its file can't be read: {chosen.error}</p>}
        {chosen && !isBroken(chosen) && (note
          ? <NoteReader studyId={chosen.id} path={note} back={() => read(null)} />
          : <StudyDetails study={chosen} layout={layout} read={read} />)}
      </section>
    </div>
  )
}
