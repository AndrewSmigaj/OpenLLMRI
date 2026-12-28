// A validated lens's results: held-out scores across the layers at its own k, and the k profile,
// a layers × k grid of one measure, with the lens's k and the held-out best (by AMI, DESIGN.md C3)
// marked. Choosing k by its held-out score is selection-biased; the chart says so. A tuned lens's
// own validation is partly selection-biased too, and says so: its tuning's test score is the honest one.
// A lens of designed values has one k and no raw space to stand against: its validation is drawn by
// its own results (ValuesResults).
import { useEffect, useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { apiClient } from '../../api/client'
import type { KSuggestion, LensSummary, Validation } from '../../types/lens'
import { heldoutBest } from '../../utils/validation'
import { K_PROFILE_HEIGHT, kProfileOption, measuresFor, profileLayers } from '../../utils/kProfile'
import { foldsLabel } from '../../utils/foldsLabel'
import { exportElementChart } from '../../utils/exportFigure'
import { reductionForm, reductionOf } from '../../utils/lensKinds'
import { useEChart } from '../../hooks/useEChart'
import ExportMenu from '../common/ExportMenu'
import ValuesResults from './ValuesResults'

const NO_KS: number[] = []

interface LensValidationProps {
  session: string
  lens: LensSummary
  rawPcaNote?: boolean // say so under the raw-space chart when its lines rest on the approximate PCA
}

export default function LensValidation(props: LensValidationProps) {
  return props.lens.answers.values ? <ValuesResults session={props.session} lens={props.lens} /> : <NodesValidation {...props} />
}

function NodesValidation({ session, lens, rawPcaNote = false }: LensValidationProps) {
  const reduction = reductionForm(reductionOf(lens.settings)).name
  const levels = lens.answers.versions?.levels !== false // a grouping without a tree has no levels to mark
  const [validation, setValidation] = useState<Validation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [axis, setAxis] = useState('label')
  const [measureId, setMeasureId] = useState('ami')
  // The build's in-sample suggestions (elbow, silhouette, hierarchy levels), marked beside the profile
  const [suggestions, setSuggestions] = useState<Record<string, KSuggestion>>({})
  useEffect(() => {
    let current = true
    apiClient.getLens(session, lens.name, false)
      .then(found => { if (current) setSuggestions(found.manifest?.suggestions ?? {}) })
      .catch(() => undefined)
    return () => { current = false }
  }, [session, lens.name])

  useEffect(() => {
    let current = true
    apiClient.getLensValidation(session, lens.name)
      .then(found => { if (current) setValidation(found) })
      .catch(err => { if (current) setError(err instanceof Error ? err.message : String(err)) })
    return () => { current = false }
  }, [session, lens.name, lens.validation?.created_at])

  const layers = useMemo(() => (validation ? profileLayers(validation) : []), [validation])
  const own = lens.k_per_layer ?? NO_KS
  const measures = useMemo(() => (validation ? measuresFor(validation, axis) : []), [validation, axis])
  const measure = measures.find(m => m.id === measureId) ?? measures[0]
  const best = useMemo(() => (validation ? heldoutBest(validation, axis) : {}), [validation, axis])

  const byLayer = useMemo<echarts.EChartsOption | null>(() => {
    if (!validation) return null
    const at = (li: number) => validation.layers[String(layers[li])]?.[String(own[li])]?.heldout[axis]
    const line = (name: string, read: (s: NonNullable<ReturnType<typeof at>>) => number) =>
      ({ name, type: 'line' as const, data: layers.map((_, li) => { const s = at(li); return s ? read(s) : null }), connectNulls: true })
    return {
      title: { text: `Held out on ${axis}, at this version's k`, left: 'center', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' }, legend: { bottom: 0, textStyle: { fontSize: 10 } },
      grid: { left: 40, right: 16, top: 28, bottom: 40 },
      xAxis: { type: 'category', data: layers.map(l => `L${l}`), axisLabel: { fontSize: 9 } },
      yAxis: { type: 'value', min: -0.2, max: 1, axisLabel: { fontSize: 9 } },
      series: [line('κ', s => s.kappa), line('accuracy', s => s.accuracy), line('worst fold', s => s.worst_fold), line('AMI', s => s.ami)],
      animation: false,
    }
  }, [validation, layers, own, axis])

  const profile = useMemo<echarts.EChartsOption | null>(
    () => (validation && measure ? kProfileOption({ validation, measure, own, best, suggestions, levels }) : null),
    [validation, measure, own, best, suggestions, levels])

  // The fair comparison (label only): the same folds and the same k for every grouping; the
  // relevant neurons use the labels, so they stand beside the ceiling, not the unsupervised ones
  const versus = useMemo<echarts.EChartsOption | null>(() => {
    const comparison = validation?.comparison
    if (!validation || !comparison) return null
    const at = (li: number) => String(own[li])
    const series = (name: string, read: (li: number) => number | undefined, type: 'solid' | 'dashed' | 'dotted' = 'solid') =>
      ({ name, type: 'line' as const, connectNulls: true, lineStyle: { type },
         data: layers.map((_, li) => read(li) ?? null) })
    const raw = (method: 'raw_ward' | 'raw_spectral' | 'neurons') => (li: number) =>
      comparison[String(layers[li])]?.[method]?.[at(li)]?.kappa
    return {
      title: { text: `${reduction} against raw space: held-out κ on label at this version's k`, left: 'center', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' }, legend: { bottom: 0, textStyle: { fontSize: 10 } },
      grid: { left: 40, right: 16, top: 28, bottom: 40 },
      xAxis: { type: 'category', data: layers.map(l => `L${l}`), axisLabel: { fontSize: 9 } },
      yAxis: { type: 'value', min: -0.2, max: 1, axisLabel: { fontSize: 9 } },
      series: [
        series(`${reduction} lens`, li => validation.layers[String(layers[li])]?.[at(li)]?.heldout.label?.kappa),
        series('raw: PCA-50, Ward', raw('raw_ward')),
        series('raw: PCA-50, spectral', raw('raw_spectral')),
        series('relevant neurons (uses labels)', raw('neurons'), 'dashed'),
        series('ceiling: logistic regression', li => comparison[String(layers[li])]?.ceiling?.kappa, 'dotted'),
      ],
      animation: false,
    }
  }, [validation, layers, own, reduction])

  const lineBox = useEChart(byLayer)
  const gridBox = useEChart(profile)
  const versusBox = useEChart(versus)
  if (error) return <p className="text-xs text-red-600">{error}</p>
  if (!validation) return <p className="text-xs text-gray-500">Loading the validation…</p>
  const select = 'px-1 py-0.5 text-xs border border-gray-300 rounded bg-white'
  // Each chart exports its picture and its rows, with the lens, the validation and the view in its recipe
  const exporter = (box: { current: HTMLDivElement | null }, option: echarts.EChartsOption | null, figure: string, file: string) => (
    <div className="flex justify-end">
      <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!option}
        onExport={format => exportElementChart(format, box.current, `${session}_${lens.name}_${file}`, {
          figure, lens: { session, name: lens.name, version: lens.current }, axis, measure: measure?.label,
          validation: { folds: validation.folds, created_at: validation.provenance.created_at } }, option)} />
    </div>
  )
  return (
    <div className="space-y-2 pt-2 border-t border-gray-100">
      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-600">
        <label className="flex items-center gap-1">Axis
          <select value={axis} onChange={e => setAxis(e.target.value)} className={select}>
            {Object.keys(validation.axes).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">Measure
          <select value={measure?.id} onChange={e => setMeasureId(e.target.value)} className={select}>
            {measures.map(m => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>
        </label>
        <span className="text-gray-400">
          {foldsLabel(validation.folds)}
          {validation.folds.balance && (
            <> (class shares within {Math.round(validation.folds.balance.worst_held_out_gap * 100)} points of the
              overall ones held out, {Math.round(validation.folds.balance.worst_training_gap * 100)} in training)</>
          )};
          each held-out item votes by its {validation.vote_neighbours} nearest training items
          {validation.seeds === null && '; nothing in this lens depends on a seed, so it has no agreement across seeds'}; {validation.provenance.seconds} s
        </span>
      </div>
      {lens.tuning && (
        <p className="text-[11px] text-amber-700">
          This lens was tuned, so its own validation reuses items that chose its settings and is partly
          selection-biased. Its tuning's scores on the test portion, which the search never saw, are the honest ones.
        </p>
      )}
      <div className="grid grid-cols-2 gap-3">
        <div>{exporter(lineBox, byLayer, `held out on ${axis}, at this version's k`, 'heldout')}
          <div ref={lineBox} style={{ height: 260 }} /></div>
        <div>{exporter(gridBox, profile, `k profile: ${measure?.label ?? ''}`, 'k_profile')}
          <div ref={gridBox} style={{ height: K_PROFILE_HEIGHT }} /></div>
      </div>
      {validation.comparison
        ? <div>{exporter(versusBox, versus, `${reduction} against raw space`, 'versus_raw')}
            <div ref={versusBox} style={{ height: 260 }} />
            {rawPcaNote && validation.raw_pca === 'approximate' && (
              <p className="text-[11px] text-gray-500">
                The raw-space lines of this validation rest on an approximate PCA, which moves a little with the seed.
                Validate again for lines on the exact one.
              </p>
            )}</div>
        : <p className="text-[11px] text-gray-400">Validate again to compare with raw space (this validation predates it).</p>}
    </div>
  )
}
