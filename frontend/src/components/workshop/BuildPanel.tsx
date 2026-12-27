// The workshop's build form (ROOM-38), drawn from the form's rules (utils/lensForm.ts). Basic holds
// what most lenses need, as sliders whose numbers can also be typed: UMAP's neighbours, dimensions
// and minimum distance, its distance metric, k and a name. Advanced holds how each layer's k is
// chosen, the site, the filters, the held-out families and settings per layer (each row saying
// where its settings came from). "Rebuild with…" on the bench opens the form filled in from that
// lens. The one-layer preview sits beside the settings on a wide bench and under them on a narrow
// one. Defaults come from the backend, and the capture's own labels, steps, layers and categories
// fill the choices. The build runs in the background.
import { useState } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LensMethods, LensOptions, Metric, SettingsSource } from '../../types/lens'
import {
  K_ONE, K_TABLE, LIMITS, STOPS, buildBody, canBuild, chooseKBy, editRow, fillFromPreview, formLayers, formProblems, positionsOf,
  previewBase, previewStart, setBasic, setSource, setTable, shownK, slug, startForm, suggestedName, type BuildForm, type LensFormStart,
} from '../../utils/lensForm'
import { sourceLabel } from '../../utils/lensSource'
import { Button, NumberSlider, Segmented, Toggle, ValueChips } from '../controls'
import JobProgress from '../lenses/JobProgress'
import PreviewPanel from './PreviewPanel'
import { BOX, FIELD, HEADING, NOTE, PROBLEM, SLIDERS } from './formStyles'

interface BuildPanelProps {
  session: string
  options: LensOptions
  methods: LensMethods
  takenNames: string[]
  disabled: boolean
  start?: LensFormStart | null // a lens to rebuild with other settings
  onClearStart?: () => void
  onBuilt: (name: string) => void
  previewing: boolean // the one-layer preview is open (the page keeps it in the address)
  onPreviewing: (on: boolean) => void
}

const SOURCE_NOTES: Record<SettingsSource, string> = {
  form: "the form's lens-wide settings",
  table: 'set in this table',
  preview: 'copied from an in-sample preview',
  'preview held out': 'copied from a held-out preview: chosen on held-out scores, so validation is selection-biased',
  tuned: 'chosen by a search on held-out scores: validation is selection-biased; its test score is the honest one',
}
const numberOr = (text: string, fallback: number) => Number(text) || fallback

export default function BuildPanel({ session, options, methods, takenNames, disabled, start, onClearStart, onBuilt, previewing,
                                     onPreviewing }: BuildPanelProps) {
  const [form, setForm] = useState<BuildForm>(() => startForm(options, methods, start))
  const [advanced, setAdvanced] = useState(form.rows !== null)
  const build = useJobRunner(job => onBuilt(String(job.params.name)))
  const layers = formLayers(options)
  const name = form.name || suggestedName(form, options, takenNames, start)
  const problems = formProblems(form, options, takenNames, name)
  const locked = disabled || build.running || build.starting
  const set = (change: Partial<BuildForm>) => setForm(f => ({ ...f, ...change }))
  const basic = (change: Parameters<typeof setBasic>[1]) => setForm(f => setBasic(f, change))
  const row = (li: number, change: Parameters<typeof editRow>[2]) => setForm(f => editRow(f, li, change))
  const method = methods.k_auto.find(m => m.id === form.kBy)
  const steps = Object.keys(options.steps).map(Number)

  return (
    <div role="group" aria-label="Build a lens with nodes per layer" className="@container space-y-2">
      {start && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-xs font-semibold text-ink">Rebuild <span className="font-mono">{start.from}</span> with other settings</p>
          {onClearStart && <Button look="quiet" onClick={onClearStart}>a new lens instead</Button>}
        </div>
      )}
      <div className={previewing ? 'grid items-start gap-3 @4xl:grid-cols-[26rem_minmax(0,1fr)]' : ''}>
        <div className="space-y-2">
          <div className="flex flex-wrap items-start gap-x-8 gap-y-1.5">
            <div className={SLIDERS}>
              <NumberSlider layout="row" label="Neighbours" value={form.n_neighbors} {...LIMITS.n_neighbors} stops={STOPS.n_neighbors}
                disabled={locked} onValueChange={n_neighbors => basic({ n_neighbors })}
                title="UMAP's neighbourhood size: small sees local detail, large sees broad structure" />
              <NumberSlider layout="row" label="Dimensions" value={form.dimensions} {...LIMITS.dimensions} stops={STOPS.dimensions}
                disabled={locked} onValueChange={dimensions => basic({ dimensions })}
                title="The dimensions UMAP reduces each layer to; the clusters are found there" />
            </div>
            <div className={SLIDERS}>
              <NumberSlider layout="row" label="Min. distance" value={form.min_dist} {...LIMITS.min_dist} precision={2}
                disabled={locked} onValueChange={min_dist => basic({ min_dist })}
                title="How tightly UMAP may pack points: 0 packs clusters tight, larger values spread them" />
              <NumberSlider layout="row" label="k" value={form.k} {...LIMITS.k} stops={STOPS.k} disabled={locked || form.kBy !== K_ONE}
                onValueChange={k => set({ k })}
                title="Clusters per layer (Advanced chooses it per layer by a method or from the table)" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span title="How UMAP measures distance between states before it finds neighbours">
              <Segmented label="Metric" value={form.metric} choices={methods.metrics.map(m => ({ value: m, label: m }))}
                disabled={locked} onChange={(metric: Metric) => basic({ metric })} />
            </span>
            <label className={FIELD}>
              Name
              <input value={name} disabled={locked} onChange={e => set({ name: slug(e.target.value) })} className={`${BOX} w-56 font-mono`} />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button look="main" size="sm" onClick={() => build.start(() => apiClient.buildLens(buildBody(form, session, name)))}
              disabled={locked || !canBuild(problems)}>
              {build.starting ? 'Starting…' : 'Build'}
            </Button>
            <Button look="quiet" aria-expanded={advanced} onClick={() => setAdvanced(a => !a)}>Advanced {advanced ? '▴' : '▾'}</Button>
            <Button look="quiet" aria-expanded={previewing} onClick={() => onPreviewing(!previewing)}
              title="Fit one layer with these settings in seconds: its clusters in 3-D and how well they match each axis">
              Preview a layer {previewing ? '▴' : '▾'}
            </Button>
            <p className={`${NOTE} ml-auto`}>
              {options.default_items} items with the default filters (a lens holds up to {options.max_items.toLocaleString()})
            </p>
          </div>
          {problems.name && <p className={PROBLEM}>Name: {problems.name}.</p>}
          {problems.tooMany && (
            <p className={PROBLEM}>Too many items for one lens: set Max items, or choose labels or steps, under Advanced.</p>
          )}
          {problems.badRow >= 0 && (
            <p className={PROBLEM}>
              Layer {layers[problems.badRow]}'s row is out of range (neighbours 2–200, dimensions 2–50, min distance 0–0.99, k 1–50).
            </p>
          )}
        </div>
        {previewing && (
          <PreviewPanel layers={layers} metrics={methods.metrics} disabled={locked} initial={li => previewStart(form, li)}
            base={previewBase(form, session)}
            onUse={(li, values, heldOut) => { setForm(f => fillFromPreview(f, layers, li, values, heldOut)); setAdvanced(true) }} />
        )}
      </div>

      {advanced && (
        <div className="space-y-3 border-t border-line-soft pt-2">
          <div className="grid gap-x-8 gap-y-3 @3xl:grid-cols-2">
            <div className="space-y-1.5">
              <div className={HEADING}>k per layer</div>
              <Segmented label="Each layer's k" hideLabel value={form.kBy} disabled={locked}
                onChange={by => setForm(f => chooseKBy(f, layers, by))}
                choices={[{ value: K_ONE, label: `k = ${form.k} everywhere`, title: 'The same k at every layer' },
                  ...methods.k_auto.map(m => ({ value: m.id, label: `by ${m.id}`, title: m.note })),
                  { value: K_TABLE, label: 'from the table', title: "Each layer's k as the settings table below gives it" }]} />
              <p className={NOTE}>
                {method ? `${method.id}: ${method.note}. ` : ''}
                After a build, any layer's k can be changed by hand from its suggestions (a new version).
              </p>
              <div className={`${HEADING} pt-1`}>Grouping and site</div>
              <p className="text-xs text-ink">{methods.groupings.map(g => g.label).join('; ')}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <Segmented label="Source" value={form.source} disabled={locked} onChange={source => setForm(f => setSource(f, options, source))}
                  choices={Object.keys(options.sources).map(s => ({ value: s, label: sourceLabel(s) }))} />
                <Segmented label="Token position" value={form.position} disabled={locked} onChange={position => set({ position })}
                  choices={positionsOf(form, options, methods).map(p => ({ value: p, label: String(p) }))} />
                <label className={FIELD}>
                  Seed
                  <input type="number" value={form.seed} disabled={locked} className={`${BOX} w-16`}
                    onChange={e => set({ seed: numberOr(e.target.value, 0) })} />
                </label>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className={HEADING}>Filters</div>
              <ValueChips label="Labels" choices={Object.keys(options.labels)} value={form.labels} disabled={locked}
                format={label => `${label} (${options.labels[label]})`} onChange={labels => set({ labels })} />
              {!form.labels.length && <p className={NOTE}>No label switched on keeps them all.</p>}
              {steps.length > 1 && (
                <ValueChips label="Steps" choices={steps} value={form.steps} disabled={locked}
                  format={step => `${step} (${options.steps[String(step)]})`} onChange={next => set({ steps: next })} />
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <Toggle label="Only the last occurrence of the word in each text" checked={form.lastOnly} disabled={locked}
                  onCheckedChange={lastOnly => set({ lastOnly })} />
                <label className={FIELD} title="A larger capture is subsampled to this many items, keeping the label shares">
                  Max items
                  <input type="number" min={10} max={options.max_items} value={form.maxItems ?? ''} disabled={locked} placeholder="all"
                    className={`${BOX} w-20`} onChange={e => set({ maxItems: e.target.value ? Number(e.target.value) : null })} />
                </label>
              </div>
              <div className={`${HEADING} pt-1`}>Held-out families</div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <label className={FIELD} title="Validation, tuning, routes and the axes analysis hold out whole families named by this field">
                  Families
                  <select value={form.holdout.family_field ?? ''} disabled={locked} className={BOX}
                    onChange={e => set({ holdout: { ...form.holdout, family_field: e.target.value || null } })}>
                    <option value="">none (stratified folds, weaker)</option>
                    {Object.entries(options.category_fields).map(([key, count]) => (
                      <option key={key} value={key}>{key} ({count} values)</option>
                    ))}
                  </select>
                </label>
                <span title="Keep family names whole, not just their first two underscore parts">
                  <Toggle label="whole names" checked={form.holdout.whole_families} disabled={locked}
                    onCheckedChange={whole_families => set({ holdout: { ...form.holdout, whole_families } })} />
                </span>
                <label className={FIELD} title="More family folds than this merge round-robin, each still holding out whole families">
                  Fold cap
                  <input type="number" min={2} max={50} value={form.holdout.max_folds ?? ''} placeholder="none" disabled={locked}
                    className={`${BOX} w-14`}
                    onChange={e => set({ holdout: { ...form.holdout, max_folds: e.target.value ? Number(e.target.value) : null } })} />
                </label>
              </div>
              <p className={NOTE}>
                {options.declared_holdout
                  ? `The capture's set declares ${options.declared_holdout.family_field ?? 'no families'}${options.declared_holdout.whole_families ? ', names whole' : ''}. `
                  : ''}
                The lens keeps this design, and its later jobs use it.
              </p>
            </div>
          </div>
          <div className="space-y-1">
            <Toggle label="Settings per layer" checked={form.rows !== null} disabled={locked}
              onCheckedChange={on => setForm(f => setTable(f, layers, on))} />
            {form.rows && (
              <div className="overflow-x-auto">
                <table className="text-[11px] text-ink" aria-label="Settings per layer">
                  <thead>
                    <tr className="text-ink-faint">
                      {['layer', 'neighbours', 'dimensions', 'min dist', 'metric', 'k', 'from'].map(head => (
                        <th key={head} className="pr-2 text-left font-normal">{head}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {form.rows.map((r, li) => (
                      <tr key={layers[li]}>
                        <td className="pr-2 font-mono">L{layers[li]}</td>
                        <td className="pr-2"><input type="number" {...LIMITS.n_neighbors} value={r.n_neighbors} disabled={locked}
                          aria-label={`L${layers[li]} neighbours`} className={`${BOX} w-14`}
                          onChange={e => row(li, { n_neighbors: numberOr(e.target.value, 2) })} /></td>
                        <td className="pr-2"><input type="number" {...LIMITS.dimensions} value={r.dimensions} disabled={locked}
                          aria-label={`L${layers[li]} dimensions`} className={`${BOX} w-14`}
                          onChange={e => row(li, { dimensions: numberOr(e.target.value, 2) })} /></td>
                        <td className="pr-2"><input type="number" {...LIMITS.min_dist} value={r.min_dist} disabled={locked}
                          aria-label={`L${layers[li]} minimum distance`} className={`${BOX} w-16`}
                          onChange={e => row(li, { min_dist: Math.min(LIMITS.min_dist.max, Math.max(0, numberOr(e.target.value, 0))) })} /></td>
                        <td className="pr-2">
                          <select value={r.metric} disabled={locked} className={BOX} aria-label={`L${layers[li]} metric`}
                            onChange={e => row(li, { metric: e.target.value as Metric })}>
                            {methods.metrics.map(m => <option key={m} value={m}>{m}</option>)}
                          </select>
                        </td>
                        <td className="pr-2"><input type={method ? 'text' : 'number'} {...LIMITS.k} value={shownK(form, r)}
                          disabled={locked || form.kBy !== K_TABLE} aria-label={`L${layers[li]} k`} className={`${BOX} w-16`}
                          title={form.kBy === K_TABLE ? '' : 'Choose "from the table" under k per layer to set it here'}
                          onChange={e => row(li, { k: numberOr(e.target.value, 1) })} /></td>
                        <td className="text-ink-muted" title={SOURCE_NOTES[r.source]}>{r.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {build.error && <p className={PROBLEM}>Could not start the build: {build.error}</p>}
      {build.job && <JobProgress job={build.job} title="Build" onCancel={build.running ? build.cancel : undefined} />}
    </div>
  )
}
