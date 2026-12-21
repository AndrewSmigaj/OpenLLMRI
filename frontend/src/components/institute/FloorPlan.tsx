// The institute's floor plan (ROOM-19), drawn from data/institute/layout.yaml as a plan with walls and
// doors. A click (or Enter) chooses a room; a double click goes into a room that has a page. The
// drawing fits the box it is given, keeping its shape, from the box's top left corner.
import { useMemo } from 'react'
import type { InstituteLayout, InstituteRoom } from '../../types/institute'
import { DOOR, SCALE, floorPlan, roomFill, visitorRooms, wrapWords } from '../../utils/instituteMap'

const WALL = '#374151'
const CHOSEN = '#2563eb'

interface FloorPlanProps {
  layout: InstituteLayout
  selected: string
  choose: (room: InstituteRoom) => void
  enter: (room: InstituteRoom) => void
  svgRef: React.RefObject<SVGSVGElement | null>
}

export default function FloorPlan({ layout, selected, choose, enter, svgRef }: FloorPlanProps) {
  const plan = useMemo(() => floorPlan(layout), [layout])
  const visitors = useMemo(() => visitorRooms(layout), [layout])
  return (
    <svg ref={svgRef} width="100%" height="100%" viewBox={`0 0 ${plan.width} ${plan.height}`}
      preserveAspectRatio="xMinYMin meet" style={{ maxWidth: plan.width * 1.4 }}
      xmlns="http://www.w3.org/2000/svg" fontFamily="ui-sans-serif, system-ui, sans-serif" role="group"
      aria-label="Floor plan of the institute">
      <defs>
        <pattern id="corridor" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#f3f4f6" />
          <circle cx="3" cy="3" r="0.8" fill="#9ca3af" />
        </pattern>
      </defs>
      {plan.rooms.map(({ room, x, y, w, h }) => {
        const chosen = room.id === selected
        const lines = room.corridor ? [] : wrapWords(room.name, Math.max(8, Math.floor(w / 7)))
        return (
          <g key={room.id} onClick={() => choose(room)} onDoubleClick={() => enter(room)} style={{ cursor: 'pointer' }}
            role="button" tabIndex={0} aria-label={room.name} aria-pressed={chosen}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(room) } }}>
            <rect x={x} y={y} width={w} height={h}
              fill={room.corridor ? 'url(#corridor)' : roomFill(room, layout, visitors)} />
            {chosen && <rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill="none" stroke={CHOSEN} strokeWidth={2.5} />}
            {lines.map((line, i) => (
              <text key={i} x={x + w / 2} y={y + h / 2 + (i - (lines.length - 1) / 2) * 14 + 4} textAnchor="middle"
                fontSize={12} fontWeight={room.opens === 'department' || room.opens === 'entrance' ? 700 : 500}
                fill="#111827">{line}</text>
            ))}
          </g>
        )
      })}
      {plan.walls.map((wall, i) => (
        <line key={i} x1={wall.x1} y1={wall.y1} x2={wall.x2} y2={wall.y2} stroke={WALL} strokeWidth={2.5}
          strokeLinecap="square" />
      ))}
      {plan.entrance && (
        <text x={plan.entrance.x} y={plan.entrance.y + 11} textAnchor="middle" fontSize={10} fill="#6b7280">
          entrance
        </text>
      )}
      <text x={plan.width - 12} y={plan.height - 2} textAnchor="end" fontSize={9} fill="#9ca3af">
        {`a gap in a wall is a door (${(DOOR / SCALE).toFixed(1)} m)`}
      </text>
    </svg>
  )
}
