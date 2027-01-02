// The bar across the top (ROOM-13): the page (Layers, Build, or the institute's rooms with the room
// you're in), the jump box, the capture and lens where a page reads them (the observatory, the lens
// workshop, a lab, and Layers and Build until they retire), background jobs, and the MUD's connection
// with the viewer's role. Visitors only look; a lab holds its capture, on its page and wherever the
// page is while the character stands in it (utils/rooms.ts: locksCapture). The name of a room whose
// page keeps no header opens its doors (ROOM-48); the other rooms list theirs on the page.
import { NavLink, useLocation } from 'react-router-dom'
import type { RoomContext } from '../../types/evennia'
import type { InstituteLayout } from '../../types/institute'
import type { ConnectionStatus } from '../../hooks/useEvennia'
import type { UpdateView, ViewState } from '../../hooks/useViewState'
import type { AppEvents } from '../../hooks/useAppEvents'
import { activeJobs } from '../../utils/jobs'
import { HALL_PATH, findRoom, isWorkbench, locksCapture, onWorkshop, readsLens, viewSearch } from '../../utils/rooms'
import { accentOf } from '../../theme/accents'
import { Popover } from '../controls'
import Doors from '../rooms/Doors'
import JobsMenu from './JobsMenu'
import JumpBox from './JumpBox'
import LensPickers from './LensPickers'

interface TopBarProps {
  view: ViewState
  update: UpdateView
  room: RoomContext | null
  mudStatus: ConnectionStatus
  events: AppEvents // live jobs and lens changes
  layout: InstituteLayout | null // the institute, once it has loaded
}

const STATUS_DOT: Record<ConnectionStatus, string> = {
  connected: 'bg-green-500', connecting: 'bg-amber-400', reconnecting: 'bg-amber-400', disconnected: 'bg-red-500',
}
const ROOMS = '/rooms/'

export default function TopBar({ view, update, room, mudStatus, events, layout }: TopBarProps) {
  const { pathname, search } = useLocation()
  const inRooms = pathname.startsWith(ROOMS)
  const here = inRooms && layout ? findRoom(layout, decodeURIComponent(pathname.slice(ROOMS.length))) : null
  const visitor = room?.role === 'visitor'
  const keep = viewSearch(search) // the lens view's state, without a page's own keys
  const tab = ({ isActive }: { isActive: boolean }) =>
    `px-2.5 py-1 text-xs rounded ${isActive ? 'bg-gray-800 text-white' : 'text-gray-700 hover:bg-gray-200'}`

  return (
    // on a laptop's width the parts stand a little closer, so that all of them fit on the one line
    <div className="flex items-center gap-2 min-[1440px]:gap-3 bg-gray-50 border-b border-gray-300 px-3 py-1.5">
      <span className="text-sm font-semibold text-gray-900">OpenLLMRI</span>
      <nav className="flex gap-1">
        <NavLink to={`/layers${keep}`} className={tab}>Layers</NavLink>
        <NavLink to={`/build${keep}`} className={tab}>Build</NavLink>
        <NavLink to={`${HALL_PATH}${keep}`} className={() => tab({ isActive: inRooms })}>Institute</NavLink>
      </nav>
      <JumpBox layout={layout} />
      {here && layout && (
        // the room's name is shown whole, however long: in a tight bar the pickers narrow, then the item count shortens
        // keyed by the room, so that a menu left open closes when a door is taken
        <span key={here.id} className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-gray-800" title={`${here.name}: ${here.summary}`}>
          <span aria-hidden className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: accentOf(here, layout).strong }} />
          {isWorkbench(here) ? (
            <Popover label={`${here.name}: its doors`} trigger={
              <button type="button" className="flex items-center gap-1 whitespace-nowrap rounded font-medium hover:text-black
                focus-visible:outline-2 focus-visible:outline-blue-600">
                {here.name}
                {/* the mark that the name opens something: drawn, so that the name stays the only text */}
                <svg aria-hidden viewBox="0 0 8 5" className="h-[5px] w-2 shrink-0 text-gray-500">
                  <path d="M0.75 0.75 4 4l3.25-3.25" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            }>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">Doors</p>
              <Doors layout={layout} room={here} look="list" />
            </Popover>
          ) : <span className="whitespace-nowrap">{here.name}</span>}
        </span>
      )}
      {readsLens(pathname, layout) && <LensPickers view={view} update={update} visitor={visitor}
        locked={locksCapture(pathname, layout, room?.roomType)} lensRevision={events.lensRevision} massMean={onWorkshop(pathname, layout)} />}
      <div className="flex-1" />
      <JobsMenu jobs={activeJobs(events.jobs)} canCancel={!visitor} />
      {room && (
        <span className={`text-[10px] font-medium rounded px-1.5 py-0.5 border ${visitor
          ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-green-100 text-green-800 border-green-300'}`}>
          {visitor ? 'Visitor' : 'Researcher'}
        </span>
      )}
      <span className="flex items-center gap-1 text-xs text-gray-600" title={`MUD: ${mudStatus}`}>
        <span className={`inline-block w-2 h-2 rounded-full ${STATUS_DOT[mudStatus]}`} />
        MUD
      </span>
    </div>
  )
}
