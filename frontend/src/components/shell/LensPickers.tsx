// The capture and lens pickers, on the pages that read a lens (Layers and Build for now). Visitors only
// look; a lab room locks its capture.
import { useEffect, useState } from 'react'
import { apiClient } from '../../api/client'
import type { SessionListItem } from '../../types/api'
import type { LensSummary } from '../../types/lens'
import { DEFAULT_VIEW, type UpdateView, type ViewState } from '../../hooks/useViewState'

interface LensPickersProps {
  view: ViewState
  update: UpdateView
  visitor: boolean
  locked: boolean // a lab room holds its capture
  lensRevision: number // goes up with every lens change
}

const ctrl = 'px-2 py-1 text-xs border border-gray-300 rounded bg-white disabled:bg-gray-100 disabled:text-gray-400'
const lensKey = (legacy: boolean, name: string) => `${legacy ? 'legacy' : 'lens'}:${name}`

export default function LensPickers({ view, update, visitor, locked, lensRevision }: LensPickersProps) {
  const [sessions, setSessions] = useState<SessionListItem[]>([])
  const [lenses, setLenses] = useState<LensSummary[]>([])

  useEffect(() => {
    apiClient.listSessions().then(setSessions).catch(() => setSessions([]))
  }, [])

  // The lens list reloads when a lens changes, so a new build shows up
  useEffect(() => {
    if (!view.session) { setLenses([]); return }
    let current = true
    apiClient.listLenses(view.session)
      .then(found => { if (current) setLenses(found) })
      .catch(() => { if (current) setLenses([]) })
    return () => { current = false }
  }, [view.session, lensRevision])

  const chooseSession = (session: string) => update({
    ...DEFAULT_VIEW, session, zoom: view.zoom, tab: view.tab,
  })
  const chooseLens = (key: string) => {
    const [kind, ...rest] = key.split(':')
    update({ lens: rest.join(':'), legacy: kind === 'legacy', sel: '' })
  }
  const session = sessions.find(s => s.session_id === view.session)
  const made = lenses.filter(l => !l.legacy && l.kind === 'umap') // mass-mean lenses have no clusters to show
  const legacy = lenses.filter(l => l.legacy)

  return (
    <>
      <label className="flex items-center gap-1.5 text-xs text-gray-600 min-w-0">
        Capture
        <select value={view.session} onChange={e => chooseSession(e.target.value)}
          disabled={visitor || locked} className={`${ctrl} min-w-[180px] max-w-[260px]`}>
          <option value="">Choose a capture…</option>
          {sessions.filter(s => s.state === 'completed').map(s => (
            <option key={s.session_id} value={s.session_id}>{s.session_name}</option>
          ))}
        </select>
      </label>
      {session && (
        <span className="text-xs text-gray-400 whitespace-nowrap">
          {session.probe_count} items{session.target_word && ` · "${session.target_word}"`}
        </span>
      )}
      <label className="flex items-center gap-1.5 text-xs text-gray-600">
        Lens
        <select value={view.lens ? lensKey(view.legacy, view.lens) : ''} onChange={e => chooseLens(e.target.value)}
          disabled={visitor || !view.session} className={`${ctrl} min-w-[200px] max-w-[300px]`}>
          <option value="">{lenses.length ? 'Choose a lens…' : 'No lenses yet'}</option>
          {made.length > 0 && <optgroup label="Lenses">
            {made.map(l => <option key={l.name} value={lensKey(false, l.name)}>{l.name}</option>)}
          </optgroup>}
          {legacy.length > 0 && <optgroup label="Legacy schemas">
            {legacy.map(l => <option key={l.name} value={lensKey(true, l.name)}>{l.name}</option>)}
          </optgroup>}
        </select>
      </label>
    </>
  )
}
