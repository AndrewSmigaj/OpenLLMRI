import { describe, expect, it } from 'vitest'
import { chartHeights, rowHeights } from './layerGeometry'

describe("the two charts' heights", () => {
  const both = { clusters: true, experts: true }

  it('gives the cluster chart three parts in five when both are open, and uses the whole room', () => {
    expect(chartHeights(400, both, 120)).toEqual({ clusters: 240, experts: 160 })
    const { clusters, experts } = chartHeights(387, both, 120)
    expect(clusters + experts).toBe(387)
    expect(clusters).toBeGreaterThan(experts)
  })

  it('never draws a chart under its least height: the expert chart keeps it, and a short room scrolls', () => {
    expect(chartHeights(280, both, 120)).toEqual({ clusters: 160, experts: 120 })
    expect(chartHeights(250, both, 120)).toEqual({ clusters: 130, experts: 120 })
    expect(chartHeights(200, both, 120)).toEqual({ clusters: 120, experts: 120 })
  })

  it('gives one open chart the room', () => {
    expect(chartHeights(400, { clusters: true, experts: false }, 120).clusters).toBe(400)
    expect(chartHeights(400, { clusters: false, experts: true }, 120).experts).toBe(400)
    expect(chartHeights(90, { clusters: true, experts: false }, 120).clusters).toBe(120)
  })
})

describe('the heights with the attention row', () => {
  const all = { clusters: true, experts: true, attention: true }

  it('leaves the two charts as they were while the row is folded', () => {
    for (const room of [200, 250, 387, 400, 520]) {
      const open = { clusters: true, experts: true, attention: false }
      expect(rowHeights(room, open, 120)).toEqual({ ...chartHeights(room, open, 120), attention: 0 })
    }
    expect(rowHeights(400, { clusters: true, experts: false, attention: false }, 120).clusters).toBe(400)
  })

  it('opened, gives the row three parts in ten and shares the rest as before, using the whole room', () => {
    expect(rowHeights(600, all, 120)).toEqual({ clusters: 252, experts: 168, attention: 180 })
    const { clusters, experts, attention } = rowHeights(533, all, 120)
    expect(clusters + experts + attention).toBe(533)
    expect(clusters).toBeGreaterThan(experts)
  })

  it('never draws a chart under its least height: the row gives way first, and a short room scrolls', () => {
    expect(rowHeights(380, all, 120)).toEqual({ clusters: 140, experts: 120, attention: 120 })
    expect(rowHeights(362, all, 120)).toEqual({ clusters: 122, experts: 120, attention: 120 })
    expect(rowHeights(300, all, 120)).toEqual({ clusters: 120, experts: 120, attention: 120 })
  })

  it('shares the room with one chart, and takes all of it alone', () => {
    expect(rowHeights(400, { clusters: true, experts: false, attention: true }, 120)).toMatchObject({ clusters: 280, attention: 120 })
    expect(rowHeights(600, { clusters: false, experts: true, attention: true }, 120)).toMatchObject({ experts: 420, attention: 180 })
    expect(rowHeights(400, { clusters: false, experts: false, attention: true }, 120).attention).toBe(400)
    expect(rowHeights(90, { clusters: false, experts: false, attention: true }, 120).attention).toBe(120)
  })
})
