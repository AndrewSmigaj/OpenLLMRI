// The workshop's mass-mean form (ROOM-38), drawn from its rules (utils/massMeanForm.ts): one
// designed contrast, label A at -1 against label B at +1, an axis at every layer. The lens is
// validated on held-out families as it is built, and the build runs in the background.
import { useState } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LensOptions } from '../../types/lens'
import { slug } from '../../utils/lensForm'
import { axisBody, axisLabels, axisName, axisPositions, axisProblem, startAxis, type AxisForm } from '../../utils/massMeanForm'
import { Button, Segmented } from '../controls'
import JobProgress from '../lenses/JobProgress'
import { BOX, FIELD, NOTE, PROBLEM } from './formStyles'

interface MassMeanPanelProps {
  session: string
  options: LensOptions
  takenNames: string[]
  disabled: boolean
  onBuilt: (name: string) => void
}

export default function MassMeanPanel({ session, options, takenNames, disabled, onBuilt }: MassMeanPanelProps) {
  const [form, setForm] = useState<AxisForm>(() => startAxis(options))
  const build = useJobRunner(job => onBuilt(String(job.params.name)))
  const set = (change: Partial<AxisForm>) => setForm(f => ({ ...f, ...change }))
  const labels = axisLabels(options)
  const problem = axisProblem(form, takenNames)
  const locked = disabled || build.running || build.starting
  const pick = (text: string, value: string, change: (label: string) => void) => (
    <label className={FIELD}>
      {text}
      <select value={value} onChange={e => change(e.target.value)} disabled={locked} className={BOX}>
        {labels.map(l => <option key={l} value={l}>{l} ({options.labels[l]})</option>)}
      </select>
    </label>
  )
  return (
    <div role="group" aria-label="Build a mass-mean axis" className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {pick('A, at −1', form.a, a => set({ a }))}
        {pick('B, at +1', form.b, b => set({ b }))}
        <Segmented label="Token position" value={form.position} disabled={locked} onChange={position => set({ position })}
          choices={axisPositions(options).map(p => ({ value: p, label: String(p) }))} />
        <label className={FIELD}>
          Name
          <input value={axisName(form)} onChange={e => set({ name: slug(e.target.value) })} disabled={locked} className={`${BOX} w-56 font-mono`} />
        </label>
        <Button look="main" size="sm" disabled={locked || !!problem}
          onClick={() => build.start(() => apiClient.buildMassMean(axisBody(form, session)))}>
          {build.starting ? 'Starting…' : 'Build'}
        </Button>
      </div>
      <p className={NOTE}>One axis per layer: B's mean minus A's. Validated on held-out families as it is built.</p>
      {problem && <p className={PROBLEM}>{problem}.</p>}
      {build.error && <p className={PROBLEM}>{build.error}</p>}
      {build.job && <JobProgress job={build.job} title="Build" onCancel={build.running ? build.cancel : undefined} />}
    </div>
  )
}
