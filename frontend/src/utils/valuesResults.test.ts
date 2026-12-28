// A lens of designed values' results, read from a real lens's records (test/designedValues.ts: the
// logistic lens on the tank capture's label, cut to five layers and twelve read items).
import { describe, expect, it } from 'vitest'
import { VALUES_READING, VALUES_VALIDATION } from '../test/designedValues'
import { valueColor } from '../color/scheme'
import { answersAt, bestLayer, classColours, classOf, heldOutItems, valueBands, valuesScores } from './valuesResults'

describe("a lens of designed values' held-out scores", () => {
  const scores = valuesScores(VALUES_VALIDATION)

  it("reads its own axis's scores at every layer the validation holds, at its one k", () => {
    expect(scores.axis).toBe('label')
    expect(scores.values).toEqual(['aquarium', 'clothing', 'scuba', 'septic', 'vehicle'])
    expect(scores.layers).toEqual([0, 4, 10, 16, 23])
    expect(scores.kappa).toEqual([0.35, 0.7875, 0.7625, 0.75, 0.7375])
    expect(scores.accuracy).toEqual([0.48, 0.83, 0.81, 0.8, 0.79])
    expect(scores.worstFold).toEqual([0.3, 0.75, 0.7, 0.7, 0.7])
    expect(scores.chance).toBeCloseTo(0.2)
  })

  it("gives each value the share of its own items answered right, from the table of answers", () => {
    expect(scores.right.aquarium).toEqual([0.35, 0.75, 0.8, 0.65, 0.65])
    expect(scores.right.scuba).toEqual([0.5, 0.7, 0.6, 0.65, 0.75])
    expect(Object.keys(scores.right)).toEqual(scores.values)
    // the values' shares average to the accuracy when each has as many items (20 each here)
    scores.layers.forEach((_, i) => {
      const mean = scores.values.reduce((sum, value) => sum + (scores.right[value][i] ?? 0), 0) / scores.values.length
      expect(mean).toBeCloseTo(scores.accuracy[i] as number)
    })
  })

  it('opens the table of answers at the layer with the best kappa', () => {
    expect(bestLayer(scores)).toBe(4)
    expect(bestLayer({ ...scores, kappa: scores.kappa.map(() => null) })).toBeNull()
    expect(bestLayer({ ...scores, kappa: [null, 0.2, null, 0.6, 0.6] })).toBe(16) // the first of equals
  })

  it("reads a layer's table of answers: counts, each value's items, and rows as shares", () => {
    const table = answersAt(VALUES_VALIDATION, 10)!
    expect(table.values).toEqual(scores.values)
    expect(table.counts).toEqual([[16, 1, 0, 2, 1], [0, 17, 1, 0, 2], [2, 1, 12, 3, 2], [0, 0, 1, 18, 1], [0, 1, 0, 1, 18]])
    expect(table.items).toEqual([20, 20, 20, 20, 20])
    expect(table.shares[2]).toEqual([0.1, 0.05, 0.6, 0.15, 0.1]) // scuba's items: three in twenty taken for septic
    expect(answersAt(VALUES_VALIDATION, 7)).toBeNull() // a layer the validation doesn't hold
  })

  it('leaves a gap, and no table, where a layer has no scores', () => {
    const holed = { ...VALUES_VALIDATION, layers: { ...VALUES_VALIDATION.layers, 10: {} } }
    expect(valuesScores(holed).kappa).toEqual([0.35, 0.7875, null, 0.75, 0.7375])
    expect(valuesScores(holed).right.aquarium[2]).toBeNull()
    expect(answersAt(holed, 10)).toBeNull()
  })
})

// The expected medians and quartiles were worked out from the fixture's own positions with NumPy;
// the positions are kept to four decimals, so a median between two of them is compared to three
const near = (found: number[], expected: number[]) => {
  expect(found).toHaveLength(expected.length)
  found.forEach((value, i) => expect(value).toBeCloseTo(expected[i], 3))
}

describe("a capture read through a lens of designed values", () => {
  it("bands each class's positions on one value's direction, the lens's values in the lens's order", () => {
    expect([...new Set(VALUES_READING.items.map(item => item.label))]).toEqual(['aquarium', 'vehicle', 'scuba', 'septic', 'clothing']) // as the items come
    const bands = valueBands(VALUES_READING, 0) // the direction of aquarium
    expect(bands.map(b => [b.name, b.n])).toEqual([['aquarium', 4], ['clothing', 2], ['scuba', 2], ['septic', 2], ['vehicle', 2]])
    near(bands[0].median, [4.746, 7.549, 8.5035, 7.0554, 7.5676])
    near(bands[0].q1, [3.5722, 6.2023, 7.6728, 6.2677, 7.0044])
    near(bands[3].median, [0.4163, 1.4648, 0.9502, 0.8622, 1.4503]) // septic, the nearest of the others
    // from the fourth layer on, the aquarium items sit above every other class on aquarium's direction
    for (const li of [1, 2, 3, 4]) for (const other of bands.slice(1)) expect(bands[0].q1[li]).toBeGreaterThan(other.q3[li])
  })

  it("reads another value's direction from the same reading", () => {
    const clothing = valueBands(VALUES_READING, 1).find(b => b.name === 'clothing')!
    near(clothing.median, [0.9543, 11.8086, 10.6599, 9.3343, 10.7094])
  })

  it("classes the items by the lens's own axis: the label, or a field of the categories", () => {
    const item = VALUES_READING.items[0]
    expect(classOf(item, 'label')).toBe('aquarium')
    expect(classOf(item, 'register')).toBe(item.categories?.register)
    expect(classOf({ ...item, categories: null }, 'register')).toBe('(no value)')
    const byRegister = valueBands({ ...VALUES_READING, fitted_on: { ...VALUES_READING.fitted_on, axis: 'register' } }, 0)
    expect(byRegister.map(b => b.name).sort()).toEqual([...new Set(VALUES_READING.items.map(i => i.categories!.register))].sort())
  })

  it("counts the lens's own items, read by the fits that did not see them", () => {
    expect(heldOutItems(VALUES_READING)).toBe(5)
  })

  it("lists a class the lens was not fitted on after the lens's own values, in the order such classes appear", () => {
    const two = { ...VALUES_READING, values: ['scuba', 'aquarium'] } // a lens of two of the five senses, read on the whole capture
    expect(valueBands(two, 0).map(b => b.name)).toEqual(['scuba', 'aquarium', 'vehicle', 'septic', 'clothing'])
  })

  it("keeps a lens's own values in the colours they have in its other charts, and gives any other class the next ones", () => {
    const five = ['aquarium', 'clothing', 'scuba', 'septic', 'vehicle']
    const all = classColours(five, ['aquarium', 'vehicle', 'scuba', 'septic', 'clothing'])
    for (const value of five) expect(all[value]).toBe(valueColor(value, five, 'red-blue'))
    const two = classColours(['aquarium', 'scuba'], five)
    expect([two.aquarium, two.scuba]).toEqual(['aquarium', 'scuba'].map(value => valueColor(value, ['aquarium', 'scuba'], 'red-blue')))
    expect(new Set(Object.values(two)).size).toBe(5) // five classes, five colours
    expect(Object.keys(two)).toEqual(five)
  })
})
