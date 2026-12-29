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
import { apiClient } from '../../api/client'
import type { RouteAnalysisResponse } from '../../types/api'
import type { LensSummary } from '../../types/lens'
import type { Keep } from '../../utils/narrowing'
import type { AttentionRowView } from './AttentionLine'
import FlowsPanel from './FlowsPanel'
import NarrowControl from './NarrowControl'
import ViewBar from './ViewBar'
import { VALUES_LENS } from '../../test/designedValues'
import { answering } from '../../test/lenses'
import { valuesChartNote } from '../../utils/valueNodes'

// jsdom has no canvas: the charts themselves are checked in the browser
vi.mock('../charts/AllLayerSankeyView', () => ({ default: ({ top }: { top?: number | null }) => <p>a chart{top === undefined ? '' : `, links ${top ?? 'all'}`}</p> }))

// the row's build is followed by the app's job runner, which the shell provides: here only what it is asked to start
const runner = vi.hoisted(() => ({ start: vi.fn() }))
vi.mock('../../hooks/useJobRunner', () => ({
  useJobRunner: () => ({ job: null, error: null, starting: false, running: false, start: runner.start, cancel: () => undefined }),
}))

const routes = { nodes: [], links: [], window_layers: [0, 1, 2, 3] } as unknown as RouteAnalysisResponse
const flows: LensFlowsState = { flows: null, routes, loading: false, error: null }
const DARK = { cluster: null, expert: null, attention: null }
const colours = { input: { axis: 'label', values: ['a', 'b'], gradient: 'red-blue' as const }, output: null, stripes: false }

function renderFlows(view: Partial<ViewState> = {}, extra: Partial<Parameters<typeof FlowsPanel>[0]> = {}) {
  const update = vi.fn()
  const onFold = vi.fn()
  render(<FlowsPanel cluster={flows} expert={flows} view={{ ...DEFAULT_VIEW, session: 's1', lens: 'tank', ...view }} update={update}
    colours={colours} lit={DARK} ghosts={DARK} pipelines={{ cluster: [{ id: 'CP1', title: 'CP1: L3–L9, 30 members', marked: true }], expert: [{ id: 'P1', title: 'P1: L2–L9, 40 members', marked: false }] }}
    folded={{ clusters: false, experts: false }} onFold={onFold} filled={false} onFill={() => undefined} visitor={false}
    attention={null} onExport={() => undefined} onBuilt={() => undefined} {...extra} />)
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

const lensOf = (name: string, source: string, extra: Partial<LensSummary> = {}): LensSummary => answering({
  name, kind: 'umap', legacy: false, session_id: 's1', n_items: 400, current: 'v1', settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42 },
  site: { source, token_position: 1 }, filters: { last_occurrence_only: true }, k_per_layer: [3, 2, 4, 6], ...extra,
})
const VIEWED = lensOf('framing', 'residual_stream')
const PAIR = lensOf('framing-attention', 'attention_write')
const rowOf = (extra: Partial<AttentionRowView> = {}): AttentionRowView => ({ viewed: VIEWED, pairs: [PAIR], lens: null, state: null, quiet: false, ...extra })

describe('the attention row', () => {
  it('is one line under the expert chart until it is opened', async () => {
    const { update } = renderFlows({}, { attention: rowOf() })
    expect(screen.getAllByText(/^a chart/)).toHaveLength(2)
    expect(screen.getByText('framing-attention')).toBeTruthy()
    expect(screen.queryByRole('combobox', { name: "The lens on attention's write" })).toBeNull() // one lens pairs: nothing to choose
    await userEvent.click(screen.getByRole('button', { name: 'Open Attention' }))
    expect(update).toHaveBeenLastCalledWith({ attn: 'framing-attention' })
  })

  it('opened, is a third chart; folding it ends a selection in the row, and no other', async () => {
    const { update } = renderFlows({ attn: 'framing-attention', sel: 'L3A2' }, { attention: rowOf({ lens: PAIR, state: flows }) })
    expect(screen.getAllByText(/^a chart/)).toHaveLength(3)
    await userEvent.click(screen.getByRole('button', { name: 'Fold Attention' }))
    expect(update).toHaveBeenLastCalledWith({ attn: '', sel: '' })
    cleanup()
    const kept = renderFlows({ attn: 'framing-attention', sel: 'L3C1' }, { attention: rowOf({ lens: PAIR, state: flows }) })
    await userEvent.click(screen.getByRole('button', { name: 'Fold Attention' }))
    expect(kept.update).toHaveBeenLastCalledWith({ attn: '' })
  })

  it('stays open with both charts folded, and says why a loading or a narrowed row is not drawn', () => {
    const waiting = { flows: null, routes: null, loading: false, error: null, note: 'No item of the lens has these values.' }
    renderFlows({ attn: 'framing-attention' }, { attention: rowOf({ lens: PAIR, state: waiting }), folded: { clusters: true, experts: true } })
    expect(screen.queryAllByText(/^a chart/)).toHaveLength(0)
    expect(screen.getByRole('status').textContent).toBe('No item of the lens has these values.')
    expect(screen.getByRole('button', { name: 'Fold Attention' })).toBeTruthy()
  })

  it('lists the lenses when several pair, the newest first, and shows the one chosen', async () => {
    const older = lensOf('framing-attention-k6', 'attention_write')
    const { update } = renderFlows({}, { attention: rowOf({ pairs: [PAIR, older] }) })
    const list = screen.getByRole('combobox', { name: "The lens on attention's write" }) as HTMLSelectElement
    expect([...list.options].map(option => option.value)).toEqual(['framing-attention', 'framing-attention-k6'])
    expect(list.value).toBe('framing-attention')
    await userEvent.selectOptions(list, 'framing-attention-k6')
    expect(update).toHaveBeenLastCalledWith({ attn: 'framing-attention-k6' })
  })

  it('offers to build one when no lens pairs, with the lens in view\'s recipe', async () => {
    const build = vi.spyOn(apiClient, 'buildLens').mockResolvedValue({ job_id: 'job_1', session_id: 's1', name: 'framing-attention' })
    renderFlows({}, { attention: rowOf({ pairs: [] }) })
    expect(screen.getByText("no lens on attention's write holds these items")).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Open Attention' }).hasAttribute('disabled')).toBe(true) // nothing to open
    await userEvent.click(screen.getByRole('button', { name: 'Build one' }))
    expect(runner.start).toHaveBeenCalledTimes(1)
    await runner.start.mock.calls[0][0]() // what the runner is asked to start
    expect(build).toHaveBeenCalledWith(expect.objectContaining({
      session_id: 's1', name: 'framing-attention', source: 'attention_write', token_position: 1, k_per_layer: [3, 2, 4, 6],
      n_neighbors: 15, dimensions: 6, seed: 42, created_by: 'app',
    }))
    build.mockRestore()
  })

  it('keeps the build from a visitor', () => {
    renderFlows({}, { attention: rowOf({ pairs: [] }), visitor: true })
    const offer = screen.getByRole('button', { name: 'Build one' })
    expect(offer.hasAttribute('disabled')).toBe(true)
    expect(offer.getAttribute('title')).toMatch(/^Visitors look/)
  })

  // Copied from such a lens, the build would be an ordinary UMAP lens on every item of the capture
  it('offers no build from a lens of designed values, and says why on the button', async () => {
    runner.start.mockClear()
    renderFlows({}, { attention: rowOf({ viewed: VALUES_LENS, pairs: [] }) })
    expect(screen.getByText("no lens on attention's write holds these items")).toBeTruthy()
    const offer = screen.getByRole('button', { name: 'Build one' })
    expect(offer.hasAttribute('disabled')).toBe(true)
    expect(offer.getAttribute('title')).toMatch(/lens of designed values.*chooses its items by its values/)
    await userEvent.click(offer)
    expect(runner.start).not.toHaveBeenCalled()
  })

  it('shows a lens of designed values the lens on attention\'s write that holds its items, as any lens with nodes', () => {
    renderFlows({}, { attention: rowOf({ viewed: VALUES_LENS }) })
    expect(document.querySelector('[data-attention-lens]')?.textContent).toBe('framing-attention')
    expect(screen.queryByRole('button', { name: 'Build one' })).toBeNull()
  })

  it("says beside the cluster chart's title what a node of a lens of designed values is", () => {
    renderFlows({}, { attention: rowOf({ viewed: VALUES_LENS }), clusterNote: valuesChartNote(VALUES_LENS.answers.values) })
    expect(screen.getByRole('note').textContent).toBe('each node is one value of label: the items answered with it, held out')
  })

  it('says that a step read through the lens is not placed in the row', () => {
    renderFlows({ attn: 'framing-attention' }, { attention: rowOf({ lens: PAIR, state: flows, quiet: true }) })
    expect(screen.getByText('the step read through the lens is not placed here')).toBeTruthy()
  })

  it("has no row on a lens that is itself on attention's write: its cluster chart says so", () => {
    renderFlows({}, { attention: null, clusterNote: "of what attention writes: this lens is built on attention's write" })
    expect(screen.getByText("of what attention writes: this lens is built on attention's write")).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Attention/ })).toBeNull()
    expect(screen.getAllByText(/^a chart/)).toHaveLength(2)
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
