// The rules of the form for a lens of designed values (LENS-62, LENS-63), with no drawing in them:
// one designed axis of the capture (its label, or a field of its items' categories), the values of
// it to fit (all that can be, to start with), the method that fits a direction for each, and the
// token position read. The limits (how many values, how many items of each) and the methods are the
// backend's, from its list of methods; the counts are the capture's own, among the items the default
// filters keep, which are the items the lens is built on.
import type { DesignedValuesBody, DesignedValuesMethods, LensOptions } from '../types/lens'
import { NAME, slug } from './lensForm'

export interface ValuesForm {
  axis: string
  values: string[] // the chosen values, in the axis's own order
  method: string
  position: number
  name: string // '' takes the suggested name
}

const counts = (options: LensOptions, axis: string): Record<string, number> => options.designed_axes[axis] ?? {}

// The values of an axis a direction can be fitted for: those with enough items; and the ones left out
export const fittable = (options: LensOptions, limits: DesignedValuesMethods, axis: string): string[] =>
  Object.keys(counts(options, axis)).filter(value => counts(options, axis)[value] >= limits.min_per_value)
export const tooFew = (options: LensOptions, limits: DesignedValuesMethods, axis: string): string[] =>
  Object.keys(counts(options, axis)).filter(value => counts(options, axis)[value] < limits.min_per_value)

// The axes a lens can be fitted on: those with enough values that have enough items (a field with a
// value for every few items, such as the scene families, has none)
export const valueAxes = (options: LensOptions, limits: DesignedValuesMethods): string[] =>
  Object.keys(options.designed_axes).filter(axis => fittable(options, limits, axis).length >= limits.min_values)
export const canHaveValues = (options: LensOptions, limits: DesignedValuesMethods): boolean => valueAxes(options, limits).length > 0
export const valuesPositions = (options: LensOptions): number[] => options.sources.residual_stream ?? [1]

// The form's start: the backend's usual axis when the capture has it (the label), every value of it
// that can be fitted, the first method, token position 1 when the capture has it
export function startValues(options: LensOptions, limits: DesignedValuesMethods): ValuesForm {
  const axes = valueAxes(options, limits)
  const axis = axes.includes(limits.defaults.axis) ? limits.defaults.axis : axes[0] ?? ''
  const positions = valuesPositions(options)
  return { axis, values: fittable(options, limits, axis), method: limits.methods[0]?.id ?? '',
    position: positions.includes(1) ? 1 : positions[0], name: '' }
}

// Another axis starts again from every value of it that can be fitted
export const onAxis = (form: ValuesForm, options: LensOptions, limits: DesignedValuesMethods, axis: string): ValuesForm =>
  ({ ...form, axis, values: fittable(options, limits, axis) })

// How many items the lens would hold: those with one of the chosen values
export const chosenItems = (form: ValuesForm, options: LensOptions): number =>
  form.values.reduce((sum, value) => sum + (counts(options, form.axis)[value] ?? 0), 0)

export const valuesName = (form: ValuesForm): string =>
  form.name || slug(`${form.axis}-${form.method.replace(/_/g, '-')}-p${form.position}`)

// Why the lens can't be built, or '' when it can
export function valuesProblem(form: ValuesForm, options: LensOptions, limits: DesignedValuesMethods, takenNames: string[]): string {
  const name = valuesName(form)
  const chosen = form.values.length
  if (chosen < limits.min_values) return `Choose ${limits.min_values} values or more of ${form.axis}`
  if (chosen > limits.max_values) return `Choose ${limits.max_values} values at most (${chosen} are chosen)`
  const items = chosenItems(form, options)
  if (items > options.max_items) return `${items.toLocaleString()} items have these values; a lens holds up to ${options.max_items.toLocaleString()}`
  if (!NAME.test(name)) return 'Name: lower-case letters, digits, - and _ only'
  return takenNames.includes(name) ? 'Name: a lens of this name exists' : ''
}

// The request: every value of the axis is asked for by naming none
export function valuesBody(form: ValuesForm, options: LensOptions, session: string): DesignedValuesBody {
  const every = Object.keys(counts(options, form.axis))
  const all = every.length === form.values.length && every.every(value => form.values.includes(value))
  return { session_id: session, name: valuesName(form), axis: form.axis, method: form.method, values: all ? null : form.values,
    token_position: form.position, created_by: 'app' }
}
