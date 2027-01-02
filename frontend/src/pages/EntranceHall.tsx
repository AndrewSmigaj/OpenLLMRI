// The entrance hall's body (ROOM-2): the map of the institute, as drawn in the new app's step 1, beside
// the details of the room chosen on it. The room chosen is kept in the address (`pick`), so a link
// reopens it; "Go in" or a double click opens a room's page. Above the map, one line says what the MUD
// is and how to look around in it (ROOM-47). The map is drawn across the pane's width, and the pane
// scrolls down to the rest of the building (ROOM-46).
import { useRef } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import type { InstituteLayout, InstituteRoom, RosterReport } from '../types/institute'
import { dataJson, download } from '../utils/exportFigure'
import { findRoom, hasPage, roomLocation } from '../utils/rooms'
import { Button } from '../components/controls'
import FloorPlan from '../components/institute/FloorPlan'
import ResidentCard from '../components/institute/ResidentCard'
import RoomDetails from '../components/institute/RoomDetails'
import { people, peopleIn } from '../utils/roster'

const LAYOUT_FILE = 'data/institute/layout.yaml'

function recipe(layout: InstituteLayout) {
  return { what: 'the institute floor plan', layout: LAYOUT_FILE, version: layout.version,
           exported: new Date().toISOString(), link: window.location.href }
}

interface EntranceHallProps {
  layout: InstituteLayout
  problems: string[]
  roomId: string // the hall's own id, for who stands in it
  roster: RosterReport | null
}

export default function EntranceHall({ layout, problems, roomId, roster }: EntranceHallProps) {
  const [params, setParams] = useSearchParams()
  const { search } = useLocation()
  const navigate = useNavigate()
  const svgRef = useRef<SVGSVGElement | null>(null)
  const picked = findRoom(layout, params.get('pick') ?? '')
  const everyone = new Map(people(roster).map(p => [p.id, p]))
  const inHall = peopleIn(roster, roomId)

  const choose = (room: InstituteRoom) => {
    const next = new URLSearchParams(params)
    next.set('pick', room.id)
    setParams(next, { replace: true })
  }
  const enter = (room: InstituteRoom) => { if (hasPage(room)) navigate(roomLocation(room.id, search)) }

  const exportSvg = () => {
    if (!svgRef.current) return
    const text = svgRef.current.outerHTML.replace('<defs>',
      `<metadata>${JSON.stringify(recipe(layout)).replace(/</g, '&lt;')}</metadata><defs>`)
    download('institute-plan.svg', new Blob([text], { type: 'image/svg+xml' }))
  }
  const exportJson = () => download('institute-layout.json', dataJson({ layout }, recipe(layout)))

  return (
    <div className="flex h-full min-h-0">
      <section className="flex min-w-0 flex-1 flex-col overflow-auto p-4" aria-label="Map of the institute">
        <div className="mb-2 flex flex-wrap items-baseline gap-3">
          <h2 className="text-base font-semibold text-ink">{layout.title || 'The institute'}</h2>
          <span className="text-xs text-ink-muted">Drawn from <code>{LAYOUT_FILE}</code></span>
          <span className="ml-auto flex gap-1">
            <Button onClick={exportSvg}>SVG</Button>
            <Button onClick={exportJson}>JSON</Button>
          </span>
        </div>
        {layout.about && <p className="mb-3 max-w-3xl text-sm text-ink-muted">{layout.about}</p>}
        {/* what the MUD is, said once, where a newcomer starts (ROOM-47) */}
        <p className="mb-3 max-w-3xl text-sm text-ink-muted">
          The institute is also a text world, a MUD. The terminal below walks these same rooms: type{' '}
          <code className="rounded-control bg-panel-quiet px-1 py-0.5 text-xs text-ink">connect guest</code> to look around.
        </p>
        {problems.length > 0 && (
          <div className="mb-3 rounded-control border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
            <p className="font-semibold">The layout isn't whole yet:</p>
            <ul className="list-disc pl-5">{problems.map(p => <li key={p}>{p}</li>)}</ul>
          </div>
        )}
        {/* the map is as wide as the pane, so its names can be read; the pane scrolls to the rest of it */}
        <div className="shrink-0">
          <FloorPlan layout={layout} selected={picked?.id ?? ''} choose={choose} enter={enter} svgRef={svgRef} />
        </div>
      </section>
      <aside className="w-80 shrink-0 overflow-auto border-l border-line bg-panel p-4" aria-label="The room chosen">
        <RoomDetails layout={layout} room={picked} here={picked ? peopleIn(roster, picked.id) : []} enter={enter} />
        {inHall.length > 0 && (
          <section className="mt-4 space-y-2 border-t border-line pt-3" aria-label="In the hall">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">In the hall</h2>
            {inHall.map(p => <ResidentCard key={p.id} person={p} others={everyone} />)}
          </section>
        )}
      </aside>
    </div>
  )
}
