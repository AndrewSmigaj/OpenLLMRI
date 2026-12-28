// The view's state lives in the URL, so a deep link, a command from Claude Code or the MUD, an
// exported figure's recipe and a screenshot all name the same view.
import { useCallback, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { GRADIENT_SCHEMES, type GradientScheme } from '../color/scheme'

export const ZOOMS = [6, 12, 24] as const
export type Zoom = typeof ZOOMS[number]
export const RANKS = [1, 2, 3, 4] as const
export const ALL_RANKS = 0 // the expert chart's weighted view of all four ranks
export type LowerTab = 'members' | 'output' | 'routes' | 'experts'
export const FILLS = ['charts', 'd3', 'lower', 'side'] as const
export type Fill = typeof FILLS[number] | '' // a Layers panel filling the workspace (DESIGN.md E2)
// The observatory's panels that fold to their title lines (ROOM-12); the 3-D view's fold is `d3`
export const FOLDS = ['clusters', 'experts', 'lower', 'side'] as const
export type Fold = typeof FOLDS[number]

// The folded panels a value names: a list, or one string with spaces or commas between; in a fixed
// order, anything else dropped (a command or an address may carry anything)
export function readFolds(value: unknown): Fold[] {
  const named = Array.isArray(value) ? value.map(String) : typeof value === 'string' ? value.split(/[\s,]+/) : []
  return FOLDS.filter(fold => named.includes(fold))
}

// The lens workshop's panels that open on its bench (ROOM-38), in the order the bench shows them. A
// new lens is made in one panel that shows one approach at a time (LENS-60): `build` opens it on the
// form for nodes per layer, `massmean` on the form for a mass-mean axis, `values` on the form for
// designed values; `preview` is the one-layer preview beside the first. The rest are the chosen
// lens's sections.
export const OPEN_PANELS = ['build', 'massmean', 'values', 'preview', 'compare', 'results', 'layers', 'validation', 'versions', 'tune',
  'tuning', 'axes', 'report'] as const
export type OpenPanel = typeof OPEN_PANELS[number]
// The new-lens panel's forms: one is open at a time
export const NEW_LENS_FORMS = ['build', 'massmean', 'values'] as const satisfies readonly OpenPanel[]
export type NewLensForm = typeof NEW_LENS_FORMS[number]
const isForm = (id: string): id is NewLensForm => (NEW_LENS_FORMS as readonly string[]).includes(id)

// The open panels a value names, read as the folds are: a list or one string, in a fixed order,
// anything else dropped. The new-lens panel shows one form, so of its forms' ids the first named wins.
export function readOpen(value: unknown): OpenPanel[] {
  const named = Array.isArray(value) ? value.map(String) : typeof value === 'string' ? value.split(/[\s,]+/) : []
  const first = named.find(isForm)
  return OPEN_PANELS.filter(id => named.includes(id) && (!isForm(id) || id === first))
}

export interface ViewState {
  session: string
  lens: string
  legacy: boolean
  layer: number // the first layer in view
  zoom: Zoom
  color: string // the colour axis
  color2: string // a second axis shown in the same colour, or 'none'
  fade: string // with a second axis: the value it fades toward grey; '' shows it as lightness
  stripes: boolean // nodes show their exact shares as bands
  only: string // a value of the colour axis shown alone, the others muted (ROOM-32); '' shows all
  keep: string // the view narrowed to chosen values, "axis:value|value;axis:value" (APP-38); '' holds every item
  attn: string // the lens on attention's write shown in the row under the charts (APP-37); '' leaves the row folded
  gradient: GradientScheme
  rank: number // the expert chart's rank, 1 to 4, or 0 for all four weighted by the model's own weights
  top: number | null // links kept per layer in the expert chart; null keeps all
  sel: string // the selected node, link ("source>target") or item ("probe:<id>"); '' for none
  step: number | null // the step (an agent's tick, a context step) the selection lights; null for every step
  tab: LowerTab
  d3: boolean // the 3-D view's panel is shown (folded when false)
  fill: Fill
  fold: Fold[] // the observatory's folded panels
  open: OpenPanel[] // the lens workshop's open panels
}

export const DEFAULT_VIEW: ViewState = {
  session: '', lens: '', legacy: false, layer: 0, zoom: 6, color: 'label', color2: 'none', fade: '',
  stripes: false, only: '', keep: '', attn: '', gradient: 'red-blue', rank: 1, top: 10, sel: '', step: null, tab: 'members', d3: true, fill: '',
  fold: [], open: [],
}

const isZoom = (n: number): n is Zoom => (ZOOMS as readonly number[]).includes(n)

export function parseView(params: URLSearchParams): ViewState {
  const get = (key: string) => params.get(key)
  const int = (key: string, fallback: number, ok: (n: number) => boolean) => {
    const raw = get(key)
    const n = Number(raw)
    return raw !== null && Number.isInteger(n) && ok(n) ? n : fallback
  }
  const gradient = get('grad')
  const tab = get('tab')
  const step = int('step', -1, n => n >= 0)
  return {
    session: get('session') ?? '',
    lens: get('lens') ?? '',
    legacy: get('legacy') === '1',
    layer: int('layer', 0, n => n >= 0),
    zoom: int('zoom', DEFAULT_VIEW.zoom, isZoom) as Zoom,
    color: get('color') || DEFAULT_VIEW.color,
    color2: get('color2') || DEFAULT_VIEW.color2,
    fade: get('fade') ?? DEFAULT_VIEW.fade,
    stripes: get('stripes') === '1',
    only: get('only') ?? DEFAULT_VIEW.only,
    keep: get('keep') ?? DEFAULT_VIEW.keep,
    attn: get('attn') ?? DEFAULT_VIEW.attn,
    gradient: gradient && gradient in GRADIENT_SCHEMES ? gradient as GradientScheme : DEFAULT_VIEW.gradient,
    rank: int('rank', DEFAULT_VIEW.rank, n => n >= 0 && n <= 4),
    top: get('top') === 'all' ? null : int('top', DEFAULT_VIEW.top ?? 10, n => n > 0),
    sel: get('sel') ?? '',
    step: step < 0 ? null : step,
    tab: tab === 'output' || tab === 'routes' || tab === 'experts' ? tab : 'members',
    d3: get('d3') !== '0',
    fill: (FILLS as readonly string[]).includes(get('fill') ?? '') ? get('fill') as Fill : '',
    fold: readFolds(get('fold')),
    open: readOpen(get('open')),
  }
}

// Only what differs from the defaults goes into the URL, so links stay short.
export function viewQuery(view: ViewState): URLSearchParams {
  const out = new URLSearchParams()
  const put = (key: string, value: string, fallback: string) => { if (value !== fallback) out.set(key, value) }
  const show = (top: number | null) => (top === null ? 'all' : String(top))
  put('session', view.session, DEFAULT_VIEW.session)
  put('lens', view.lens, DEFAULT_VIEW.lens)
  if (view.legacy) out.set('legacy', '1')
  put('layer', String(view.layer), String(DEFAULT_VIEW.layer))
  put('zoom', String(view.zoom), String(DEFAULT_VIEW.zoom))
  put('color', view.color, DEFAULT_VIEW.color)
  put('color2', view.color2, DEFAULT_VIEW.color2)
  put('fade', view.fade, DEFAULT_VIEW.fade)
  if (view.stripes) out.set('stripes', '1')
  put('only', view.only, DEFAULT_VIEW.only)
  put('keep', view.keep, DEFAULT_VIEW.keep)
  put('attn', view.attn, DEFAULT_VIEW.attn)
  put('grad', view.gradient, DEFAULT_VIEW.gradient)
  put('rank', String(view.rank), String(DEFAULT_VIEW.rank))
  put('top', show(view.top), show(DEFAULT_VIEW.top))
  put('sel', view.sel, DEFAULT_VIEW.sel)
  if (view.step !== null) out.set('step', String(view.step))
  put('tab', view.tab, DEFAULT_VIEW.tab)
  if (!view.d3) out.set('d3', '0')
  put('fill', view.fill, DEFAULT_VIEW.fill)
  if (view.fold.length) out.set('fold', view.fold.join(' '))
  if (view.open.length) out.set('open', view.open.join(' '))
  return out
}

// A change to the view: the fields to set, or a function of the view as the address has it now (for
// a change that depends on what is there, such as folding one more panel)
export type ViewPatch = Partial<ViewState> | ((current: ViewState) => Partial<ViewState>)
export type UpdateView = (patch: ViewPatch, options?: { replace?: boolean }) => void

// The view and a setter that merges a patch into the URL. The setter reads the address bar at call
// time, so consecutive or late updates (a MUD message, a finished job) compose instead of
// overwriting each other. Discrete changes add a history entry; pass `replace` for continuous ones.
export function useViewState(): [ViewState, UpdateView] {
  const { search } = useLocation()
  const navigate = useNavigate()
  const view = useMemo(() => parseView(new URLSearchParams(search)), [search])
  const update = useCallback<UpdateView>((patch, options) => {
    const current = parseView(new URLSearchParams(window.location.search))
    const change = typeof patch === 'function' ? patch(current) : patch
    navigate({ search: `?${viewQuery({ ...current, ...change })}` }, { replace: options?.replace ?? false })
  }, [navigate])
  return [view, update]
}
