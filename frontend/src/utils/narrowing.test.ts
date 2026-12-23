import { describe, expect, it } from 'vitest'
import { flowsToRoutes } from './flowsToRoutes'
import { litItems } from './lighting'
import type { AxisCounts, LensFlows, LensMarks, LensReading, LensTrajectory } from '../types/lens'
import { describeKeep, formatKeep, isNarrowed, keeps, keptIds, narrowFlows, narrowMarks, narrowReading, narrowTrajectory,
  parseKeep, toggleKept, validKeep, valueCounts, type Valued } from './narrowing'

// Six items over three layers. Their paths, counted by hand:
//   a x r1  C0 C0 C0  yes      d y r1  C1 C1 C1  no
//   b x r2  C0 C0 C1  yes      e y r2  C1 C1 C0  no
//   c x r1  C0 C1 C1  no       f y --  C1 C0 C0  (no output)
const item = (probe_id: string, label: string, register?: string): Valued =>
  ({ probe_id, label, categories: register ? { register } : {} })
const items = [item('a', 'x', 'r1'), item('b', 'x', 'r2'), item('c', 'x', 'r1'), item('d', 'y', 'r1'), item('e', 'y', 'r2'), item('f', 'y')]
const valued = new Map(items.map(i => [i.probe_id, i]))
const paths: Record<string, number[]> = { a: [0, 0, 0], b: [0, 0, 1], c: [0, 1, 1], d: [1, 1, 1], e: [1, 1, 0], f: [1, 0, 0] }
const outputs: Record<string, string> = { a: 'yes', b: 'yes', c: 'no', d: 'no', e: 'no' }
const NONE: AxisCounts = {} // the whole lens's make-up is not read when the flows are counted again

const whole = (kind: 'cluster' | 'expert'): LensFlows => {
  const p = kind === 'cluster' ? 'C' : 'E'
  const node = (layer: number, index: number, count: number) => ({ id: `L${layer}${p}${index}`, layer, index, count, counts: NONE, weight: 0.5 })
  const link = (from: string, to: string, count: number) => ({ source: from, target: to, count, counts: NONE })
  return {
    kind, layers: [0, 1, 2], axes: { label: ['x', 'y'], register: ['r1', 'r2'] },
    nodes: [0, 1, 2].flatMap(layer => [node(layer, 0, 3), node(layer, 1, 3)]),
    links: [link(`L0${p}0`, `L1${p}0`, 2), link(`L0${p}0`, `L1${p}1`, 1), link(`L0${p}1`, `L1${p}0`, 1), link(`L0${p}1`, `L1${p}1`, 2),
      link(`L1${p}0`, `L2${p}0`, 2), link(`L1${p}0`, `L2${p}1`, 1), link(`L1${p}1`, `L2${p}0`, 1), link(`L1${p}1`, `L2${p}1`, 2)],
    output: {
      axes: { sentiment: ['mixed', 'neg', 'pos'] },
      nodes: [
        { id: 'Generated:no', value: 'no', layer: 3, index: -1, count: 3, counts: NONE, output_counts: { sentiment: { neg: 2, mixed: 1 } } },
        { id: 'Generated:yes', value: 'yes', layer: 3, index: -1, count: 2, counts: NONE, output_counts: { sentiment: { pos: 2 } } },
      ],
      links: [
        { ...link(`L2${p}0`, 'Generated:yes', 1), output_counts: { sentiment: { pos: 1 } } },
        { ...link(`L2${p}1`, 'Generated:yes', 1), output_counts: { sentiment: { pos: 1 } } },
        { ...link(`L2${p}1`, 'Generated:no', 2), output_counts: { sentiment: { neg: 2 } } },
        { ...link(`L2${p}0`, 'Generated:no', 1), output_counts: { sentiment: { mixed: 1 } } },
      ],
    },
    assignments: Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, { 0: path[0], 1: path[1], 2: path[2] }])),
    ...(kind === 'cluster' ? { output_of: outputs } : {}),
    recipe: { lens: 'planted' },
  }
}

describe('the address key', () => {
  it('reads a choice and writes it back, names holding the separators included', () => {
    expect(parseKeep('label:bird|fish;diet:carnivore')).toEqual({ label: ['bird', 'fish'], diet: ['carnivore'] })
    const awkward = { 'a:b': ['x|y', 'p;q'], plain: ['50% off', 'two words'] }
    expect(parseKeep(formatKeep(awkward))).toEqual(awkward)
    expect(formatKeep({ label: ['bird', 'fish'], diet: [] })).toBe('label:bird|fish')
  })

  it('reads nothing from an empty or a broken key', () => {
    expect(parseKeep('')).toEqual({})
    expect(parseKeep('label;:x;diet:')).toEqual({})
    expect(parseKeep('label:100%|bird')).toEqual({ label: ['100%', 'bird'] })
    expect(isNarrowed(parseKeep(''))).toBe(false)
  })

  it("keeps only the lens's own axes and values, in the lens's order", () => {
    const axes = { label: ['x', 'y'], register: ['r1', 'r2'] }
    expect(validKeep({ register: ['r2', 'r9', 'r1'], colour: ['red'], label: ['z'] }, axes)).toEqual({ register: ['r1', 'r2'] })
  })

  it('adds a value, lets it go, and drops an axis with nothing chosen', () => {
    const one = toggleKept({}, 'label', 'x')
    expect(one).toEqual({ label: ['x'] })
    expect(toggleKept(one, 'label', 'y')).toEqual({ label: ['x', 'y'] })
    expect(toggleKept(one, 'label', 'x')).toEqual({})
    expect(describeKeep({ label: ['x', 'y'], register: ['r1'] })).toBe('label: x, y · register: r1')
  })
})

describe('the items a choice keeps', () => {
  it('keeps an item whose value is one of those chosen, on every axis with a choice', () => {
    expect([...keptIds(items, { label: ['x'] })]).toEqual(['a', 'b', 'c'])
    expect([...keptIds(items, { register: ['r1', 'r2'] })]).toEqual(['a', 'b', 'c', 'd', 'e']) // f has no register
    expect([...keptIds(items, { label: ['y'], register: ['r1'] })]).toEqual(['d'])
    expect(keptIds(items, {}).size).toBe(6)
    expect(keeps({ step: ['1'] })(items[0])).toBe(false)
  })

  it('counts the items with each value of each axis', () => {
    expect(valueCounts(items, ['label', 'register'])).toEqual({ label: { x: 3, y: 3 }, register: { r1: 3, r2: 2 } })
  })
})

describe('the flows counted again for the kept items', () => {
  const keep = { label: ['x'] }
  const narrowed = narrowFlows(whole('cluster'), keptIds(items, keep), valued, keep)

  it('counts every bar from the kept items, with its make-up on each designed axis', () => {
    expect(narrowed.nodes).toEqual([
      { id: 'L0C0', layer: 0, index: 0, count: 3, counts: { label: { x: 3 }, register: { r1: 2, r2: 1 } } },
      { id: 'L1C0', layer: 1, index: 0, count: 2, counts: { label: { x: 2 }, register: { r1: 1, r2: 1 } } },
      { id: 'L1C1', layer: 1, index: 1, count: 1, counts: { label: { x: 1 }, register: { r1: 1 } } },
      { id: 'L2C0', layer: 2, index: 0, count: 1, counts: { label: { x: 1 }, register: { r1: 1 } } },
      { id: 'L2C1', layer: 2, index: 1, count: 2, counts: { label: { x: 2 }, register: { r1: 1, r2: 1 } } },
    ])
  })

  it('counts every band, and leaves out the ones no kept item takes', () => {
    expect(narrowed.links.map(l => [l.source, l.target, l.count])).toEqual([
      ['L0C0', 'L1C0', 2], ['L0C0', 'L1C1', 1], ['L1C0', 'L2C0', 1], ['L1C0', 'L2C1', 1], ['L1C1', 'L2C1', 1],
    ])
    expect(narrowed.links[0].counts).toEqual({ label: { x: 2 }, register: { r1: 1, r2: 1 } })
  })

  it('counts the output column, and an output axis only where one value holds every item', () => {
    expect(narrowed.output?.nodes.map(n => [n.id, n.count, n.output_counts])).toEqual([
      ['Generated:no', 1, {}], // mixed and neg in the whole lens: which the kept item has is not known here
      ['Generated:yes', 2, { sentiment: { pos: 2 } }],
    ])
    expect(narrowed.output?.links.map(l => [l.source, l.target, l.count, l.output_counts])).toEqual([
      ['L2C0', 'Generated:yes', 1, { sentiment: { pos: 1 } }],
      ['L2C1', 'Generated:yes', 1, { sentiment: { pos: 1 } }],
      ['L2C1', 'Generated:no', 1, { sentiment: { neg: 1 } }],
    ])
    expect(narrowed.output?.nodes[0].counts).toEqual({ label: { x: 1 }, register: { r1: 1 } })
  })

  it("keeps the whole lens's axes, the kept items' paths and outputs, and says so in the recipe", () => {
    expect(narrowed.axes).toEqual({ label: ['x', 'y'], register: ['r1', 'r2'] })
    expect(Object.keys(narrowed.assignments ?? {})).toEqual(['a', 'b', 'c'])
    expect(narrowed.output_of).toEqual({ a: 'yes', b: 'yes', c: 'no' })
    expect(narrowed.recipe).toEqual({ lens: 'planted', narrowed: { keep, items: 3, of: 6 } })
  })

  it("gives the whole lens's bars and bands when every item is kept, and nothing when none is", () => {
    const all = narrowFlows(whole('cluster'), keptIds(items, {}), valued, {})
    expect(all.nodes.map(n => [n.id, n.count])).toEqual(whole('cluster').nodes.map(n => [n.id, n.count]))
    expect(all.links.map(l => [l.source, l.target, l.count])).toEqual(whole('cluster').links.map(l => [l.source, l.target, l.count]))
    expect(all.output?.nodes.map(n => n.count)).toEqual([3, 2])
    expect(all.nodes[0].counts).toEqual({ label: { x: 3 }, register: { r1: 2, r2: 1 } })
    const none = narrowFlows(whole('cluster'), new Set(), valued, { label: ['z'] })
    expect([none.nodes, none.links, none.output?.nodes, none.output?.links]).toEqual([[], [], [], []])
  })

  it("counts the expert chart the same way, from each item's expert and the cluster flows' outputs, without a mean weight", () => {
    const experts = narrowFlows(whole('expert'), keptIds(items, { label: ['y'] }), valued, { label: ['y'] }, outputs)
    expect(experts.nodes.map(n => [n.id, n.count])).toEqual([['L0E1', 3], ['L1E0', 1], ['L1E1', 2], ['L2E0', 2], ['L2E1', 1]])
    expect(experts.nodes.every(n => n.weight === undefined)).toBe(true)
    expect(experts.output?.nodes.map(n => [n.id, n.count])).toEqual([['Generated:no', 2]]) // f has no output
    expect(experts.output_of).toBeUndefined()
  })
})

describe('what else is narrowed with the flows', () => {
  const kept = keeps({ label: ['x'] })

  it("lights a node's, a band's and an output's kept items alone, through the routes the room reads", () => {
    const keep = { label: ['x'] }
    const routes = flowsToRoutes(narrowFlows(whole('cluster'), keptIds(items, keep), valued, keep), 's1')
    expect(litItems('L1C1', routes.probe_assignments, routes.output_of)).toEqual(['c']) // d and e sit there too, and are left out
    expect(litItems('L0C0>L1C0', routes.probe_assignments, routes.output_of)).toEqual(['a', 'b'])
    expect(litItems('Generated:no', routes.probe_assignments, routes.output_of)).toEqual(['c'])
    expect(litItems('L0C1', routes.probe_assignments, routes.output_of)).toEqual([]) // a node no kept item is in
  })

  it("keeps the kept items' points in the 3-D view, and a shown reading's", () => {
    const point = (n: number): [number, number, number][] => [[n, n, n]]
    const data: LensTrajectory = {
      lens: 'planted', legacy: false, fit: 'lens', layers: [0], share: [1],
      items: items.map(i => ({ probe_id: i.probe_id, label: i.label ?? null, categories: {}, step: null, target_word: null })),
      points: items.map((_, i) => point(i)),
      read: { key: 'k', items: [{ probe_id: 'r1', label: 'y', categories: {}, step: 0, target_word: null },
        { probe_id: 'r2', label: 'x', categories: {}, step: 0, target_word: null }], points: [point(10), point(11)] },
    }
    const narrowed = narrowTrajectory(data, kept)
    expect(narrowed.items.map(i => i.probe_id)).toEqual(['a', 'b', 'c'])
    expect(narrowed.points).toEqual([point(0), point(1), point(2)])
    expect(narrowed.read?.items.map(i => i.probe_id)).toEqual(['r2'])
    expect(narrowed.read?.points).toEqual([point(11)])
  })

  it("keeps the kept items' rows of a reading", () => {
    const read = (probe_id: string, label: string) =>
      ({ probe_id, label, categories: {}, output_category: null, input_text: null, target_word: null, step: 0, run: null })
    const reading = {
      key: 'k', lens: 'planted', version: 'v1', target: 's', site: { source: 'residual_stream', token_position: 1 }, layers: [0, 1], rank: 1,
      items: [read('r1', 'y'), read('r2', 'x'), read('r3', 'x')], in_lens: [-1, -1, 4], nodes: [[0, 0], [1, 1], [0, 1]],
      shares: [[0.5, 0.5], [0.6, 0.6], [null, null]], pct: [[10, 10], [20, 20], [30, 30]], experts: [[3, 3], [4, 4], [5, 5]],
      distance: { median_percentile: [50, 50], far_out: [false, false], threshold: 75, measure: 'raw' },
    } as LensReading
    const narrowed = narrowReading(reading, kept)
    expect(narrowed.items.map(i => i.probe_id)).toEqual(['r2', 'r3'])
    expect([narrowed.in_lens, narrowed.nodes, narrowed.experts, narrowed.pct]).toEqual([[-1, 4], [[1, 1], [0, 1]], [[4, 4], [5, 5]], [[20, 20], [30, 30]]])
    expect(narrowed.distance).toBe(reading.distance)
  })

  it('counts the outlines again for the kept items', () => {
    const marks: LensMarks = { threshold: 0.5, layers: {
      0: { method: 'ward', k: 2, marked: ['a', 'd'], nodes: { L0C0: 1, L0C1: 1 } },
      1: { method: 'ward', k: 2, marked: ['c', 'e', 'f'], nodes: { L1C1: 2, L1C0: 1 } },
    } }
    const assignments = whole('cluster').assignments ?? {}
    expect(narrowMarks(marks, keptIds(items, { label: ['x'] }), assignments)).toEqual({ L0C0: 1, L1C1: 1 })
    expect(narrowMarks(marks, keptIds(items, {}), assignments)).toEqual({ L0C0: 1, L0C1: 1, L1C1: 2, L1C0: 1 })
  })
})
