import { describe, expect, it } from 'vitest'
import { hexToOklab } from './oklab'
import { GRADIENT_SCHEMES, MUTED, NEUTRAL, answerColours, distColor, legendOf, lightnessLevels, pointColor, shownColor, stripeStops, valueColor, type ColourSpec } from './scheme'

const senses = ['aquarium', 'clothing', 'scuba', 'septic', 'vehicle']
const byLabel: ColourSpec = { axis: 'label', values: ['fact', 'fiction'], gradient: 'red-blue' }

describe('value colours', () => {
  it('gives a two-valued axis the gradient ends, more values the palette, unknowns grey', () => {
    expect(valueColor('fact', byLabel.values, 'red-blue')).toBe(GRADIENT_SCHEMES['red-blue'].start)
    expect(valueColor('fiction', byLabel.values, 'red-blue')).toBe(GRADIENT_SCHEMES['red-blue'].end)
    expect(new Set(senses.map(s => valueColor(s, senses, 'red-blue'))).size).toBe(5)
    expect(valueColor('other', senses, 'red-blue')).toBe(NEUTRAL)
  })

  it('output categories keep one colour whatever their order, matching the axis by name', () => {
    const answers = ['unsure', 'fact', 'no_answer', 'fictional']
    const colours = answerColours(byLabel, answers)
    expect(answerColours(byLabel, [...answers].reverse())).toEqual(colours)
    expect(colours.fact).toBe(GRADIENT_SCHEMES['red-blue'].start)
    expect(new Set(Object.values(colours)).size).toBe(4)
    expect(Object.values(colours)).not.toContain(GRADIENT_SCHEMES['red-blue'].end)
  })
})

describe('past the eighth colour', () => {
  const nine = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']

  it('a ninth value is grey, never the first value over again; the first eight are as they were', () => {
    const colours = nine.map(v => valueColor(v, nine, 'red-blue'))
    expect(colours.slice(0, 8)).toEqual(['#e41a1c', '#377eb8', '#4daf4a', '#984ea3', '#ff7f00', '#a65628', '#f781bf', '#00aaa0'])
    expect(colours[8]).toBe(NEUTRAL)
    expect(new Set(colours).size).toBe(9)
  })

  it('an output category never takes a colour that a value of the colour axis has', () => {
    const register: ColourSpec = { axis: 'register', values: ['casual', 'narrative', 'technical'], gradient: 'red-blue' }
    const categories = ['ambiguous', 'aquarium', 'clothing', 'scuba', 'septic', 'vehicle']
    const colours = answerColours(register, categories)
    const taken = register.values.map(v => valueColor(v, register.values, register.gradient))
    for (const category of categories) expect(taken).not.toContain(colours[category])
    expect(colours.vehicle).toBe(NEUTRAL) // three values and six categories: the ninth has no colour of its own
    expect(new Set(categories.slice(0, 5).map(c => colours[c])).size).toBe(5)
  })

  it('shown alone, a value with no colour of its own is drawn in colour, and the legend says which', () => {
    const spec: ColourSpec = { axis: 'kind', values: nine, gradient: 'red-blue', only: 'i' }
    expect(shownColor('i', spec)).toBe('#e41a1c')
    expect(shownColor('a', spec)).toBe(MUTED)
    expect(legendOf(spec).entries.find(e => e.label === 'i')?.color).toBe('#e41a1c')
    expect(legendOf({ ...spec, only: undefined }).entries.find(e => e.label === 'i')?.color).toBe(NEUTRAL)
  })
})

describe('one value shown alone', () => {
  const alone: ColourSpec = { axis: 'label', values: senses, gradient: 'red-blue', only: 'scuba' }
  const all: ColourSpec = { ...alone, only: undefined }

  it('keeps that value its colour and mutes every other', () => {
    expect(shownColor('scuba', alone)).toBe(valueColor('scuba', senses, 'red-blue'))
    expect(shownColor('septic', alone)).toBe(MUTED)
    expect(shownColor('septic', all)).toBe(valueColor('septic', senses, 'red-blue'))
    expect(pointColor({ label: 'scuba' }, alone)).toBe(pointColor({ label: 'scuba' }, all))
    expect(pointColor({ label: 'vehicle' }, alone)).toBe(MUTED)
  })

  it('shows a mix as how much of the one colour is left: a purer node is further from the muted grey', () => {
    const chroma = (hex: string) => { const { a, b } = hexToOklab(hex); return Math.hypot(a, b) }
    const pure = distColor({ label: { scuba: 10 } }, alone)
    const most = distColor({ label: { scuba: 7, septic: 3 } }, alone)
    const little = distColor({ label: { scuba: 2, septic: 5, vehicle: 3 } }, alone)
    const none = distColor({ label: { septic: 5, vehicle: 5 } }, alone)
    expect(pure).toBe(valueColor('scuba', senses, 'red-blue'))
    expect(none).toBe(MUTED)
    expect(chroma(pure)).toBeGreaterThan(chroma(most))
    expect(chroma(most)).toBeGreaterThan(chroma(little))
    expect(chroma(little)).toBeGreaterThan(chroma(none))
  })

  it('stripes keep the one band in colour, and the legend keeps every value its own colour', () => {
    const stops = stripeStops({ label: { scuba: 6, septic: 4 } }, alone)
    expect(stops.map(s => s.color)).toEqual([valueColor('scuba', senses, 'red-blue'), valueColor('scuba', senses, 'red-blue'), MUTED, MUTED])
    expect(legendOf(alone).entries).toEqual(legendOf(all).entries)
  })
})

describe('node colours', () => {
  it('colours by any axis: register and label give different colours to the same node', () => {
    const counts = { label: { fact: 9, fiction: 1 }, register: { casual: 1, formal: 9 } }
    const byRegister: ColourSpec = { axis: 'register', values: ['casual', 'formal'], gradient: 'red-blue' }
    expect(distColor(counts, byLabel)).not.toBe(distColor(counts, byRegister))
  })

  it('a pure node takes its value colour exactly', () => {
    expect(distColor({ label: { fact: 12 } }, byLabel)).toBe(GRADIENT_SCHEMES['red-blue'].start)
  })

  it('two axes in one colour: lightness follows the second axis, hue the first', () => {
    const spec: ColourSpec = { ...byLabel, lightness: { axis: 'voice', values: ['active', 'passive'] } }
    const [dark, light] = lightnessLevels(2)
    const a = hexToOklab(pointColor({ label: 'fiction', voice: 'active' }, spec))
    const b = hexToOklab(pointColor({ label: 'fiction', voice: 'passive' }, spec))
    expect(a.L).toBeCloseTo(dark, 2)
    expect(b.L).toBeCloseTo(light, 2)
    expect(Math.atan2(a.b, a.a)).toBeCloseTo(Math.atan2(b.b, b.a), 1) // the same hue
    // a node holding one combination is that combination's colour
    expect(distColor({ label: { fiction: 5 }, voice: { passive: 5 } }, spec)).toBe(pointColor({ label: 'fiction', voice: 'passive' }, spec))
  })

  it('fade mode greys a node by the share of the faded value', () => {
    const spec: ColourSpec = { ...byLabel, fade: { axis: 'step', value: '0', amount: 0.6 } }
    const chroma = (hex: string) => { const c = hexToOklab(hex); return Math.hypot(c.a, c.b) }
    const committed = distColor({ label: { fact: 4 }, step: { '1': 4 } }, spec)
    const half = distColor({ label: { fact: 4 }, step: { '0': 2, '1': 2 } }, spec)
    const all = distColor({ label: { fact: 4 }, step: { '0': 4 } }, spec)
    expect(chroma(committed)).toBeGreaterThan(chroma(half))
    expect(chroma(half)).toBeGreaterThan(chroma(all))
  })
})

describe('stripes and the legend', () => {
  it('stripes are exact shares in the axis order', () => {
    const stops = stripeStops({ label: { scuba: 1, aquarium: 3 } }, { axis: 'label', values: senses, gradient: 'red-blue' })
    expect(stops.map(s => s.offset)).toEqual([0, 0.75, 0.75, 1])
    expect(stops[0].color).toBe(valueColor('aquarium', senses, 'red-blue'))
    expect(stops[2].color).toBe(valueColor('scuba', senses, 'red-blue'))
  })

  it('one axis lists its values; two axes give a square grid; fade adds its swatch', () => {
    expect(legendOf(byLabel).entries.map(e => e.label)).toEqual(['fact', 'fiction'])
    const grid = legendOf({ ...byLabel, lightness: { axis: 'voice', values: ['active', 'passive'] } }).grid!
    expect(grid.rows).toEqual(['active', 'passive'])
    expect(grid.cells.map(r => r.length)).toEqual([2, 2])
    expect(new Set(grid.cells.flat()).size).toBe(4)
    expect(legendOf({ ...byLabel, fade: { axis: 'step', value: '0', amount: 0.6 } }).fade?.label).toBe('step = 0')
  })
})
