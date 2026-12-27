// The one-layer preview in the workshop (ROOM-38; DESIGN.md E3), beside the build form: pick a
// layer, set its settings and k, and see in seconds the layer's items in 3-D, coloured by node or by
// any designed axis, with how well the nodes match each axis, before every layer is built. Held out
// on request. "Use for L…" copies the settings and k into the form's table for that layer. Its rules
// are utils/layerPreview.ts; the newest settings win over a preview still running.
import { useMemo, useState } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { apiClient } from '../../api/client'
import { useEChart } from '../../hooks/useEChart'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LayerPreview, Metric, UmapSettings } from '../../types/lens'
import { chartPng, dataJson, download, rowsCsv, type ExportFormat } from '../../utils/exportFigure'
import {
  BY_NODE, previewExport, previewHeadline, previewNote, previewOption, previewScores, type PreviewBase,
} from '../../utils/layerPreview'
import { LIMITS, STOPS } from '../../utils/lensForm'
import ExportMenu from '../common/ExportMenu'
import { Button, NumberSlider, Segmented } from '../controls'
import JobProgress from '../lenses/JobProgress'
import { BOX, FIELD, NOTE, PROBLEM, SLIDERS } from './formStyles'

type Values = UmapSettings & { k: number }

interface PreviewPanelProps {
  layers: number[]
  metrics: Metric[]
  initial: (layerIndex: number) => Values // the form's current settings and k for a layer
  base: PreviewBase
  disabled: boolean
  onUse: (layerIndex: number, values: Values, heldOut: boolean) => void
}

const PREVIEW_K = { min: 2, max: LIMITS.k.max, stops: STOPS.k.filter(k => k >= 2) } // a preview groups into two nodes or more
const CHART_HEIGHT = 320
const th = 'pr-3 text-left font-normal'

export default function PreviewPanel({ layers, metrics, initial, base, disabled, onUse }: PreviewPanelProps) {
  const [li, setLi] = useState(() => Math.floor(layers.length / 2))
  const [values, setValues] = useState<Values>(() => initial(Math.floor(layers.length / 2)))
  const [colourBy, setColourBy] = useState(BY_NODE)
  const [result, setResult] = useState<LayerPreview | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const runner = useJobRunner(job => {
    apiClient.getPreview(job.id).then(setResult).catch(err => setProblem(err instanceof Error ? err.message : String(err)))
  })
  const busy = runner.running || runner.starting
  const set = (change: Partial<Values>) => setValues(v => ({ ...v, ...change }))
  // The layer nearest a number (a capture may hold only some layers); its settings start from the form's
  const chooseLayer = (layer: number) => {
    const next = layers.reduce((best, l, i) => (Math.abs(l - layer) < Math.abs(layers[best] - layer) ? i : best), 0)
    setLi(next)
    setValues(initial(next))
  }
  const run = async (heldOut: boolean) => {
    setProblem(null)
    if (runner.running) await runner.cancel()
    const { k, ...settings } = values
    runner.start(() => apiClient.previewLayer({ ...base, layer: layers[li], settings, k, held_out: heldOut, created_by: 'app' }))
  }

  const option = useMemo(() => (result ? previewOption(result, colourBy) : null), [result, colourBy])
  const box = useEChart(option)
  // The 3-D view draws with WebGL, so it exports PNG, CSV and JSON (no SVG), as the trajectory view does
  const exportPreview = (format: ExportFormat) => {
    if (!result) return
    const { name, made, rows } = previewExport(result, base, colourBy, window.location.href, new Date())
    const chart = box.current ? echarts.getInstanceByDom(box.current) : undefined
    if (format === 'png' && chart) download(`${name}.png`, chartPng(chart, made))
    if (format === 'csv') download(`${name}.csv`, rowsCsv(rows, made))
    if (format === 'json') download(`${name}.json`, dataJson({ rows, in_sample: result.in_sample, heldout: result.heldout }, made))
  }
  const scores = result && previewScores(result, colourBy)

  return (
    <section aria-label="Preview one layer" className="min-w-0 space-y-2 rounded-control border border-line bg-surface p-2">
      <div className="flex flex-wrap items-start gap-x-8 gap-y-1.5">
        <div className={SLIDERS}>
          <NumberSlider layout="row" label="Layer" value={layers[li]} min={layers[0]} max={layers[layers.length - 1]} stops={layers}
            disabled={disabled} onValueChange={chooseLayer} title="The layer to fit; its settings start from the form's for that layer" />
          <NumberSlider layout="row" label="Neighbours" value={values.n_neighbors} {...LIMITS.n_neighbors} stops={STOPS.n_neighbors}
            disabled={disabled} onValueChange={n_neighbors => set({ n_neighbors })} />
          <NumberSlider layout="row" label="Dimensions" value={values.dimensions} {...LIMITS.dimensions} stops={STOPS.dimensions}
            disabled={disabled} onValueChange={dimensions => set({ dimensions })} />
        </div>
        <div className={SLIDERS}>
          <NumberSlider layout="row" label="Min. distance" value={values.min_dist} {...LIMITS.min_dist} precision={2}
            disabled={disabled} onValueChange={min_dist => set({ min_dist })} />
          <NumberSlider layout="row" label="k" value={values.k} {...PREVIEW_K} disabled={disabled} onValueChange={k => set({ k })} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <Segmented label="Metric" value={values.metric} choices={metrics.map(m => ({ value: m, label: m }))} disabled={disabled}
          onChange={metric => set({ metric })} />
        <Button look="main" onClick={() => run(false)} disabled={disabled || runner.starting}
          title="Fit this one layer with these settings: seconds, not the minutes of a build">Preview</Button>
        <Button onClick={() => run(true)} disabled={disabled || runner.starting}
          title="Also score each k held out, on family folds of the items a tune would select from">Hold out</Button>
      </div>
      {runner.error && <p className={PROBLEM}>{runner.error}</p>}
      {problem && <p className={PROBLEM}>{problem}</p>}
      {runner.job && busy && <JobProgress job={runner.job} title="Preview" onCancel={runner.running ? runner.cancel : undefined} />}
      {!result && !busy && (
        <p className={NOTE}>One layer, fitted in seconds: its items in 3-D, and how well its nodes match each designed axis.</p>
      )}
      {result && scores && (
        <div className="space-y-1.5">
          <p className={NOTE}>{previewHeadline(result)}</p>
          <div className="flex flex-wrap items-center gap-3">
            <label className={FIELD}>
              Colour by
              <select value={colourBy} className={BOX} onChange={e => setColourBy(e.target.value)}>
                <option value={BY_NODE}>node</option>
                {scores.axes.map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
            <Button onClick={() => onUse(layers.indexOf(result.layer), { ...result.settings, k: result.k }, !!result.heldout)}
              disabled={disabled} title="Copy these settings and k into the form's table for this layer, marked as from a preview">
              Use for L{result.layer}
            </Button>
            <div className="ml-auto"><ExportMenu formats={['png', 'csv', 'json']} onExport={exportPreview} /></div>
          </div>
          <div ref={box} style={{ height: CHART_HEIGHT }} className="rounded-control border border-line bg-panel" />
          <table className="text-[11px] text-ink">
            <thead>
              <tr className="text-ink-faint">
                <th className={th}>at k {result.k}</th>
                {scores.axes.map(a => <th key={a} className={th}>{a}</th>)}
                <th className="text-left font-normal">silhouette</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="pr-3 text-ink-muted">AMI, in-sample</td>
                {scores.inSample.map((score, i) => <td key={scores.axes[i]} className="pr-3 tabular-nums">{score}</td>)}
                <td className="tabular-nums">{scores.silhouette}</td>
              </tr>
              {scores.heldOut && (
                <tr>
                  <td className="pr-3 text-ink-muted">AMI / κ, held out</td>
                  {scores.heldOut.map((score, i) => <td key={scores.axes[i]} className="pr-3 tabular-nums">{score}</td>)}
                  <td />
                </tr>
              )}
            </tbody>
          </table>
          <p className="text-[11px] tabular-nums text-ink-muted">
            {scores.scored} AMI by k{result.heldout ? ' (held out)' : ' (in-sample)'}:{' '}
            {scores.byK.map(({ k, value, chosen }) => (
              <span key={k} className={chosen ? 'font-semibold text-ink' : ''}>{k}: {value}{' '}</span>
            ))}
          </p>
          <p className="text-[10px] text-ink-muted">{previewNote(result)}</p>
        </div>
      )}
    </section>
  )
}
