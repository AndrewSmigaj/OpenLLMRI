// A department's body (ROOM-15, ROOM-17): who is working there, along the top; its four boards on
// the left (its studies, open questions, findings proposed, recent results) with the doors to its own
// rooms; and the study chosen beside them, in the panel the studies room uses, whose captures open in
// the lens workshop and whose lenses open in the observatory with the capture and the lens already
// chosen. That is how a department opens the shared rooms with its own studies loaded. The address
// keeps the study chosen (`study`), the note being read (`note`) and the ledger line marked (`line`).
// The page only reads: everything on it comes from GET /api/studies and the captures' lens lists.
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import Boards from '../components/institute/Boards'
import WorkingHere from '../components/institute/WorkingHere'
import { useShell } from '../components/shell/shellContext'
import NoteReader from '../components/studies/NoteReader'
import StudyDetails from '../components/studies/StudyDetails'
import { accentOf } from '../theme/accents'
import type { InstituteLayout, InstituteRoom, RosterReport } from '../types/institute'
import { isBroken, type StudyEntry } from '../types/studies'
import { departmentBoards, recentResults, unreadable, type ListedLens } from '../utils/boards'
import { hasPage, roomLocation, roomPath, viewSearch } from '../utils/rooms'

// The lens lists of a department's captures: each asked once, and again when a lens changes. A list
// that didn't load is null.
function useLensLists(captures: string[], revision: number): Record<string, ListedLens[] | null> {
  const [lists, setLists] = useState<Record<string, ListedLens[] | null>>({})
  const key = captures.join(' ')
  useEffect(() => {
    let current = true
    for (const capture of key ? key.split(' ') : []) {
      apiClient.listLenses(capture)
        .then(found => { if (current) setLists(known => ({ ...known, [capture]: found })) })
        .catch(() => { if (current) setLists(known => ({ ...known, [capture]: null })) })
    }
    return () => { current = false }
  }, [key, revision])
  return lists
}

interface DepartmentProps {
  layout: InstituteLayout
  room: InstituteRoom
  roster: RosterReport | null
}

export default function Department({ layout, room, roster }: DepartmentProps) {
  const { events } = useShell()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const [studies, setStudies] = useState<StudyEntry[] | null>(null)
  const [failed, setFailed] = useState('')
  const [cards, setCards] = useState(false) // the scientists' cards shown whole; folded, the boards have the height

  useEffect(() => {
    let current = true
    apiClient.getStudies()
      .then(found => { if (current) setStudies(found) })
      .catch(error => { if (current) setFailed(String(error)) })
    return () => { current = false }
  }, [])

  const department = room.department ?? room.id
  const boards = useMemo(() => departmentBoards(studies ?? [], department), [studies, department])
  const lists = useLensLists(boards.captures, events.lensRevision)
  const results = useMemo(
    () => recentResults(Object.fromEntries(boards.captures.map(c => [c, lists[c] ?? undefined]))), [boards.captures, lists])
  const waiting = boards.captures.filter(c => !(c in lists)).length
  const unlisted = boards.captures.filter(c => lists[c] === null)

  const typed = params.get('study') ?? ''
  const note = params.get('note') ?? ''
  const line = params.get('line')
  const marked = line !== null && /^\d+$/.test(line) ? Number(line) : null
  const put = (change: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(change)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    setParams(next)
  }

  const chosen = boards.studies.find(s => s.id === typed) ?? null
  const elsewhere = !chosen && typed ? studies?.find(s => s.id === typed) : undefined // another department's, or unreadable
  const doors = layout.rooms.filter(r => r.department === department && r.id !== room.id && hasPage(r))
  const studiesRoom = layout.rooms.find(r => r.opens === 'studies')
  const inStudiesRoom = (study?: string) => {
    const query = new URLSearchParams(viewSearch(search))
    if (study) query.set('study', study)
    return { pathname: roomPath(studiesRoom?.id ?? ''), search: query.size ? `?${query}` : '' }
  }
  const lost = unreadable(studies ?? [])
  const scroll = cards ? '' : 'overflow-auto md:h-full' // folded, each column scrolls; opened, the page does

  return (
    <div className={cards ? 'flex flex-col' : 'flex h-full min-h-0 flex-col'}>
      <WorkingHere layout={layout} roomId={room.id} report={roster} fold={{ open: cards, onChange: setCards }} />
      <div className={`flex flex-wrap ${cards ? '' : 'min-h-0 flex-1'}`}>
        <nav className={`w-full shrink-0 space-y-3 border-line p-3 md:w-96 md:border-r ${scroll}`} aria-label="The department's boards">
          {failed && <p className="text-sm text-danger">The studies didn't load: {failed}</p>}
          {!failed && !studies && <p className="text-sm text-ink-muted">Loading the studies…</p>}
          {studies && (
            <Boards layout={layout} boards={boards} results={results} waiting={waiting} unlisted={unlisted}
              chosen={chosen?.id ?? null} marked={marked}
              onStudy={study => put({ study, note: null, line: null })}
              onFinding={(study, at) => put({ study, note: null, line: String(at) })} />
          )}
          {lost > 0 && studiesRoom && (
            <p className="px-2 text-xs text-ink-muted">
              {lost === 1 ? "One study's file can't be read" : `${lost} studies' files can't be read`}, so no board lists
              {lost === 1 ? ' it' : ' them'}; <Link className="text-focus underline" to={inStudiesRoom()}>the studies room</Link> names
              {lost === 1 ? ' it' : ' them'}.
            </p>
          )}
          {doors.length > 0 && (
            <section aria-label="Doors" className="px-2">
              <h2 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">Doors</h2>
              <ul className="mt-1 space-y-0.5 text-sm">
                {doors.map(r => (
                  <li key={r.id} className="flex items-center gap-1.5">
                    <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: accentOf(r, layout).strong }} />
                    <Link className="text-focus underline" to={roomLocation(r.id, search)} title={r.summary}>{r.name}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </nav>
        <section className={`min-w-0 flex-1 p-4 ${scroll}`} aria-label="The study chosen">
          {!chosen && (
            <p className="max-w-2xl text-sm text-ink-muted">
              {elsewhere && studiesRoom && (
                <>
                  {isBroken(elsewhere) ? `The file of "${typed}" can't be read` : `"${elsewhere.title}" is not a study of this department`}
                  ; <Link className="text-focus underline" to={inStudiesRoom(typed)}>the studies room</Link> has it.{' '}
                </>
              )}
              {studies && boards.studies.length === 0 ? 'No study belongs to this department yet.'
                : 'Choose a study, a question or a finding to open its study here: its question, sets, captures, lenses, findings '
                  + 'and ledger. A capture opens in the lens workshop and a lens in the observatory, already chosen.'}
            </p>
          )}
          {chosen && (note
            ? <NoteReader studyId={chosen.id} path={note} back={() => put({ note: null })} />
            : (
              <div className="space-y-1">
                {studiesRoom && (
                  <p className="text-right text-xs"><Link className="text-focus underline" to={inStudiesRoom(chosen.id)}>Open it in the studies room</Link></p>
                )}
                <StudyDetails study={chosen} layout={layout} read={path => put({ note: path })} marked={marked} />
              </div>
            ))}
        </section>
      </div>
    </div>
  )
}
