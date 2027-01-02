// A room's page, /rooms/<room id> (ROOM-1, ROOM-9): the room's frame around its body. The entrance
// hall has its map and the greeter; the observatory reads a lens across its layers; the lens workshop
// makes and judges a capture's lenses; the studies room has every study; the cold storage room has the
// cards of everyone waiting there; a department has its scientists on duty, its boards and the study
// chosen; a lab reads its own capture through its lens; a simulation room has the scenario library and
// the agent's runs beside the terminal; the library has the institute's shelf by field and area; the
// meeting room is a placeholder until the step that builds it.
// A room in the MUD only gets its description, a short answer and its doors (ROOM-48); an id the
// layout doesn't hold gets the answer alone.
import { Link, useLocation, useParams } from 'react-router-dom'
import { useShell } from '../components/shell/shellContext'
import { DoorsLine } from '../components/rooms/Doors'
import RoomFrame from '../components/rooms/RoomFrame'
import RoomPlaceholder from '../components/rooms/RoomPlaceholder'
import WorkingHere from '../components/institute/WorkingHere'
import ColdStorage from './ColdStorage'
import Department from './Department'
import StudiesRoom from './StudiesRoom'
import { HALL_PATH, findRoom, hasPage, isWorkbench, viewSearch } from '../utils/rooms'
import EntranceHall from './EntranceHall'
import Lab from './Lab'
import Library from './Library'
import Observatory from './Observatory'
import SimulationRoom from './SimulationRoom'
import Workshop from './Workshop'

// `about`: what the place is like, for a room that has no screen to show it; `doors`: the ways on from it
function Answer({ children, pick, about, doors }: { children: React.ReactNode; pick?: string; about?: string; doors?: React.ReactNode }) {
  const { search } = useLocation()
  const query = new URLSearchParams(viewSearch(search))
  if (pick) query.set('pick', pick)
  const back = `${HALL_PATH}${query.size ? `?${query}` : ''}`
  return (
    <div className="p-6 text-sm text-ink">
      {about && <p className="mb-3 max-w-xl">{about}</p>}
      <p>{children}</p>
      {doors && <div className="mt-2">{doors}</div>}
      <p className="mt-2"><Link className="text-focus underline" to={back}>The map, in the entrance hall</Link></p>
    </div>
  )
}

export default function RoomPage() {
  const { roomId = '' } = useParams()
  const { institute, roster } = useShell()
  const { report, failed } = institute

  if (!report) {
    return <p className="p-6 text-sm text-ink-muted">{failed ? `The institute's layout didn't load: ${failed}` : 'Loading the institute…'}</p>
  }
  if (!report.layout) return <p className="p-6 text-sm text-danger">The layout file can't be read: {report.error}</p>
  const layout = report.layout
  const room = findRoom(layout, roomId)
  if (!room) return <Answer>There is no room called "{roomId}" in the institute.</Answer>
  if (!hasPage(room)) {
    const what = room.corridor ? 'a way through' : 'a place'
    return (
      <Answer pick={room.id} about={room.description} doors={<DoorsLine layout={layout} room={room} />}>
        The {room.name.toLowerCase()} is {what} in the MUD, with no page in the app.
      </Answer>
    )
  }
  // Keyed by its room: a room that is left is a page taken down, so nothing one room asked for is
  // held over into the next, which asks for its own (APP-42)
  return (
    <RoomFrame key={room.id} layout={layout} room={room} workbench={isWorkbench(room)}>
      {room.opens === 'observatory' ? <Observatory />
        : room.opens === 'lab' ? <Lab room={room} />
        : room.opens === 'workshop' ? <Workshop />
        : room.opens === 'entrance' ? <EntranceHall layout={layout} problems={report.problems} roomId={room.id} roster={roster.report} />
        : room.opens === 'studies' ? <StudiesRoom layout={layout} />
        : room.opens === 'cold_storage' ? <ColdStorage layout={layout} roomId={room.id} report={roster.report} failed={roster.failed} />
        : room.opens === 'department' ? <Department layout={layout} room={room} roster={roster.report} />
        : room.opens === 'simulation' ? <SimulationRoom layout={layout} room={room} roster={roster.report} />
        : room.opens === 'library' ? <Library layout={layout} room={room} roster={roster.report} />
        : <><WorkingHere layout={layout} roomId={room.id} report={roster.report} /><RoomPlaceholder room={room} /></>}
    </RoomFrame>
  )
}
