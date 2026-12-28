// @vitest-environment jsdom
// The chart hook keeps one chart in its box. A panel that shows its box only while it has something
// to draw (the compare panel with no lens ticked) takes the box away and later puts a new one in its
// place: the chart must be made again in the new box, or the panel stays blank. The chart library is
// replaced, as jsdom draws nothing; what it was asked to do is read instead.
import '../test/dom'
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import type { EChartsOption } from 'echarts'
import { useEChart } from './useEChart'

const made = vi.hoisted(() => ({ charts: [] as { box: Element; options: unknown[]; disposed: boolean }[] }))
vi.mock('echarts', () => ({
  init: (box: Element) => {
    const chart = { box, options: [] as unknown[], disposed: false }
    made.charts.push(chart)
    return { on: () => undefined, resize: () => undefined, setOption: (option: unknown) => { chart.options.push(option) },
      dispose: () => { chart.disposed = true } }
  },
}))
class Sized { observe() { /* jsdom lays nothing out */ } disconnect() { /* nothing to stop */ } }
vi.stubGlobal('ResizeObserver', Sized)
afterEach(() => { cleanup(); made.charts = [] })

const LINES: EChartsOption = { series: [{ type: 'line', data: [1, 2] }] }
const OTHER: EChartsOption = { series: [{ type: 'line', data: [3, 4] }] }

// A panel as the compare panel is written: the box only while there is something to draw
function Panel({ option }: { option: EChartsOption | null }) {
  const box = useEChart(option)
  return option ? <div ref={box} data-testid="box" /> : <p>Nothing to draw.</p>
}

it('keeps one chart while its box stays, and gives it each new option', () => {
  const view = render(<Panel option={LINES} />)
  view.rerender(<Panel option={OTHER} />)
  expect(made.charts).toHaveLength(1)
  expect(made.charts[0].options).toEqual([LINES, OTHER])
  expect(made.charts[0].box).toBe(view.getByTestId('box'))
})

it('draws again in the new box when its box was taken away and put back', () => {
  const view = render(<Panel option={LINES} />)
  view.rerender(<Panel option={null} />) // nothing to draw: the box goes
  view.rerender(<Panel option={OTHER} />) // something again: a new box
  const box = view.getByTestId('box')
  expect(made.charts.at(-1)?.box).toBe(box) // the chart is in the box on the page
  expect(made.charts.at(-1)?.options).toEqual([OTHER])
  expect(made.charts).toHaveLength(2)
  expect(made.charts[0].disposed).toBe(true) // and the one in the box that went is let go
})

it('lets its chart go with the panel', () => {
  const view = render(<Panel option={LINES} />)
  view.unmount()
  expect(made.charts[0].disposed).toBe(true)
})
