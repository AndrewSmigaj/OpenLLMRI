import { describe, expect, it } from 'vitest'
import type { LensOptions } from '../types/lens'
import { TANK_DESIGNED_AXES, VALUES_METHODS } from '../test/designedValues'
import { canHaveValues, chosenItems, fittable, onAxis, startValues, tooFew, valueAxes, valuesBody, valuesName, valuesPositions,
  valuesProblem } from './valuesForm'

// The tank capture's designed axes as the backend lists them, with two fields added that no lens
// can be fitted on (a scene family for every few items, and a tone with one value rare)
const options = (axes = TANK_DESIGNED_AXES, positions: number[] | null = [0, 1], maxItems = 4095) =>
  ({ designed_axes: axes, sources: positions ? { residual_stream: positions } : {}, max_items: maxItems }) as unknown as LensOptions
const TANK = options()
const SCENES = Object.fromEntries(Array.from({ length: 60 }, (_, i) => [`scene_${i}`, 5]))
const WITH_MORE = options({ ...TANK_DESIGNED_AXES, scene: SCENES, tone: { common: 480, rare: 4, odd: 15 } })
const LIMITS = VALUES_METHODS

describe('the form for a lens of designed values', () => {
  it("starts on the label with every value of it, the first method, and token position 1 when the capture has it", () => {
    expect(startValues(TANK, LIMITS)).toEqual({ axis: 'label', values: ['aquarium', 'clothing', 'scuba', 'septic', 'vehicle'],
      method: 'mass_mean', position: 1, name: '' })
    expect(startValues(options(TANK_DESIGNED_AXES, [3, 5]), LIMITS).position).toBe(3)
    expect(valuesPositions(options(TANK_DESIGNED_AXES, null))).toEqual([1])
    // a capture without the usual axis starts on its first
    const rest = Object.fromEntries(Object.entries(TANK_DESIGNED_AXES).filter(([axis]) => axis !== 'label'))
    expect(startValues(options(rest), LIMITS).axis).toBe('register')
  })

  it('offers the axes with enough values that have enough items, and of an axis the values that have', () => {
    expect(valueAxes(WITH_MORE, LIMITS)).toEqual(['label', 'register', 'structure', 'tone']) // no scene: every value has 5 items
    expect(fittable(WITH_MORE, LIMITS, 'tone')).toEqual(['common', 'odd'])
    expect(tooFew(WITH_MORE, LIMITS, 'tone')).toEqual(['rare'])
    expect(fittable(WITH_MORE, LIMITS, 'scene')).toEqual([])
    expect([TANK, options({ label: { only: 50 } }), options({}), options({ label: { a: 50, b: 3 } })].map(o => canHaveValues(o, LIMITS)))
      .toEqual([true, false, false, false])
  })

  it('starts another axis again from every value of it that can be fitted', () => {
    const form = { ...startValues(WITH_MORE, LIMITS), values: ['aquarium', 'vehicle'], method: 'logistic', name: 'mine' }
    expect(onAxis(form, WITH_MORE, LIMITS, 'tone')).toEqual({ ...form, axis: 'tone', values: ['common', 'odd'] })
  })

  it('counts the items the lens would hold, and suggests a name from the axis, the method and the position', () => {
    const form = startValues(TANK, LIMITS)
    expect(chosenItems(form, TANK)).toBe(499)
    expect(chosenItems({ ...form, values: ['aquarium', 'scuba'] }, TANK)).toBe(199)
    expect(valuesName(form)).toBe('label-mass-mean-p1')
    expect(valuesName({ ...form, axis: 'register', method: 'logistic', position: 0 })).toBe('register-logistic-p0')
    expect(valuesName({ ...form, name: 'my-own' })).toBe('my-own')
  })

  it("says why a lens can't be built: too few or too many values, more items than a lens holds, a bad or taken name", () => {
    const form = startValues(TANK, LIMITS)
    expect(valuesProblem(form, TANK, LIMITS, [])).toBe('')
    expect(valuesProblem({ ...form, values: ['aquarium'] }, TANK, LIMITS, [])).toBe('Choose 2 values or more of label')
    expect(valuesProblem({ ...form, values: [] }, TANK, LIMITS, [])).toBe('Choose 2 values or more of label')
    const many = { ...form, axis: 'scene', values: Object.keys(SCENES).slice(0, 21) }
    expect(valuesProblem(many, WITH_MORE, { ...LIMITS, min_per_value: 1 }, [])).toBe('Choose 20 values at most (21 are chosen)')
    expect(valuesProblem(form, options(TANK_DESIGNED_AXES, [1], 400), LIMITS, [])).toBe('499 items have these values; a lens holds up to 400')
    expect(valuesProblem({ ...form, name: 'Bad Name' }, TANK, LIMITS, [])).toBe('Name: lower-case letters, digits, - and _ only')
    expect(valuesProblem(form, TANK, LIMITS, ['label-mass-mean-p1'])).toBe('Name: a lens of this name exists')
  })

  it('asks for every value of the axis by naming none, and for some by naming them', () => {
    const form = startValues(TANK, LIMITS)
    expect(valuesBody(form, TANK, 's1')).toEqual({ session_id: 's1', name: 'label-mass-mean-p1', axis: 'label', method: 'mass_mean',
      values: null, token_position: 1, created_by: 'app' })
    expect(valuesBody({ ...form, values: ['aquarium', 'vehicle'], method: 'logistic' }, TANK, 's1')).toMatchObject({
      name: 'label-logistic-p1', method: 'logistic', values: ['aquarium', 'vehicle'] })
    // an axis with a value that can't be fitted: the ones that can are named, so the rare one is not asked for
    const tone = onAxis(form, WITH_MORE, LIMITS, 'tone')
    expect(valuesBody(tone, WITH_MORE, 's1').values).toEqual(['common', 'odd'])
  })
})
