import { describe, expect, it } from 'vitest'
import { chartHeights } from './layerGeometry'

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
