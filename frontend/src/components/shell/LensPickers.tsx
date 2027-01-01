// The capture and lens pickers, on the pages that read a lens (the observatory, and Layers and Build
// until they retire). Visitors only look; a lab room locks its capture. The lenses are grouped by
// approach, as the lens workshop's list groups them (LENS-60).
import { useEffect, useState } from 'react'
import { apiClient } from '../../api/client'
import type { SessionListItem } from '../../types/api'
import type { LensSummary } from '../../types/lens'
import { DEFAULT_VIEW, type UpdateView, type ViewState } from '../../hooks/useViewState'
import { approachOf, type Approach } from '../../utils/workshopPanels'

interface LensPickersProps {
  view: ViewState
  update: UpdateView
  visitor: boolean
  locked: boolean // a lab room holds its capture
  lensRevision: number // goes up with every lens change
  massMean?: boolean // list mass-mean lenses too (the lens workshop's page; they have no nodes to read elsewhere)
}

const ctrl = 'w-full px-2 py-1 text-xs border border-gray-300 rounded bg-white disabled:bg-gray-100 disabled:text-gray-400'
// A picker with its label. When the bar is tight (a room's name beside the pickers at laptop width,
// a viewer's role, jobs running) the pickers narrow first, down to a box that still shows the start
// of a name (its hint holds the name whole); only then does the item count shorten; the room's name
// never does. The pickers' share of the narrowing is so much the larger that the item count keeps
// its whole width until they have reached their least.
const picker = 'grid shrink-[100000] items-center gap-1.5 text-xs text-gray-600'
const LEAST = 'minmax(120px,max-content)' // a picker's box, from its least width to its longest name
const lensKey = (legacy: boolean, name: string) => `${legacy ? 'legacy' : 'lens'}:${name}`
// why a lab's capture picker is greyed, said in its hint after the capture's name
const LOCKED = 'A lab keeps its capture: it cannot be changed here.'

export default function LensPickers({ view, update, visitor, locked, lensRevision, massMean = false }: LensPickersProps) {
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
    ...DEFAULT_VIEW, session, zoom: view.zoom, tab: view.tab, fold: view.fold, open: view.open,
  })
  const chooseLens = (key: string) => {
    const [kind, ...rest] = key.split(':')
    update({ lens: rest.join(':'), legacy: kind === 'legacy', sel: '' })
  }
  const session = sessions.find(s => s.session_id === view.session)
  const of = (approach: Approach) => lenses.filter(l => approachOf(l) === approach)
  const made = of('nodes')
  const axes = massMean ? of('axis') : [] // mass-mean axes have no clusters to show
  const fitted = of('values') // their nodes are their values: read across layers as any lens with nodes
  const legacy = of('legacy')

  return (
    <>
      <label className={picker} style={{ gridTemplateColumns: `auto ${LEAST}` }}>
        Capture
        <select value={view.session} onChange={e => chooseSession(e.target.value)}
          title={session && locked ? `${session.session_name}. ${LOCKED}` : session?.session_name}
          disabled={visitor || locked} className={`${ctrl} max-w-[260px]`}>
          <option value="">Choose a capture…</option>
          {sessions.filter(s => s.state === 'completed').map(s => (
            <option key={s.session_id} value={s.session_id}>{s.session_name}</option>
          ))}
        </select>
      </label>
      {/* on a laptop's width never wider than 144 pixels, so that a long target word does not take the
          pickers' room, and shortened further only when the bar is still too tight. Its title keeps the whole of it */}
      {session && (
        <span className="min-w-0 max-w-36 min-[1440px]:max-w-none shrink truncate text-xs text-gray-400"
          title={`${session.probe_count} items${session.target_word ? ` · "${session.target_word}"` : ''}`}>
          {session.probe_count} items{session.target_word && ` · "${session.target_word}"`}
        </span>
      )}
      <label className={picker} style={{ gridTemplateColumns: `auto ${LEAST}` }}>
        Lens
        <select value={view.lens ? lensKey(view.legacy, view.lens) : ''} onChange={e => chooseLens(e.target.value)}
          title={view.lens || undefined} disabled={visitor || !view.session} className={`${ctrl} max-w-[300px]`}>
          <option value="">{lenses.length ? 'Choose a lens…' : 'No lenses yet'}</option>
          {made.length > 0 && <optgroup label="Lenses">
            {made.map(l => <option key={l.name} value={lensKey(false, l.name)}>{l.name}</option>)}
          </optgroup>}
          {axes.length > 0 && <optgroup label="Mass-mean axes">
            {axes.map(l => <option key={l.name} value={lensKey(false, l.name)}>{l.name}</option>)}
          </optgroup>}
          {fitted.length > 0 && <optgroup label="Lenses of designed values">
            {fitted.map(l => <option key={l.name} value={lensKey(false, l.name)}>{l.name}</option>)}
          </optgroup>}
          {legacy.length > 0 && <optgroup label="Legacy schemas">
            {legacy.map(l => <option key={l.name} value={lensKey(true, l.name)}>{l.name}</option>)}
          </optgroup>}
        </select>
      </label>
    </>
  )
}
