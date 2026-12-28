// The workshop's form for a lens of designed values (ROOM-38, LENS-62, LENS-63), drawn from its
// rules (utils/valuesForm.ts): one designed axis of the capture, the values of it to fit, and the
// method that fits a direction for each value at every layer. A node of the lens is one value. The
// lens is validated as it is built, each item placed by a fit that did not see it, and the build
// runs in the background.
import { useState } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { DesignedValuesMethods, LensOptions } from '../../types/lens'
import { slug } from '../../utils/lensForm'
import { chosenItems, fittable, onAxis, startValues, tooFew, valueAxes, valuesBody, valuesName, valuesPositions, valuesProblem,
  type ValuesForm } from '../../utils/valuesForm'
import { Button, Segmented, ValueChips } from '../controls'
import JobProgress from '../lenses/JobProgress'
import { BOX, FIELD, NOTE, PROBLEM } from './formStyles'

interface ValuesPanelProps {
  session: string
  options: LensOptions
  limits: DesignedValuesMethods // the methods and the limits, from the backend's list
  takenNames: string[]
  disabled: boolean
  onBuilt: (name: string) => void
}

export default function ValuesPanel({ session, options, limits, takenNames, disabled, onBuilt }: ValuesPanelProps) {
  const [form, setForm] = useState<ValuesForm>(() => startValues(options, limits))
  const build = useJobRunner(job => onBuilt(String(job.params.name)))
  const set = (change: Partial<ValuesForm>) => setForm(f => ({ ...f, ...change }))
  const problem = valuesProblem(form, options, limits, takenNames)
  const locked = disabled || build.running || build.starting
  const counts = options.designed_axes[form.axis] ?? {}
  const left = tooFew(options, limits, form.axis)
  const method = limits.methods.find(m => m.id === form.method)
  return (
    <div role="group" aria-label="Build a lens of designed values" className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <label className={FIELD}>
          Axis
          <select value={form.axis} onChange={e => setForm(f => onAxis(f, options, limits, e.target.value))} disabled={locked} className={BOX}>
            {valueAxes(options, limits).map(axis => (
              <option key={axis} value={axis}>{axis} ({Object.keys(options.designed_axes[axis]).length} values)</option>
            ))}
          </select>
        </label>
        <Segmented label="Method" value={form.method} disabled={locked} onChange={chosen => set({ method: chosen })}
          choices={limits.methods.map(m => ({ value: m.id, label: m.name, title: m.note }))} />
        <Segmented label="Token position" value={form.position} disabled={locked} onChange={position => set({ position })}
          choices={valuesPositions(options).map(p => ({ value: p, label: String(p) }))} />
      </div>
      <ValueChips label="Values" choices={fittable(options, limits, form.axis)} value={form.values} disabled={locked}
        onChange={values => set({ values })} format={value => `${value} (${counts[value]})`} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <label className={FIELD}>
          Name
          <input value={valuesName(form)} onChange={e => set({ name: slug(e.target.value) })} disabled={locked} className={`${BOX} w-56 font-mono`} />
        </label>
        <Button look="main" size="sm" disabled={locked || !!problem}
          onClick={() => build.start(() => apiClient.buildDesignedValues(valuesBody(form, options, session)))}>
          {build.starting ? 'Starting…' : 'Build'}
        </Button>
        <span className={NOTE}>{chosenItems(form, options).toLocaleString()} items of {form.values.length} values</span>
      </div>
      <p className={NOTE}>
        One direction for each value at every layer{method ? `: ${method.note}` : ''}. A node is one value; each item is placed by a fit
        that did not see it, and the lens is validated as it is built.
      </p>
      {left.length > 0 && (
        <p className={NOTE}>
          Left out, with fewer than {limits.min_per_value} items: {left.map(value => `${value} (${counts[value]})`).join(', ')}.
        </p>
      )}
      {problem && <p className={PROBLEM}>{problem}.</p>}
      {build.error && <p className={PROBLEM}>{build.error}</p>}
      {build.job && <JobProgress job={build.job} title="Build" onCancel={build.running ? build.cancel : undefined} />}
    </div>
  )
}
