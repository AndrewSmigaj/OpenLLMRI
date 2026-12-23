// @vitest-environment jsdom
import '../../test/dom'
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import type { BroughtCount } from '../../utils/brought'
import BroughtBlock from './BroughtBlock'

const count = (extra: Partial<BroughtCount> = {}): BroughtCount => ({
  items: 54, brought: 48, stillAmongFour: 48, apart: 0, layerItems: 499, layerBrought: 47, values: { vehicle: 33, aquarium: 9, scuba: 6 }, ...extra,
})
const text = (selector: string) => document.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim() ?? null
const show = (c: BroughtCount, rank = 1, narrowed = false) =>
  render(<BroughtBlock name="L2E5" layer={2} expert={5} rank={rank} count={c} axis="label" narrowed={narrowed} />)

describe('brought by attention, on an expert\'s card', () => {
  it('gives the count with its share, how many keep the expert among their four, the layer\'s share and the make-up', () => {
    show(count())
    expect(text('[data-brought-count]')).toBe('48 of 54')
    expect(text('[data-brought]')).toContain("48 of 54 (89%) of L2E5's items are here because of their own attention at L2")
    expect(text('[data-brought]')).toContain('E5 would not be their 1st expert')
    expect(text('[data-brought-still]')).toBe('48 of those 48 would still have E5 among their four: a change of order, not of company.')
    expect(text('[data-brought-layer]')).toBe('Across L2, 9% of the items are brought to their 1st expert (47 of 499).')
    expect(text('[data-brought-values]')).toBe('The brought items by label: vehicle 33 · aquarium 9 · scuba 6')
    expect(document.querySelector('[data-brought-apart]')).toBeNull() // nothing set apart, nothing said of it
    expect(text('[data-brought]')).not.toContain('Counted for the items shown')
  })

  it('names the rank in view, and says of all four ranks what it counts there', () => {
    show(count(), 3)
    expect(text('[data-brought]')).toContain('E5 would not be their 3rd expert')
    document.body.innerHTML = ''
    show(count({ items: 120, brought: 7, stillAmongFour: 0, layerItems: 1996, layerBrought: 150 }), 0)
    expect(text('[data-brought]')).toContain('E5 would not be among their four experts')
    expect(document.querySelector('[data-brought-still]')).toBeNull() // it would not be among their four: none keeps it
    expect(text('[data-brought-layer]')).toBe("Across L2, 8% of the items' places among their four are held by an expert that would not be there (150 of 1996).")
  })

  it('says how many items are set apart, and that a narrowed view is counted against the whole lens\'s mean', () => {
    show(count({ apart: 1 }), 1, true)
    expect(text('[data-brought-apart]')).toBe('1 item set apart: worked out from the stored states, its routing here is not the captured one.')
    expect(text('[data-brought]')).toContain("Counted for the items shown; the mean is the whole lens's.")
    document.body.innerHTML = ''
    show(count({ apart: 2 }))
    expect(text('[data-brought-apart]')).toMatch(/^2 items set apart: .* their routing here/)
  })

  it('without a count says why, and says nothing when there is no reason to give', () => {
    render(<BroughtBlock name="L2E5" layer={2} expert={5} rank={1} count={null} axis="label" narrowed={false}
      why="Not worked out for this lens." />)
    expect(text('[data-brought-why]')).toBe('Not worked out for this lens.')
    expect(document.querySelector('[data-brought-count]')).toBeNull()
    document.body.innerHTML = ''
    render(<BroughtBlock name="L2E5" layer={2} expert={5} rank={1} count={null} axis="label" narrowed={false} />)
    expect(document.querySelector('[data-brought]')).toBeNull()
  })

  it('says so when no item in view has the expert there', () => {
    show(count({ items: 0, brought: 0, stillAmongFour: 0, values: {} }))
    expect(text('[data-brought]')).toContain('No item in view has E5 as its 1st expert at L2.')
    expect(document.querySelector('[data-brought-count]')).toBeNull()
  })
})
