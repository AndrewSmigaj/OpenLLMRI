// A lab room's view preset (data/labs/*.yaml) as view state. The lab's page asks the backend for it
// and opens it (ROOM-21); the old Layers and Build pages get it from the MUD's room_entered message
// when someone walks into the lab while on them, until they retire. The windows presets name (w0 to
// w3) were six-layer ranges; each becomes its first layer at zoom 6.
import type { VizPreset } from '../types/evennia'
import type { LabPreset } from '../types/institute'
import type { LensSummary } from '../types/lens'
import { GRADIENT_SCHEMES, type GradientScheme } from '../color/scheme'
import { DEFAULT_VIEW, type ViewState } from '../hooks/useViewState'
import { pageRoom } from './rooms'

const WINDOW_START: Record<string, number> = { w0: 0, w1: 5, w2: 11, w3: 17 }

export function presetView(session: string, lens: string, legacy: boolean, preset: VizPreset | undefined): ViewState {
  const gradient = preset?.gradient && preset.gradient in GRADIENT_SCHEMES
    ? preset.gradient as GradientScheme : DEFAULT_VIEW.gradient
  return {
    ...DEFAULT_VIEW,
    session, lens, legacy, gradient,
    layer: WINDOW_START[preset?.window ?? 'w0'] ?? 0,
    zoom: 6,
    color: preset?.primary_axis || DEFAULT_VIEW.color,
    top: preset?.top_routes ?? DEFAULT_VIEW.top,
  }
}

// The view a lab's page opens: the lab's capture and the lens its preset names, with the preset's
// settings. `lenses` is the capture's list, which says whether that lens is a legacy schema; a lens
// the list doesn't hold is asked for as a lens, and the reading view says what it can't load.
export function labView(preset: LabPreset, lenses: LensSummary[]): ViewState {
  const lens = preset.lens ?? ''
  const legacy = lenses.find(l => l.name === lens)?.legacy ?? false
  return presetView(preset.session_id, lens, legacy, preset.viz_preset)
}

// Whether an address's view is the lab's to keep: one of the lab's own capture, with a lens named
// (a link into the lab, a `show`, or a lens chosen there). Any other is replaced by the lab's own.
export const keepsView = (preset: LabPreset, view: ViewState) =>
  view.session === preset.session_id && view.lens !== ''

// Whether a walk into a lab loads the preset the MUD sent on the page the viewer is on: only on
// Layers and Build. On a room page the app follows the character to the lab's own page (followRoom).
export const presetHere = (entered: { session_id?: string | null }, pathname: string) =>
  Boolean(entered.session_id) && pageRoom(pathname) === null

// The old page a lab's preset opens on: Build when the viewer is in Build, otherwise Layers
export const presetPage = (pathname: string) => (pathname === '/build' ? '/build' : '/layers')
