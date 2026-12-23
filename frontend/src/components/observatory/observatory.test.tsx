// @vitest-environment jsdom
import '../../test/dom'
import { describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { AxisControlsState } from '../../hooks/useAxisControls'
import type { LensFlowsState } from '../../hooks/useLensFlows'
import type { ReadingData } from '../../hooks/useReadingData'
import type { StepReading } from '../../hooks/useStepReading'
import { DEFAULT_VIEW, type ViewState } from '../../hooks/useViewState'
import type { RouteAnalysisResponse } from '../../types/api'
import type { Keep } from '../../utils/narrowing'
import FlowsPanel from './FlowsPanel'
import NarrowControl from './NarrowControl'
import ViewBar from './ViewBar'

// jsdom has no canvas: the charts themselves are checked in the browser
vi.mock('../charts/AllLayerSankeyView', () => ({ default: ({ top }: { top?: number | null }) => <p>a chart{top === undefined ? '' : `, links ${top ?? 'all'}`}</p> }))

const routes = { nodes: [], links: [], window_layers: [0, 1, 2, 3] } as unknown as RouteAnalysisResponse
const flows: LensFlowsState = { flows: null, routes, loading: false, error: null }
const DARK = { cluster: null, expert: null }
const colours = { input: { axis: 'label', values: ['a', 'b'], gradient: 'red-blue' as const }, output: null, stripes: false }

function renderFlows(view: Partial<ViewState> = {}, extra: Partial<Parameters<typeof FlowsPanel>[0]> = {}) {
  const update = vi.fn()
  const onFold = vi.fn()
  render(<FlowsPanel cluster={flows} expert={flows} view={{ ...DEFAULT_VIEW, session: 's1', lens: 'tank', ...view }} update={update}
    colours={colours} lit={DARK} ghosts={DARK} pipelines={{ cluster: [{ id: 'CP1', title: 'CP1: L3–L9, 30 members', marked: true }], expert: [{ id: 'P1', title: 'P1: L2–L9, 40 members', marked: false }] }}
    folded={{ clusters: false, experts: false }} onFold={onFold} filled={false} onFill={() => undefined} visitor={false}
    onExport={() => undefined} {...extra} />)
  return { update, onFold }
}

describe("the observatory's charts", () => {
  it('shows both charts, each folding to its header', async () => {
    const { onFold } = renderFlows()
    expect(screen.getAllByText(/^a chart/)).toHaveLength(2)
    await userEvent.click(screen.getByRole('button', { name: 'Fold Experts' }))
    expect(onFold).toHaveBeenLastCalledWith('experts', true)
  })

  it("keeps a folded chart's header, without its controls", async () => {
    const { onFold } = renderFlows({}, { folded: { clusters: false, experts: true } })
    expect(screen.getAllByText(/^a chart/)).toHaveLength(1)
    expect(screen.queryByRole('radiogroup', { name: 'Rank' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'Open Experts' }))
    expect(onFold).toHaveBeenLastCalledWith('experts', false)
  })

  it('sets the layers in view, named by how many layers show, and the layer from the strip', async () => {
    const { update } = renderFlows()
    expect(screen.getByRole('radiogroup', { name: 'Layers in view' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: '7 layers in view' }).getAttribute('aria-checked')).toBe('true') // six steps join seven layers
    await userEvent.click(screen.getByRole('radio', { name: '13 layers in view' }))
    expect(update).toHaveBeenLastCalledWith({ zoom: 12 })
    await userEvent.click(screen.getByRole('radio', { name: 'All layers in view' }))
    expect(update).toHaveBeenLastCalledWith({ zoom: 24 })
    const strip = screen.getByRole('navigation', { name: 'Layers' })
    expect(strip.querySelectorAll('[aria-current]')).toHaveLength(4) // every layer is in view
    await userEvent.click(screen.getByRole('button', { name: 'Go to L2' }))
    expect(update).toHaveBeenLastCalledWith({ layer: 0 }) // nothing further to scroll to
  })

  it('changes the rank, ending an expert selection with it', async () => {
    const { update } = renderFlows({ sel: 'L3E7' })
    await userEvent.click(screen.getByRole('radio', { name: 'Rank 3' }))
    expect(update).toHaveBeenLastCalledWith({ rank: 3, sel: '' })
    await userEvent.click(screen.getByRole('radio', { name: 'All four ranks' }))
    expect(update).toHaveBeenLastCalledWith({ rank: 0, sel: '' })
  })

  it('keeps a cluster selection when the rank changes, and lights a pipeline from its chip', async () => {
    const { update } = renderFlows({ sel: 'L3C1' })
    await userEvent.click(screen.getByRole('radio', { name: 'Rank 2' }))
    expect(update).toHaveBeenLastCalledWith({ rank: 2 })
    await userEvent.click(screen.getByRole('button', { name: 'P1' }))
    expect(update).toHaveBeenLastCalledWith({ sel: 'pipe:P1' })
  })

  it("offers each chart's pipelines on its own line, and marks a chip that lines up with the other chart's choice", async () => {
    const { update } = renderFlows({ sel: 'pipe:P1' })
    const chip = screen.getByRole('button', { name: 'CP1' })
    expect(chip.getAttribute('data-marked')).toBe('true')
    expect(chip.getAttribute('title')).toBe('CP1: L3–L9, 30 members')
    expect(screen.getByRole('button', { name: 'P1' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'P1' }).hasAttribute('data-marked')).toBe(false)
    await userEvent.click(chip)
    expect(update).toHaveBeenLastCalledWith({ sel: 'pipe:CP1' })
    await userEvent.click(screen.getByRole('button', { name: 'P1' })) // pressed again, it lets go
    expect(update).toHaveBeenLastCalledWith({ sel: '' })
  })

  it('shows the strongest links or all of them; a visitor leaves that as it is', async () => {
    const { update } = renderFlows()
    expect(screen.getByText('a chart, links 10')).toBeTruthy()
    await userEvent.click(screen.getByRole('radio', { name: 'all' }))
    expect(update).toHaveBeenLastCalledWith({ top: null })
    screen.getByRole('slider', { name: 'how many' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(update).toHaveBeenLastCalledWith({ top: 11 }, { replace: true })
  })

  it('says what share of the routing the strongest links draw, and nothing when every link is drawn', () => {
    const link = (source: string, target: string, value: number) => ({ source, target, value })
    const busy = { ...flows, routes: { ...routes, links: [link('L0E1', 'L1E1', 6), link('L0E2', 'L1E2', 2)] } as unknown as RouteAnalysisResponse }
    renderFlows({ top: 1 }, { expert: busy })
    expect(screen.getByText('75% drawn')).toBeTruthy()
    cleanup()
    renderFlows({ top: null }, { expert: busy })
    expect(screen.queryByText(/% drawn/)).toBeNull()
  })

  it('lets a visitor look at the links setting without changing it', () => {
    renderFlows({}, { visitor: true })
    expect(screen.getByRole('radio', { name: 'top' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('radio', { name: 'Rank 2' }).hasAttribute('disabled')).toBe(false) // looking at another rank is looking
  })
})

const AXES = {
  allAxes: [{ id: 'label', label: 'label', values: ['aquarium', 'vehicle'] }, { id: 'register', label: 'register', values: ['casual', 'technical'] }],
  outputAxes: [], axisValues: {}, colorAxis: { id: 'label', label: 'label', values: ['aquarium', 'vehicle'] }, secondAxis: undefined,
  fadeValue: '', shapeAxis: undefined, shapeAxisId: 'none', input: { axis: 'label', values: ['aquarium', 'vehicle'], gradient: 'red-blue' },
  output: null, stripes: false, gradient: 'red-blue', outputChoice: { axis: '', axis2: 'none', gradient: 'purple-green' },
  only: '', setOnly: vi.fn(),
  setColorAxisId: vi.fn(), setSecondAxisId: vi.fn(), setFadeValue: vi.fn(), setGradient: vi.fn(), setStripes: vi.fn(),
  setShapeAxisId: vi.fn(), setOutputColorAxisId: vi.fn(), setOutputColorAxis2Id: vi.fn(), setOutputGradient: vi.fn(),
} as unknown as AxisControlsState

// The view as it is with nothing narrowed, and narrowed to one value
const narrowingOf = (keep: Keep, count: number): ReadingData['narrowing'] => ({
  keep, on: Object.keys(keep).length > 0, kept: Object.keys(keep).length ? new Set(['p1', 'p2']) : null, count, total: 6,
  counts: { label: { aquarium: 2, vehicle: 4 }, register: { casual: 3, technical: 3 } }, set: vi.fn(),
})
const WHOLE = narrowingOf({}, 6)
const VALUED = { ...AXES, axisValues: { label: ['aquarium', 'vehicle'], register: ['casual', 'technical'] } } as unknown as AxisControlsState

const reading = (extra: Partial<StepReading> = {}): StepReading => ({
  covered: true, listed: null, reading: null, read: vi.fn(), error: null,
  runner: { job: null, running: false, starting: false, error: null } as unknown as StepReading['runner'], ...extra,
})

describe("the observatory's bar", () => {
  it('sets the colour axis and stripes, with the legend always on', async () => {
    render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    expect(screen.getByText('aquarium')).toBeTruthy() // the legend
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Colour' }), 'register')
    expect(AXES.setColorAxisId).toHaveBeenLastCalledWith('register')
    await userEvent.click(screen.getByRole('switch', { name: 'Stripes' }))
    expect(AXES.setStripes).toHaveBeenLastCalledWith(true)
  })

  it('shows one value alone from a press on its legend entry, marking it pressed and dimming the rest', async () => {
    const { unmount } = render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    expect(screen.getByRole('button', { name: 'aquarium' }).getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(screen.getByRole('button', { name: 'aquarium' }))
    expect(AXES.setOnly).toHaveBeenLastCalledWith('aquarium')
    unmount()
    const alone = { ...AXES, only: 'aquarium', input: { ...AXES.input, only: 'aquarium' } } as AxisControlsState
    render(<ViewBar axes={alone} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    expect(screen.getByRole('button', { name: 'aquarium' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'vehicle' }).className).toContain('opacity-45')
  })

  it('keeps the rest of the colour settings behind More, closed with Escape', async () => {
    render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    expect(screen.queryByRole('combobox', { name: 'Second axis' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'More colour settings' }))
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Second axis' }), 'register')
    expect(AXES.setSecondAxisId).toHaveBeenLastCalledWith('register')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Shape axis of the 3-D view' }), 'label')
    expect(AXES.setShapeAxisId).toHaveBeenLastCalledWith('label')
    await userEvent.keyboard('{Escape}')
    expect(screen.queryByRole('combobox', { name: 'Second axis' })).toBeNull()
  })

  it('lets a visitor see the colours and change none', () => {
    render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} steps={null} visitor />)
    expect(screen.getByRole('combobox', { name: 'Colour' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('switch', { name: 'Stripes' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByRole('button', { name: 'More colour settings' }).hasAttribute('disabled')).toBe(true)
    expect(screen.queryByRole('button', { name: 'aquarium' })).toBeNull() // the legend's values are not buttons
  })

  it('chooses the step the selection lights, and offers to read a step the lens was not built on', async () => {
    const onStep = vi.fn()
    const state = reading({ covered: false })
    const { rerender } = render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} visitor={false}
      steps={{ label: 'Tick', steps: [0, 1], step: null, onStep, reading: reading() }} />)
    expect(screen.getByRole('radio', { name: 'Every tick' }).getAttribute('aria-checked')).toBe('true')
    await userEvent.click(screen.getByRole('radio', { name: 'Tick 0' }))
    expect(onStep).toHaveBeenLastCalledWith(0)
    rerender(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} visitor={false} steps={{ label: 'Tick', steps: [0, 1], step: 0, onStep, reading: state }} />)
    await userEvent.click(screen.getByRole('button', { name: 'Read tick 0 through this lens' }))
    expect(state.read).toHaveBeenCalledOnce()
    await userEvent.click(screen.getByRole('radio', { name: 'Every tick' }))
    expect(onStep).toHaveBeenLastCalledWith(null)
    rerender(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} visitor steps={{ label: 'Tick', steps: [0, 1], step: 0, onStep, reading: state }} />)
    expect(screen.getByRole('button', { name: 'Read tick 0 through this lens' }).hasAttribute('disabled')).toBe(true) // visitors start no jobs
  })

  it('says when a read step sits far out', () => {
    const listed = { far_out: true, max_median_percentile: 91 } as StepReading['listed']
    render(<ViewBar axes={AXES} narrowing={WHOLE} answers={[]} visitor={false}
      steps={{ label: 'Step', steps: [0, 1], step: 0, onStep: () => undefined, reading: reading({ covered: false, listed }) }} />)
    expect(screen.getByText('read through the lens, far out (median at the 91st percentile)')).toBeTruthy()
  })
})

describe('the view narrowed to chosen values', () => {
  it('says how many items the view holds, and lists every designed axis with its values and their counts', async () => {
    render(<ViewBar axes={VALUED} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    const control = screen.getByRole('button', { name: 'Items: the items the view holds' })
    expect(control.textContent).toContain('Items: all 6')
    expect(screen.queryByRole('button', { name: 'Show every item' })).toBeNull() // nothing is narrowed
    await userEvent.click(control)
    expect(screen.getByRole('group', { name: /^label/ })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'vehicle 4' }).getAttribute('aria-pressed')).toBe('false')
    await userEvent.click(screen.getByRole('button', { name: 'casual 3' }))
    expect(WHOLE.set).toHaveBeenLastCalledWith({ register: ['casual'] })
  })

  it('reads the choice on its line, adds a value to it, lets an axis go, and shows every item again in one press', async () => {
    const narrowed = narrowingOf({ label: ['aquarium'], register: ['casual'] }, 2)
    render(<ViewBar axes={VALUED} narrowing={narrowed} answers={[]} steps={null} visitor={false} />)
    const control = screen.getByRole('button', { name: 'Items: the items the view holds' })
    expect(control.textContent).toContain('Items: 2 of 6 · label: aquarium · register: casual')
    await userEvent.click(screen.getByRole('button', { name: 'Show every item' })) // the press beside the control
    expect(narrowed.set).toHaveBeenLastCalledWith({})
    await userEvent.click(control)
    expect(screen.getByRole('button', { name: 'aquarium 2' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('2 of 6 items shown')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'vehicle 4' }))
    expect(narrowed.set).toHaveBeenLastCalledWith({ label: ['aquarium', 'vehicle'], register: ['casual'] })
    await userEvent.click(screen.getByTitle('Keep every value of register again'))
    expect(narrowed.set).toHaveBeenLastCalledWith({ label: ['aquarium'] })
  })

  it('turns a value shown alone into the narrowing: the rest left out where it was greyed', async () => {
    const alone = { ...VALUED, only: 'vehicle', input: { ...AXES.input, only: 'vehicle' } } as AxisControlsState
    const narrowed = narrowingOf({ register: ['casual'] }, 3)
    render(<ViewBar axes={alone} narrowing={narrowed} answers={[]} steps={null} visitor={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'leave the rest out' }))
    expect(narrowed.set).toHaveBeenLastCalledWith({ register: ['casual'], label: ['vehicle'] }, { only: '' })
    cleanup()
    render(<ViewBar axes={VALUED} narrowing={WHOLE} answers={[]} steps={null} visitor={false} />)
    expect(screen.queryByRole('button', { name: 'leave the rest out' })).toBeNull() // only while a value is shown alone
  })

  it('gives an axis of many values a box that filters its buttons, a chosen value staying in sight', async () => {
    const orders = Array.from({ length: 14 }, (_, i) => `order ${i + 1}`)
    const onKeep = vi.fn()
    render(<NarrowControl axes={{ label: ['a', 'b'], order: orders }} counts={{ label: { a: 1, b: 1 }, order: {} }} keep={{ order: ['order 3'] }}
      shown={1} total={2} onKeep={onKeep} disabled={false} />)
    await userEvent.click(screen.getByRole('button', { name: 'Items: the items the view holds' }))
    expect(screen.queryByRole('searchbox', { name: 'Find a value of label' })).toBeNull()
    expect(screen.getAllByRole('button', { name: /^order \d+ 0$/ })).toHaveLength(14)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a value of order' }), 'order 12')
    expect(screen.getAllByRole('button', { name: /^order \d+ 0$/ }).map(b => b.textContent)).toEqual(['order 3 0', 'order 12 0'])
    await userEvent.clear(screen.getByRole('searchbox', { name: 'Find a value of order' }))
    await userEvent.type(screen.getByRole('searchbox', { name: 'Find a value of order' }), 'zebra')
    expect(screen.getAllByRole('button', { name: /^order \d+ 0$/ }).map(b => b.textContent)).toEqual(['order 3 0']) // the chosen one stays
  })

  it('lets a visitor read what the view holds and change nothing', () => {
    render(<ViewBar axes={VALUED} narrowing={narrowingOf({ label: ['aquarium'] }, 2)} answers={[]} steps={null} visitor />)
    expect(screen.getByRole('button', { name: 'Items: the items the view holds' }).hasAttribute('disabled')).toBe(true)
    expect(screen.queryByRole('button', { name: 'Show every item' })).toBeNull()
  })

  it('says why a chart is not drawn, in its place', () => {
    renderFlows({ rank: 0, keep: 'label:a' }, { expert: { flows: null, routes: null, loading: false, error: null, note: 'All four ranks cannot be narrowed yet.' } })
    expect(screen.getAllByText(/^a chart/)).toHaveLength(1)
    expect(screen.getByRole('status').textContent).toBe('All four ranks cannot be narrowed yet.')
    expect(screen.getByRole('radiogroup', { name: 'Rank' })).toBeTruthy() // ranks 1 to 4 stay a press away
  })
})
