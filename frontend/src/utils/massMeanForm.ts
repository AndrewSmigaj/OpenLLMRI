// The mass-mean form's rules, with no drawing in them: one designed contrast, label A against label
// B, read at a token position of the residual stream. A's mean sits at -1 and B's at +1 on the axis
// each layer gets; the lens is validated on held-out families as it is built.
import type { LensOptions } from '../types/lens'
import { NAME, slug } from './lensForm'

export interface AxisForm {
  a: string // the label at -1
  b: string // the label at +1
  position: number
  name: string // '' takes the suggested name
}

// An axis runs between two labels: a capture with fewer has none to build
export const axisLabels = (options: LensOptions): string[] => Object.keys(options.labels)
export const canHaveAxis = (options: LensOptions): boolean => axisLabels(options).length >= 2
export const axisPositions = (options: LensOptions): number[] => options.sources.residual_stream ?? [1]

export function startAxis(options: LensOptions): AxisForm {
  const labels = axisLabels(options)
  const positions = axisPositions(options)
  return { a: labels[0] ?? '', b: labels[1] ?? '', position: positions.includes(1) ? 1 : positions[0], name: '' }
}

export const axisName = (form: AxisForm): string => form.name || slug(`${form.a}-vs-${form.b}-axis-p${form.position}`)

// Why the axis can't be built, or '' when it can
export function axisProblem(form: AxisForm, takenNames: string[]): string {
  const name = axisName(form)
  if (form.a === form.b) return 'Choose two different labels'
  if (!NAME.test(name)) return 'Name: lower-case letters, digits, - and _ only'
  return takenNames.includes(name) ? 'Name: a lens of this name exists' : ''
}

export const axisBody = (form: AxisForm, session: string) =>
  ({ session_id: session, name: axisName(form), label_a: form.a, label_b: form.b, token_position: form.position, created_by: 'app' })
