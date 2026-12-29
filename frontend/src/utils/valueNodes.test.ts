import { describe, expect, it } from 'vitest'
import { VALUES_LENS } from '../test/designedValues'
import { NODES } from '../test/lenses'
import { parseSelection } from './selection'
import { nodeValue, valueCardLine, valueName, valuesChartNote } from './valueNodes'

// the real list entry of a lens fitted on the tank capture's label: aquarium, clothing, scuba, septic, vehicle
const fitted = VALUES_LENS.answers.values

describe('the value a node of a lens of designed values stands for', () => {
  it("is the lens's value at the node's index, at any layer", () => {
    expect(nodeValue(fitted, 'L0C0')).toBe('aquarium')
    expect(nodeValue(fitted, 'L7C2')).toBe('scuba')
    expect(nodeValue(fitted, 'L23C4')).toBe('vehicle')
  })

  it('is nothing for an expert, an output node, or a node past the values', () => {
    expect(nodeValue(fitted, 'L7E2')).toBeUndefined()
    expect(nodeValue(fitted, 'Generated:aquarium')).toBeUndefined()
    expect(nodeValue(fitted, 'L7C5')).toBeUndefined()
  })

  it('is nothing for a lens that found its own groups, and while the lens is not yet listed', () => {
    expect(nodeValue(NODES.values, 'L7C2')).toBeUndefined()
    expect(nodeValue(undefined, 'L7C2')).toBeUndefined()
  })
})

describe('what a hover says first of such a lens', () => {
  it('names a node by the value its items were answered with', () => {
    expect(valueName(fitted, 'node', 'L7C2')).toBe('items answered scuba, held out')
  })

  it('names a route by the answers at its two ends', () => {
    expect(valueName(fitted, 'link', 'L7C2>L8C0')).toBe('answered scuba at L7, aquarium at L8')
  })

  it('says nothing of an expert, of a route into the output column, or for another lens', () => {
    expect(valueName(fitted, 'node', 'L7E2')).toBeUndefined()
    expect(valueName(fitted, 'link', 'L23C1>Generated:clothing')).toBeUndefined()
    expect(valueName(fitted, 'link', 'L7E2>L8E0')).toBeUndefined()
    expect(valueName(NODES.values, 'node', 'L7C2')).toBeUndefined()
    expect(valueName(NODES.values, 'link', 'L7C2>L8C0')).toBeUndefined()
  })
})

describe("a card's sentence for such a lens", () => {
  it('says what a node holds, and that each item is answered by a fit that did not see it', () => {
    const line = valueCardLine(fitted, parseSelection('L7C2'))
    expect(line).toContain('answers **scuba** at layer 7')
    expect(line).toContain('the fit that did not see it')
    expect(line).toContain('what it takes for scuba')
  })

  it("says what a route's items were answered at its two ends", () => {
    expect(valueCardLine(fitted, parseSelection('L7C2>L8C0')))
      .toBe('The items this lens answers **scuba** at layer 7 and **aquarium** at layer 8.')
  })

  it('has nothing for an item, a pipeline, an expert, nothing selected, or another lens', () => {
    for (const sel of ['probe:probe_1', 'pipe:CP1', 'L7E2', 'L23C1>Generated:clothing', '']) {
      expect(valueCardLine(fitted, parseSelection(sel))).toBeUndefined()
    }
    expect(valueCardLine(NODES.values, parseSelection('L7C2'))).toBeUndefined()
  })
})

describe("the note beside the cluster chart's title", () => {
  it('says what a node is, on the axis the lens was fitted on', () => {
    expect(valuesChartNote(fitted)).toBe('each node is one value of label: the items answered with it, held out')
  })

  it('is absent for a lens that found its own groups', () => {
    expect(valuesChartNote(NODES.values)).toBeUndefined()
    expect(valuesChartNote(undefined)).toBeUndefined()
  })
})
