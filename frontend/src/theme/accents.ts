// Each room's accent colour (ROOM-11): a strong colour for its header, marks and main buttons, and a
// soft one for backgrounds. A department's rooms (the department, its lab, its simulation room) share
// the department's colour, which is also the map's tint for them; the shared rooms each have their
// own. Kept as literal colours, not only CSS variables, because the map's SVG export and the charts
// need real values.
import type { AppRoom, InstituteLayout, InstituteRoom } from '../types/institute'

export interface Accent {
  strong: string
  soft: string
}

// In the layout file's order of departments
export const DEPARTMENT_ACCENTS: Accent[] = [
  { strong: '#1d4ed8', soft: '#dbeafe' }, // blue
  { strong: '#6d28d9', soft: '#ede9fe' }, // violet
  { strong: '#047857', soft: '#d1fae5' }, // green
  { strong: '#be185d', soft: '#fce7f3' }, // pink
  { strong: '#b45309', soft: '#fef3c7' }, // amber
  { strong: '#0e7490', soft: '#cffafe' }, // cyan
]

export const NEUTRAL_ACCENT: Accent = { strong: '#374151', soft: '#f3f4f6' }

// Rooms outside the departments, by the app room they open
export const KIND_ACCENTS: Partial<Record<AppRoom, Accent>> = {
  entrance: { strong: '#c2410c', soft: '#fff7ed' },
  simulation: { strong: '#a16207', soft: '#fefce8' },
  library: { strong: '#92400e', soft: '#fffbeb' },
  observatory: { strong: '#4338ca', soft: '#eef2ff' },
  workshop: { strong: '#0f766e', soft: '#f0fdfa' },
  studies: { strong: '#155e75', soft: '#ecfeff' },
  meeting: { strong: '#57534e', soft: '#f5f5f4' },
  cold_storage: { strong: '#0369a1', soft: '#f0f9ff' },
}

export function departmentAccent(layout: InstituteLayout, department: string): Accent {
  const index = layout.departments.findIndex(d => d.id === department)
  return index < 0 ? NEUTRAL_ACCENT : DEPARTMENT_ACCENTS[index % DEPARTMENT_ACCENTS.length]
}

export function accentOf(room: InstituteRoom, layout: InstituteLayout): Accent {
  if (room.department) return departmentAccent(layout, room.department)
  return (room.opens && KIND_ACCENTS[room.opens]) || NEUTRAL_ACCENT
}

// The CSS variables a room's frame sets, so the tokens inside it take the room's colour
export const accentStyle = (accent: Accent) =>
  ({ '--accent': accent.strong, '--accent-soft': accent.soft }) as React.CSSProperties
