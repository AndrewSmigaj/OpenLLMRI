// A reduction's numbers as sliders whose number can be typed (LENS-58), from the description in
// utils/lensKinds.ts with the ranges the backend lists: one element per number, in the reduction's
// order, each laid out as a row of a slider grid. A list and not a component, so that a form can set
// them among its own sliders (a layer, k) and in columns.
import type { ReactElement } from 'react'
import type { ReductionMethod, ReductionSettings } from '../../types/lens'
import { fieldRange, reductionForm } from '../../utils/lensKinds'
import { NumberSlider } from '../controls'

export interface SettingsProps {
  method: ReductionMethod
  values: ReductionSettings
  disabled: boolean
  onChange: (change: ReductionSettings) => void
}

export function settingSliders({ method, values, disabled, onChange }: SettingsProps): ReactElement[] {
  return reductionForm(method.id).fields.flatMap(field => (field.kind !== 'number' ? [] : [
    <NumberSlider key={field.key} layout="row" label={field.label} value={Number(values[field.key])} {...fieldRange(method, field)}
      step={field.step} precision={field.precision} stops={field.stops} disabled={disabled} title={field.title}
      onValueChange={value => onChange({ [field.key]: value })} />,
  ]))
}
