// @vitest-environment jsdom
// The charts' sideways position and the address's first layer in view (APP-18): what the room does
// when the charts move, by its own hand or by the reader's. jsdom lays nothing out, so the charts'
// area is given a size, the room's glides are recorded and not carried out, and each test puts the
// charts where a browser would have left them.
import '../../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import type { LensFlowsState } from '../../hooks/useLensFlows'
import { DEFAULT_VIEW, type UpdateView, type ViewState } from '../../hooks/useViewState'
import type { RouteAnalysisResponse } from '../../types/api'
import type { LensSummary } from '../../types/lens'
import { spacingFor } from '../../utils/layerGeometry'
import { answering } from '../../test/lenses'
import type { AttentionRowView } from './AttentionLine'
import FlowsPanel from './FlowsPanel'

vi.mock('../charts/AllLayerSankeyView', () => ({ default: () => <p>a chart</p> }))
vi.mock('../../hooks/useElementSize', () => ({ useElementSize: () => ({ width: 1148, height: 470 }) }))
vi.mock('../../hooks/useJobRunner', () => ({
  useJobRunner: () => ({ job: null, error: null, starting: false, running: false, start: () => undefined, cancel: () => undefined }),
}))

const routes = { nodes: [], links: [], window_layers: Array.from({ length: 24 }, (_, layer) => layer) } as unknown as RouteAnalysisResponse
const flows: LensFlowsState = { flows: null, routes, loading: false, error: null }
const DARK = { cluster: null, expert: null, attention: null }
const colours = { input: { axis: 'label', values: ['a', 'b'], gradient: 'red-blue' as const }, output: null, stripes: false }
const SPACING = spacingFor(1148, DEFAULT_VIEW.zoom) // pixels from one column to the next, at seven layers in view
const leftOf = (layer: number) => Math.round(layer * SPACING)

const lensOf = (name: string, source: string): LensSummary => answering({
  name, kind: 'umap', legacy: false, session_id: 's1', n_items: 400, current: 'v1', settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42 },
  site: { source, token_position: 1 }, filters: { last_occurrence_only: true }, k_per_layer: [3, 2, 4, 6],
})
const VIEWED = lensOf('framing', 'residual_stream')
const PAIR = lensOf('framing-attention', 'attention_write')
const rowOf = (state: LensFlowsState | null): AttentionRowView => ({ viewed: VIEWED, pairs: [PAIR], lens: PAIR, state, quiet: false })

type Extra = Partial<Parameters<typeof FlowsPanel>[0]>
const panel = (update: UpdateView, view: Partial<ViewState> = {}, extra: Extra = {}) => (
  <FlowsPanel cluster={flows} expert={flows} view={{ ...DEFAULT_VIEW, session: 's1', lens: 'framing', layer: 3, ...view }} update={update}
    colours={colours} lit={DARK} ghosts={DARK} pipelines={{ cluster: [], expert: [] }}
    folded={{ clusters: false, experts: false }} onFold={() => undefined} filled={false} onFill={() => undefined} visitor={false}
    attention={null} onExport={() => undefined} onBuilt={() => undefined} {...extra} />
)

const asked: number[] = [] // the sideways positions the room asked its charts to glide to, in order
const original = Element.prototype.scrollTo
beforeEach(() => {
  vi.useFakeTimers()
  asked.length = 0
  Element.prototype.scrollTo = ((options: ScrollToOptions) => { asked.push(Math.round(options.left ?? 0)) }) as Element['scrollTo']
})
afterEach(() => {
  vi.useRealTimers()
  Element.prototype.scrollTo = original
})

function open(view: Partial<ViewState> = {}, extra: Extra = {}) {
  const update = vi.fn()
  const { container, rerender } = render(panel(update, view, extra))
  const scroller = container.querySelector('.overflow-auto') as HTMLElement
  // the charts are found at `left`, and the scrolling stops
  const restAt = (left: number) => {
    scroller.scrollLeft = left
    fireEvent.scroll(scroller)
    act(() => { vi.advanceTimersByTime(200) })
  }
  const draw = (next: Partial<ViewState> = {}, more: Extra = {}) => rerender(panel(update, { ...view, ...next }, { ...extra, ...more }))
  return { update, scroller, restAt, draw }
}

describe("the observatory's window of layers", () => {
  it('glides the charts to the layer the address names', () => {
    open()
    expect(asked).toEqual([leftOf(3)])
  })

  it.each([
    ['before it had moved', 0],
    ['part of the way', 354],
  ])("does not take its own glide, cut short %s, for the reader's scrolling: it asks for the layer again", (_where, left) => {
    const { update, restAt } = open()
    restAt(left) // another scroll the page made (the jump down to the attention row) stopped the glide here
    expect(update).not.toHaveBeenCalled()
    expect(asked).toEqual([leftOf(3), leftOf(3)])
  })

  it.each([
    ['a wheel', (scroller: HTMLElement) => fireEvent.wheel(scroller)],
    ['a press (the scroll bar)', (scroller: HTMLElement) => fireEvent.pointerDown(scroller)],
    ['a key', (scroller: HTMLElement) => fireEvent.keyDown(scroller, { key: 'ArrowRight' })],
  ])("writes the layer where the reader's own scrolling rests, by %s, and leaves the charts there", (_how, input) => {
    const { update, scroller, restAt, draw } = open()
    input(scroller)
    restAt(leftOf(5) + 40)
    expect(update).toHaveBeenCalledTimes(1)
    expect(update).toHaveBeenLastCalledWith({ layer: 5 }, { replace: true })
    draw({ layer: 5 }) // the address now names the reader's layer
    expect(asked).toEqual([leftOf(3)]) // nothing asked since the opening: the charts stay where they were left
  })

  it("holds the charts again once it has moved them itself, after the reader's scrolling", () => {
    const { update, scroller, restAt, draw } = open()
    fireEvent.wheel(scroller)
    restAt(leftOf(5))
    draw({ layer: 5 })
    draw({ layer: 9 }) // a layer pressed on the overview strip
    expect(asked).toEqual([leftOf(3), leftOf(9)])
    restAt(354) // that glide cut short, no hand of the reader's on the charts
    expect(update).toHaveBeenCalledTimes(1) // only the reader's own layer was written
    expect(asked).toEqual([leftOf(3), leftOf(9), leftOf(9)])
  })

  it('asks for the layer again when a chart opens after both were folded', () => {
    const { update, draw } = open({}, { folded: { clusters: true, experts: true } })
    asked.length = 0 // folded, the charts' area has nothing to scroll and stands at its start
    draw({}, { folded: { clusters: true, experts: false } })
    expect(asked).toEqual([leftOf(3)])
    expect(update).not.toHaveBeenCalled()
  })

  it('asks for the layer again after its own jump down to the attention row, when the charts are not there yet', () => {
    const { update, scroller, draw } = open({ attn: 'framing-attention' }, { attention: rowOf(null) })
    expect(asked).toEqual([leftOf(3)])
    draw({}, { attention: rowOf(flows) }) // the row's data arrives on a later draw: the jump cuts the glide where it stands
    expect(asked).toEqual([leftOf(3), leftOf(3)])
    expect(update).not.toHaveBeenCalled()
    expect(scroller.scrollLeft).toBe(0)
  })

  it('asks for nothing after that jump when the charts already stand at the layer', () => {
    const { scroller, draw } = open({ attn: 'framing-attention' }, { attention: rowOf(null) })
    scroller.scrollLeft = leftOf(3) // the glide had ended
    draw({}, { attention: rowOf(flows) })
    expect(asked).toEqual([leftOf(3)])
  })
})
