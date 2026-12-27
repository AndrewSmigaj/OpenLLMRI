// Tuning a lens in the workshop (ROOM-38; DESIGN.md C3, C4), drawn from utils/tuneForm.ts: a search
// over UMAP's settings and k, layer by layer, chosen by held-out AMI on selection folds and scored on
// a test portion the search never sees; then the tuned lens is built and validated. Basic asks for
// the axis to tune for and a name. Advanced holds the grid as values that switch on and off (with a
// box to add one), the k range, the test share, the folds, the family field, the seed, and how many
// test portions to draw (the tuned lens is built from the first; the others give its test scores a
// spread, LENS-21). The estimate is the search alone.
import { useEffect, useState } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LensMethods, LensSummary } from '../../types/lens'
import {
  GRID_LIMITS, TUNE_LIMITS, gridChoices, gridValue, setGrid, setMetrics, startTune, tunableAxes, tuneBody, tuneEstimate, tuneProblem,
  type GridList, type TuneForm,
} from '../../utils/tuneForm'
import { Button, NumberSlider, ValueChips } from '../controls'
import JobProgress from '../lenses/JobProgress'
import { BOX, FIELD, HEADING, NOTE, PROBLEM, SLIDERS } from './formStyles'

interface TunePanelProps {
  session: string
  lens: LensSummary
  methods: LensMethods
  takenNames: string[]
  disabled: boolean
  onTuned: (name: string) => void
}

const GRID: { list: GridList; label: string; title: string }[] = [
  { list: 'neighbours', label: 'Neighbours', title: "UMAP's neighbourhood sizes to try" },
  { list: 'dimensions', label: 'Dimensions', title: 'The dimensions UMAP reduces each layer to' },
  { list: 'minDist', label: 'Min. distance', title: 'How tightly UMAP may pack points (0 to 0.99)' },
]

export default function TunePanel({ session, lens, methods, takenNames, disabled, onTuned }: TunePanelProps) {
  const [form, setForm] = useState<TuneForm>(() => startTune(lens, methods))
  const [axes, setAxes] = useState<Record<string, string[]>>({})
  const [advanced, setAdvanced] = useState(false)
  const tune = useJobRunner(() => onTuned(form.name))
  useEffect(() => {
    let current = true
    apiClient.getLens(session, lens.name, false)
      .then(found => { if (current) setAxes(found.axes) })
      .catch(() => undefined) // the label stays the one axis offered
    return () => { current = false }
  }, [session, lens.name])

  const set = (change: Partial<TuneForm>) => setForm(f => ({ ...f, ...change }))
  const problem = tuneProblem(form, methods, takenNames)
  const locked = disabled || tune.running || tune.starting
  return (
    <div role="group" aria-label={`Tune ${lens.name}`} className="@container space-y-2">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <label className={FIELD} title="The designed axis the search matches its nodes to (held-out AMI)">
          Axis
          <select value={form.axis} onChange={e => set({ axis: e.target.value })} disabled={locked} className={BOX}>
            {tunableAxes(axes).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className={FIELD}>
          Name
          <input value={form.name} onChange={e => set({ name: e.target.value })} disabled={locked} className={`${BOX} w-56 font-mono`} />
        </label>
        <Button look="main" size="sm" disabled={locked || !!problem}
          onClick={() => tune.start(() => apiClient.tuneLens(session, lens.name, tuneBody(form)))}>
          {tune.starting ? 'Starting…' : 'Tune'}
        </Button>
        <Button look="quiet" aria-expanded={advanced} onClick={() => setAdvanced(a => !a)}>Advanced {advanced ? '▴' : '▾'}</Button>
      </div>
      <p className={NOTE}>{tuneEstimate(form, lens, methods)}</p>
      {advanced && (
        <div className="grid gap-x-8 gap-y-3 border-t border-line-soft pt-2 @3xl:grid-cols-2">
          <div className="space-y-1.5">
            <div className={HEADING}>The grid: every combination is tried at every layer</div>
            {GRID.map(({ list, label, title }) => (
              <div key={list} title={title}>
                <ValueChips label={label} choices={gridChoices(list, form, methods)} value={form[list]} disabled={locked}
                  onChange={values => setForm(f => setGrid(f, list, values))}
                  add={{ label: `Add a ${label.toLowerCase()} value`, parse: text => gridValue(list, text),
                    placeholder: `${GRID_LIMITS[list].min}–${GRID_LIMITS[list].max}` }} />
              </div>
            ))}
            <div title={`Distance metrics to try: ${methods.metrics.join(', ')}`}>
              <ValueChips label="Metrics" choices={methods.metrics} value={form.metrics} disabled={locked}
                onChange={metrics => setForm(f => setMetrics(f, metrics, methods))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <div className={HEADING}>The search</div>
            <div className="flex flex-wrap items-start gap-x-8 gap-y-1.5">
              <div className={SLIDERS}>
                <NumberSlider layout="row" label="k from" value={form.kMin} {...TUNE_LIMITS.k} disabled={locked}
                  onValueChange={kMin => set({ kMin })} title="The smallest k scored at every layer" />
                <NumberSlider layout="row" label="k to" value={form.kMax} {...TUNE_LIMITS.k} disabled={locked}
                  onValueChange={kMax => set({ kMax })} title="The largest k scored at every layer" />
                <NumberSlider layout="row" label="Test share" value={form.share} {...TUNE_LIMITS.share} precision={2} disabled={locked}
                  onValueChange={share => set({ share })} title="The share held out for the honest test score" />
              </div>
              <div className={SLIDERS}>
                <NumberSlider layout="row" label="Folds" value={form.folds} {...TUNE_LIMITS.folds} disabled={locked}
                  onValueChange={folds => set({ folds })} title="Selection folds over the rest" />
                <NumberSlider layout="row" label="Test draws" value={form.draws} {...TUNE_LIMITS.draws} disabled={locked}
                  onValueChange={draws => set({ draws })}
                  title="Test portions to draw: the tuned lens is built from the first, and the others show how much its honest score moves with the portion" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <label className={FIELD}
                title="The categories field naming each item's family (the lens's own to start); empty: no families, so the split is stratified and weaker">
                Family field
                <input value={form.family} onChange={e => set({ family: e.target.value })} disabled={locked} placeholder="none"
                  className={`${BOX} w-28 font-mono`} />
              </label>
              <label className={FIELD} title="Empty: the lens's own seed">
                Seed
                <input value={form.seed ?? ''} disabled={locked} className={`${BOX} w-16`} inputMode="numeric"
                  onChange={e => { const digits = e.target.value.replace(/[^0-9]/g, ''); set({ seed: digits === '' ? null : Number(digits) }) }} />
              </label>
            </div>
          </div>
        </div>
      )}
      {problem && <p className={PROBLEM}>{problem}.</p>}
      {tune.error && <p className={PROBLEM}>{tune.error}</p>}
      {tune.job && <JobProgress job={tune.job} title="Tuning" onCancel={tune.running ? tune.cancel : undefined} />}
    </div>
  )
}
