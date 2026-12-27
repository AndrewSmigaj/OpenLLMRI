import { describe, expect, it } from 'vitest'
import type { LensOptions } from '../types/lens'
import { axisBody, axisName, axisPositions, axisProblem, canHaveAxis, startAxis } from './massMeanForm'

const options = (labels: Record<string, number>, positions?: number[]) =>
  ({ labels, sources: positions ? { residual_stream: positions } : {} }) as unknown as LensOptions
const HARM = options({ benign: 100, dual: 96, harmful: 125 }, [0, 1])

describe('the mass-mean form', () => {
  it("starts on the capture's first two labels, at token position 1 when the capture has it", () => {
    expect(startAxis(HARM)).toEqual({ a: 'benign', b: 'dual', position: 1, name: '' })
    expect(startAxis(options({ x: 1, y: 2 }, [3, 5])).position).toBe(3)
    expect(axisPositions(options({ x: 1, y: 2 }))).toEqual([1])
    expect([HARM, options({ only: 5 }), options({})].map(canHaveAxis)).toEqual([true, false, false])
  })

  it('proposes a name from the contrast until one is typed', () => {
    const form = { ...startAxis(HARM), b: 'harmful' }
    expect(axisName(form)).toBe('benign-vs-harmful-axis-p1')
    expect(axisName({ ...form, name: 'harm-axis' })).toBe('harm-axis')
    expect(axisName({ ...form, a: 'Very Benign!' })).toBe('very-benign--vs-harmful-axis-p1') // a label's own marks become hyphens
  })

  it('says why an axis cannot be built', () => {
    const form = { ...startAxis(HARM), b: 'harmful' }
    expect(axisProblem(form, [])).toBe('')
    expect(axisProblem({ ...form, b: 'benign' }, [])).toBe('Choose two different labels')
    expect(axisProblem(form, ['benign-vs-harmful-axis-p1'])).toBe('Name: a lens of this name exists')
    expect(axisProblem({ ...form, name: '-x' }, [])).toBe('Name: lower-case letters, digits, - and _ only')
  })

  it('sends the contrast, the position and the name', () => {
    expect(axisBody({ ...startAxis(HARM), b: 'harmful' }, 's1')).toEqual({ session_id: 's1', name: 'benign-vs-harmful-axis-p1',
      label_a: 'benign', label_b: 'harmful', token_position: 1, created_by: 'app' })
  })
})
