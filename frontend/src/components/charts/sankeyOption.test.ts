import { describe, expect, it } from 'vitest'
import type { SankeyLink, SankeyNode } from '../../types/api'
import { clusterPath, litFlows, litItems } from '../../utils/lighting'
import { FADED_LINK, FADED_NODE, SELECTED, boxPlace, nodeFill, nodeGapFor, sankeyOption, shareDrawn, topLinks, type SankeyColours } from './sankeyOption'

// Three items over two layers: a and b take L0C0 → L1C0, c takes L0C1 → L1C1
const node = (id: string, layer: number, count: number): SankeyNode =>
  ({ id, name: id, layer, expert_id: Number(id.slice(-1)), token_count: count, specialization: '', label_distribution: { x: count } })
const link = (source: string, target: string, value: number): SankeyLink =>
  ({ source, target, value, probability: 1, route_signature: `${source}→${target}`, token_count: value, label_distribution: { x: value } })
const nodes = [node('L0C0', 0, 2), node('L0C1', 0, 1), node('L1C0', 1, 2), node('L1C1', 1, 1)]
const links = [link('L0C0', 'L1C0', 2), link('L0C1', 'L1C1', 1)]
const assignments = { a: { '0': 0, '1': 0 }, b: { '0': 0, '1': 0 }, c: { '0': 1, '1': 1 } }
const colours: SankeyColours = { input: { axis: 'label', values: ['x'], gradient: 'red-blue' }, output: null, stripes: false }
const layout = { nodeWidth: 6, left: 0, right: 0, showLabels: true }

type Series = { data: { id: string; value: number; itemStyle: { color?: unknown; opacity?: number; borderWidth?: number } }[];
                links: { source: string; lineStyle: { opacity: number } }[] }
const seriesOf = (option: ReturnType<typeof sankeyOption>) => (option.series as Series[])[0]

describe('sankeyOption', () => {
  it('lighting an item fades everything off its path and keeps every node its size', () => {
    const lit = litFlows(litItems('probe:c', assignments), clusterPath(assignments, [0, 1]))
    const plain = seriesOf(sankeyOption({ nodes, links, colours, ...layout }))
    const lighted = seriesOf(sankeyOption({ nodes, links, colours, ...layout, lit }))
    expect(lighted.data.map(n => n.value)).toEqual(plain.data.map(n => n.value))
    const opacity = Object.fromEntries(lighted.data.map(n => [n.id, n.itemStyle.opacity]))
    expect(opacity).toEqual({ L0C0: FADED_NODE, L0C1: 1, L1C0: FADED_NODE, L1C1: 1 })
    const linkOpacity = Object.fromEntries(lighted.links.map(l => [l.source, l.lineStyle.opacity]))
    expect(linkOpacity.L0C1).toBeCloseTo(0.95) // one item, fully lit
    expect(linkOpacity.L0C0).toBe(FADED_LINK)
    expect(plain.data.every(n => n.itemStyle.opacity === undefined)).toBe(true) // nothing lit, nothing faded
  })

  it("a bundle's links show by their share of the lit items, and outlines stay", () => {
    const lit = litFlows(['a', 'b', 'c'], clusterPath(assignments, [0, 1]))
    const lighted = seriesOf(sankeyOption({ nodes, links, colours, ...layout, lit, outlined: { L1C0: 1 } }))
    const linkOpacity = Object.fromEntries(lighted.links.map(l => [l.source, l.lineStyle.opacity]))
    expect(linkOpacity.L0C0).toBeCloseTo(0.35 + 0.6 * (2 / 3))
    expect(linkOpacity.L0C1).toBeCloseTo(0.35 + 0.6 * (1 / 3))
    expect(lighted.data.find(n => n.id === 'L1C0')?.itemStyle.borderWidth).toBe(2)
  })

  it('the top-N trim keeps a lit link it would otherwise drop', () => {
    expect(topLinks(links, 1).map(l => l.source)).toEqual(['L0C0'])
    const lit = litFlows(['c'], clusterPath(assignments, [0, 1]))
    expect(topLinks(links, 1, lit).map(l => l.source).sort()).toEqual(['L0C0', 'L0C1'])
  })

  it('says what share of the flow between layers the kept links carry, the output column apart', () => {
    const all = [link('L0C0', 'L1C0', 6), link('L0C1', 'L1C1', 2), link('L1C0', 'L2C0', 5), link('L1C1', 'L2C1', 3),
      link('L2C0', 'Generated:x', 8)]
    expect(shareDrawn(all, all)).toBe(1)
    expect(shareDrawn(all, topLinks(all, 1))).toBe(11 / 16) // 6 of 8 and 5 of 8; the link into the output is not counted
    expect(shareDrawn([], [])).toBeNull()
    expect(shareDrawn([link('L2C0', 'Generated:x', 8)], [])).toBeNull()
  })

  it("the 3-D view colours a node's points as the Sankey colours the node", () => {
    const drawn = seriesOf(sankeyOption({ nodes, links, colours, ...layout }))
    for (const node of nodes) {
      expect(drawn.data.find(n => n.id === node.id)?.itemStyle.color).toBe(nodeFill(node, colours))
    }
  })

  it('marks the selected node, or the selected link, apart from what it lights', () => {
    const lit = litFlows(['a', 'b'], clusterPath(assignments, [0, 1]))
    const node = seriesOf(sankeyOption({ nodes, links, colours, ...layout, lit, selected: 'L1C0' })) as unknown as
      { data: { id: string; itemStyle: { borderColor?: string } }[]; links: { source: string; lineStyle: { shadowColor?: string } }[] }
    expect(node.data.filter(n => n.itemStyle.borderColor === SELECTED).map(n => n.id)).toEqual(['L1C0'])
    expect(node.links.some(l => l.lineStyle.shadowColor)).toBe(false)
    const band = seriesOf(sankeyOption({ nodes, links, colours, ...layout, lit, selected: 'L0C0>L1C0' })) as unknown as typeof node
    expect(band.links.filter(l => l.lineStyle.shadowColor === SELECTED).map(l => l.source)).toEqual(['L0C0'])
    expect(band.data.some(n => n.itemStyle.borderColor === SELECTED)).toBe(false)
  })

  it('a tidy chart leaves out overlapping labels and shrinks the gap until a crowded column fits', () => {
    const plain = (sankeyOption({ nodes, links, colours, ...layout }).series as Record<string, unknown>[])[0]
    expect(plain.nodeGap).toBe(8)
    expect(plain.labelLayout).toBeUndefined()
    const tidy = (sankeyOption({ nodes, links, colours, ...layout, tidy: true, height: 120 }).series as Record<string, unknown>[])[0]
    expect(tidy.labelLayout).toEqual({ hideOverlap: true })
    expect(tidy.nodeGap).toBe(8) // two nodes in a column: room to spare
    expect(nodeGapFor(120, 32)).toBe(1) // 32 experts in 120 pixels: the gaps give way, not the nodes
    expect(nodeGapFor(400, 10)).toBe(8)
    expect(nodeGapFor(340, 20)).toBe(4) // a crowded column in a tall chart: finer gaps, so sparser columns fill more of it
    expect(nodeGapFor(undefined, 32)).toBe(8)
  })

  // The hover's formatter, called as ECharts calls it
  type Hover = { formatter: (params: unknown) => string; appendTo?: string; position?: unknown }
  const hoverOf = (option: ReturnType<typeof sankeyOption>) => option.tooltip as unknown as Hover
  const text = (html: string) => html.replace(/<[^>]+>/g, '\n').split('\n').map(line => line.trim()).filter(Boolean)

  it("says the page's lines in a hover, the first as its heading, then what only the chart knows", () => {
    const lit = litFlows(['a'], clusterPath(assignments, [0, 1]))
    const describe = (kind: 'node' | 'link', id: string) => (id === 'L0C1' ? undefined : [`A <named> ${kind}`, `${id} · 2 items`])
    const hover = hoverOf(sankeyOption({ nodes, links, colours, ...layout, lit, outlined: { L0C0: 1 }, describe })).formatter
    const bar = hover({ dataType: 'node', data: { name: 'L0C0' } })
    expect(bar).toContain('<strong>A &lt;named&gt; node</strong>') // escaped: a headline is an analyst's text
    expect(text(bar)).toEqual(['A &lt;named&gt; node', 'L0C0 · 2 items', 'Lit: 1 of the 1 lit items',
      'Outlined: 1 of its items are grouped differently in raw space'])
    expect(text(hover({ dataType: 'edge', data: { source: 'L0C0', target: 'L1C0' } }))).toEqual(
      ['A &lt;named&gt; link', 'L0C0&gt;L1C0 · 2 items', 'Lit: 1 of the 1 lit items'])
    expect(text(hover({ dataType: 'node', data: { name: 'L0C1' } }))[0]).toBe('L0C1') // nothing from the page: the chart's own lines
    const own = hoverOf(sankeyOption({ nodes, links, colours, ...layout })).formatter
    expect(text(own({ dataType: 'node', data: { name: 'L0C0' } }))).toContain('Token Count: 2')
  })

  it('keeps a hover box whole inside what the window shows of the chart, when told what that is', () => {
    const shown = { left: 100, top: 0, right: 900, bottom: 200 }
    expect(boxPlace([300, 50], [200, 100], shown)).toEqual([316, 66]) // below and right of the pointer
    expect(boxPlace([800, 50], [200, 100], shown)).toEqual([584, 66]) // no room on the right: on the left
    expect(boxPlace([300, 150], [200, 100], shown)).toEqual([316, 34]) // no room below: above
    expect(boxPlace([300, 100], [200, 190], shown)).toEqual([316, 4]) // room on neither side: whole, from the top edge
    expect(boxPlace([150, 50], [900, 300], shown)).toEqual([104, 4]) // larger than what is shown: its top-left corner
    const placed = hoverOf(sankeyOption({ nodes, links, colours, ...layout, shown: () => shown }))
    expect(placed.appendTo).toBe('body')
    expect((placed.position as (...args: unknown[]) => number[])([300, 50], null, null, null, { contentSize: [200, 100] })).toEqual([316, 66])
    expect(hoverOf(sankeyOption({ nodes, links, colours, ...layout })).position).toBeUndefined()
  })
})
