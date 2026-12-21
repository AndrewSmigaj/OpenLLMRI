import { describe, expect, it } from 'vitest'
import { nodeSummary } from './nodeSummary'

describe("a node's summary", () => {
  const node = {
    id: 'L12C2', count: 94, total: 499, axis: 'label',
    counts: {
      register: { narrative: 46, casual: 25, technical: 23 },
      label: { vehicle: 79, clothing: 6, scuba: 5, aquarium: 3, septic: 1 },
    },
  }

  it('names the node with its size, then the colour axis first, each with its largest values', () => {
    expect(nodeSummary(node)).toEqual([
      'L12C2 · 94 items (19% of the lens)',
      'label: vehicle 84%, clothing 6%, scuba 5%, +2 more',
      'register: narrative 49%, casual 27%, technical 24%',
    ])
  })

  it('gives a written description right under the name, cut to a few lines, and the tokens it favours last', () => {
    const lines = nodeSummary({ ...node, tokens: [' truck', ' armored', '', 'truck', ' turret'], description: `Vehicles.\n${'x'.repeat(300)}` })
    expect(lines[1].startsWith('Vehicles. xxx')).toBe(true)
    expect(lines[1].endsWith('…')).toBe(true)
    expect(lines[1].length).toBe(241)
    expect(lines[2]).toBe('label: vehicle 84%, clothing 6%, scuba 5%, +2 more')
    expect(lines[4]).toBe('tokens it favours: truck, armored, turret')
  })

  it("keeps a report's headline whole", () => {
    expect(nodeSummary({ ...node, description: 'Aquarium sense of "tank"' })[1]).toBe('Aquarium sense of "tank"')
  })

  it('lists three axes at most, skips an axis with no items, and counts one item as one', () => {
    const lines = nodeSummary({ id: 'L0C1', count: 1, total: 3, axis: 'label',
      counts: { label: { a: 1 }, b: { x: 1 }, c: {}, d: { y: 1 }, e: { z: 1 } } })
    expect(lines).toEqual(['L0C1 · 1 item (33% of the lens)', 'label: a 100%', 'b: x 100%', 'd: y 100%'])
  })
})
