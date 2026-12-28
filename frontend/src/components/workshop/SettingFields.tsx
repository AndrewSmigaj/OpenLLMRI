// A reduction's choices as the workshop's forms draw them (LENS-58): one switch per choice, from the
// description in utils/lensKinds.ts with the choices the backend lists; and the two grids a form's
// sliders sit in. The build form and the one-layer preview share them (and settingSliders.tsx for
// the reduction's numbers), so neither names a reduction's settings.
import type { ReactElement } from 'react'
import { fieldChoices, reductionForm } from '../../utils/lensKinds'
import { Segmented } from '../controls'
import { SLIDERS } from './formStyles'
import type { SettingsProps } from './settingSliders'

export function SettingChoices({ method, values, disabled, onChange }: SettingsProps) {
  return (
    <>
      {reductionForm(method.id).fields.flatMap(field => (field.kind !== 'choice' ? [] : [
        <span key={field.key} title={field.title}>
          <Segmented label={field.label} value={String(values[field.key])} disabled={disabled}
            choices={fieldChoices(method, field).map(choice => ({ value: choice, label: choice }))}
            onChange={choice => onChange({ [field.key]: choice })} />
        </span>,
      ]))}
    </>
  )
}

// Sliders in two grids side by side, the first taking the odd one; each grid's rows line up, and the
// second wraps under the first on a narrow bench
export function SliderColumns({ sliders }: { sliders: ReactElement[] }) {
  const first = Math.ceil(sliders.length / 2)
  return (
    <div className="flex flex-wrap items-start gap-x-8 gap-y-1.5">
      <div className={SLIDERS}>{sliders.slice(0, first)}</div>
      {sliders.length > first && <div className={SLIDERS}>{sliders.slice(first)}</div>}
    </div>
  )
}
