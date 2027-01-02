// A room page's frame (ROOM-11): the room's accent set as CSS variables, so the tokens and the control
// kit inside take its colour, and its header: the accent band, the name, the department, what the
// room is for and its doors (ROOM-48). A workbench (a room whose panels need all of the window's
// height) keeps only the band: its name is in the top bar, with what it is for as the name's tooltip
// and its doors in the name's menu.
import type { ReactNode } from 'react'
import type { InstituteLayout, InstituteRoom } from '../../types/institute'
import { accentOf, accentStyle } from '../../theme/accents'
import { DoorsLine } from './Doors'

interface RoomFrameProps {
  layout: InstituteLayout
  room: InstituteRoom
  workbench?: boolean
  children: ReactNode
}

export default function RoomFrame({ layout, room, workbench = false, children }: RoomFrameProps) {
  const department = room.opens !== 'department' ? layout.departments.find(d => d.id === room.department) : undefined
  return (
    <div className="flex h-full min-h-0 flex-col bg-surface" style={accentStyle(accentOf(room, layout))}>
      <header className="shrink-0 border-b border-line bg-panel">
        <div className="h-1 bg-accent" />
        {workbench ? <h1 className="sr-only">{room.name}</h1> : (
          <div className="px-4 py-2">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h1 className="text-lg font-semibold text-ink">{room.name}</h1>
              {department && <span className="text-xs font-medium text-accent">{department.name}</span>}
            </div>
            <p className="max-w-4xl text-sm text-ink-muted">{room.summary}</p>
            <div className="mt-1"><DoorsLine layout={layout} room={room} /></div>
          </div>
        )}
      </header>
      <div className="flex-1 min-h-0 overflow-auto">{children}</div>
    </div>
  )
}
