import { describe, expect, it } from 'vitest'
import type { BroughtRecord } from '../types/brought'
import { broughtLine, countBrought, indexBrought } from './brought'

// Six items at layer 2 (layer 3 is there so a layer's place is not its number). Their four experts,
// captured and without their own attention:
//        captured      without       worked out (where it is not the captured four)
//   a    5 1 2 3       1 5 2 3                       brought to E5 at rank 1, keeps it among its four
//   b    5 1 2 3       5 1 2 3                       not brought
//   c    5 1 2 3       7 1 2 3                       brought to E5, and would not have it at all
//   d    5 1 2 3       1 5 2 3       1 5 2 3         set apart at ranks 1 and 2: worked out, E5 is not its first
//   e    6 5 2 3       6 2 5 3                       E5 is its second expert: brought to it at rank 2
//   f    5 1 2 3       5 1 2 3       9 1 2 3         set apart: worked out, E5 is not among its four
const AT_2: Record<string, [number[], number[]]> = {
  a: [[5, 1, 2, 3], [1, 5, 2, 3]], b: [[5, 1, 2, 3], [5, 1, 2, 3]], c: [[5, 1, 2, 3], [7, 1, 2, 3]],
  d: [[5, 1, 2, 3], [1, 5, 2, 3]], e: [[6, 5, 2, 3], [6, 2, 5, 3]], f: [[5, 1, 2, 3], [5, 1, 2, 3]],
}
const AT_3 = [10, 11, 12, 13]
const ids = Object.keys(AT_2)
const record: BroughtRecord = {
  layers: [2, 3], probe_ids: ids,
  experts: ids.map(id => [...AT_2[id][0], ...AT_3]),
  without: ids.map(id => [...AT_2[id][1], ...AT_3]),
  apart: [{ item: 3, layer: 2, worked_out: [1, 5, 2, 3] }, { item: 5, layer: 2, worked_out: [9, 1, 2, 3] }],
}
const index = indexBrought(record)
const VALUES: Record<string, string> = { a: 'vehicle', b: 'vehicle', c: 'aquarium', d: 'septic', e: 'vehicle', f: 'scuba' }
const valueOf = (id: string) => VALUES[id]

describe('brought by attention, counted for an expert', () => {
  it('at rank 1 counts the items whose first expert would be another, and says how many keep it among their four', () => {
    expect(countBrought(index, 2, 5, 1, null, valueOf)).toEqual({
      items: 5, brought: 2, stillAmongFour: 1, apart: 2, layerItems: 6, layerBrought: 2, values: { vehicle: 1, aquarium: 1 },
    })
  })

  it('does not call brought an item whose expert is the same without its own attention', () => {
    expect(countBrought(index, 2, 6, 1)).toMatchObject({ items: 1, brought: 0, apart: 0 }) // e keeps E6 first
    expect(countBrought(index, 3, 10, 1)).toMatchObject({ items: 6, brought: 0, layerBrought: 0 }) // nothing changes at layer 3
  })

  it('counts at each rank by that rank: E5 is one item\'s second expert, E1 four items\'', () => {
    expect(countBrought(index, 2, 5, 2)).toMatchObject({ items: 1, brought: 1, stillAmongFour: 1, apart: 0 }) // e
    // E1 second: a is brought (it would be first), b and c and f keep it, d is set apart
    expect(countBrought(index, 2, 1, 2)).toMatchObject({ items: 5, brought: 1, stillAmongFour: 1, apart: 1 })
    expect(countBrought(index, 2, 5, 2)?.layerBrought).toBe(2) // a's E1 and e's E5, of the layer's six items
    expect(countBrought(index, 2, 3, 4)).toMatchObject({ items: 6, brought: 0 }) // every item's fourth expert stays
  })

  it('with all four ranks counts an item when the expert is among its four and would not be', () => {
    // a, d and e would still have E5 among their four; c would not; f is set apart
    expect(countBrought(index, 2, 5, 0, null, valueOf)).toEqual({
      items: 6, brought: 1, stillAmongFour: 0, apart: 1, layerItems: 24, layerBrought: 1, values: { aquarium: 1 },
    })
  })

  it('sets an item apart only where its worked-out routing is not the captured one', () => {
    expect(countBrought(index, 2, 2, 3)).toMatchObject({ items: 6, apart: 0, brought: 1 }) // d and f are as captured at rank 3; e's third would be E5
    expect(countBrought(index, 2, 1, 0)).toMatchObject({ items: 5, apart: 0 }) // E1 is among their worked-out four
  })

  it('narrowed, counts the items in view against the same baseline', () => {
    expect(countBrought(index, 2, 5, 1, new Set(['a', 'b']), valueOf)).toEqual({
      items: 2, brought: 1, stillAmongFour: 1, apart: 0, layerItems: 2, layerBrought: 1, values: { vehicle: 1 },
    })
    expect(countBrought(index, 2, 5, 1, new Set<string>())).toMatchObject({ items: 0, brought: 0, layerItems: 0 })
  })

  it('has nothing to say of a layer or a rank the record does not hold', () => {
    expect(countBrought(index, 9, 5, 1)).toBeNull()
    expect(countBrought(index, 2, 5, 5)).toBeNull()
  })

  it('says it in one line for the hover, and nothing for an expert without items in view', () => {
    expect(broughtLine(countBrought(index, 2, 5, 1))).toBe('brought here by their own attention: 2 of 5 (40%; the layer: 33%)')
    expect(broughtLine(countBrought(index, 2, 30, 1))).toBeUndefined()
    expect(broughtLine(null)).toBeUndefined()
  })
})
