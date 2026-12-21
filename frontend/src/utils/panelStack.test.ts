import { describe, expect, it } from 'vitest'
import { foldedIn, stackLayout, type StackShare } from './panelStack'

const stack = (folded: string[]): StackShare[] => [
  { id: 'charts', share: 42, foldedSize: 76, folded: folded.includes('charts') },
  { id: 'd3', share: 36, foldedSize: 26, folded: folded.includes('d3') },
  { id: 'lower', share: 22, foldedSize: 26, folded: folded.includes('lower') },
]
const total = (layout: Record<string, number>) => Object.values(layout).reduce((a, b) => a + b, 0)

describe('a stack of folding panels', () => {
  it('shares the room by the open panels\' sizes', () => {
    expect(stackLayout(stack([]), 500)).toEqual({ charts: 42, d3: 36, lower: 22 })
  })

  it('keeps a folded panel at its title line and gives the rest to the open ones, in proportion', () => {
    const layout = stackLayout(stack(['d3']), 520)
    expect(layout.d3).toBeCloseTo(5) // 26 of 520 pixels
    expect(layout.charts / layout.lower).toBeCloseTo(42 / 22)
    expect(total(layout)).toBeCloseTo(100)
    const one = stackLayout(stack(['d3', 'lower']), 520)
    expect(one.charts).toBeCloseTo(90)
  })

  it('gives a panel its size at least while there is room, and the rest to the others', () => {
    const stack = [{ id: 'charts', folded: false, foldedSize: 26, share: 47, least: 344 }, { id: 'd3', folded: false, foldedSize: 26, share: 53, least: 200 }]
    const tight = stackLayout(stack, 577) // 47% would be 271 pixels: the charts take their 344
    expect(tight.charts * 577 / 100).toBeCloseTo(344)
    expect(tight.d3 * 577 / 100).toBeCloseTo(233)
    const roomy = stackLayout(stack, 1000) // both shares are above what they are given at least
    expect(roomy.charts).toBeCloseTo(47)
    expect(roomy.d3).toBeCloseTo(53)
  })

  it('falls back to plain shares when the stack is too short for every panel\'s least', () => {
    const stack = [{ id: 'charts', folded: false, foldedSize: 26, share: 47, least: 344 }, { id: 'd3', folded: false, foldedSize: 26, share: 53, least: 200 }]
    const short = stackLayout(stack, 460)
    expect(short.charts).toBeCloseTo(47)
    expect(short.d3).toBeCloseTo(53)
  })

  it('has nothing to say before the stack is measured, and leaves room unused when all are folded', () => {
    expect(stackLayout(stack([]), 0)).toEqual({})
    expect(total(stackLayout(stack(['charts', 'd3', 'lower']), 512))).toBeCloseTo(25)
  })

  it('reads which panels a dragged layout shows folded', () => {
    const panels = stack([])
    expect(foldedIn({ charts: 60, d3: 35, lower: 5 }, panels, 520)).toEqual({ charts: false, d3: false, lower: true })
    expect(foldedIn({ charts: 14.6, d3: 50, lower: 35.4 }, panels, 520)).toEqual({ charts: true, d3: false, lower: false })
  })
})
