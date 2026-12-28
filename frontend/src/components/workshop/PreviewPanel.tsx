// The one-layer preview in the workshop (ROOM-38; DESIGN.md E3), beside the build form: pick a
// layer, set its settings and k, and see in seconds the layer's items in 3-D, coloured by node or by
// any designed axis, with how well the nodes match each axis, before every layer is built. Held out
// on request. It tries one approach at a time (a reduction and a grouping), starting from the
// form's and following the form when that changes; its own two switches try another on the same
// layer without touching the form [LENS-60]. "Use for L…" copies the settings and k into the form's
// table for that layer, and says so when it would also switch the form's approach. Its rules are
// utils/layerPreview.ts; the newest settings win over a preview still running.
import { useMemo, useState } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import { apiClient } from '../../api/client'
import { useEChart } from '../../hooks/useEChart'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LayerPreview, LensMethods } from '../../types/lens'
import { chartPng, dataJson, download, rowsCsv, type ExportFormat } from '../../utils/exportFigure'
import {
  BY_NODE, previewBody, previewExport, previewHeadline, previewK, previewNote, previewOption, previewScores, triedOf,
  type PreviewBase,
} from '../../utils/layerPreview'
import { graphRange, hasGraph, type Tried } from '../../utils/lensForm'
import { groupingMethod, reductionMethod } from '../../utils/lensKinds'
import ExportMenu from '../common/ExportMenu'
import { Button, NumberSlider, Segmented } from '../controls'
import JobProgress from '../lenses/JobProgress'
import { SettingChoices, SliderColumns } from './SettingFields'
import { BOX, FIELD, NOTE, PROBLEM } from './formStyles'
import { settingSliders } from './settingSliders'

interface PreviewPanelProps {
  layers: number[]
  methods: LensMethods
  approach: string // the form's reduction and grouping, as one key: the preview follows the form when it changes
  initial: (layerIndex: number, reduction?: string) => Tried // the form's settings and k for a layer, on its reduction or another
  builds: (tried: Tried) => boolean // whether the form builds the approach a preview tried
  base: PreviewBase
  disabled: boolean
  onUse: (layerIndex: number, tried: Tried, heldOut: boolean) => void
}

const CHART_HEIGHT = 320
const th = 'pr-3 text-left font-normal'

export default function PreviewPanel({ layers, methods, approach, initial, builds, base, disabled, onUse }: PreviewPanelProps) {
  const [li, setLi] = useState(() => Math.floor(layers.length / 2))
  const [tried, setTried] = useState<Tried>(() => initial(Math.floor(layers.length / 2)))
  const [followed, setFollowed] = useState(approach)
  if (followed !== approach) { // the form's approach changed: the preview starts from it again
    setFollowed(approach)
    setTried(initial(li))
  }
  const [colourBy, setColourBy] = useState(BY_NODE)
  const [result, setResult] = useState<LayerPreview | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const runner = useJobRunner(job => {
    apiClient.getPreview(job.id).then(setResult).catch(err => setProblem(err instanceof Error ? err.message : String(err)))
  })
  const busy = runner.running || runner.starting
  const reduction = reductionMethod(methods, tried.reduction)
  const grouping = groupingMethod(methods, tried.grouping)
  const k = previewK(methods, tried.grouping)
  const graph = graphRange(methods)
  const set = (change: Partial<Tried>) => setTried(t => ({ ...t, ...change }))
  // The layer nearest a number (a capture may hold only some layers); its settings start from the
  // form's for that layer, on the approach being tried
  const chooseLayer = (layer: number) => {
    const next = layers.reduce((best, l, i) => (Math.abs(l - layer) < Math.abs(layers[best] - layer) ? i : best), 0)
    setLi(next)
    setTried(t => {
      const start = initial(next, t.reduction)
      const range = previewK(methods, t.grouping)
      return { ...t, settings: start.settings, k: Math.min(range.max, Math.max(range.min, start.k)) }
    })
  }
  // Another reduction on the same layer: its settings start from the form's for that reduction
  const chooseReduction = (id: string) => setTried(t => ({ ...t, reduction: id, settings: initial(li, id).settings }))
  // Another grouping on the same layer: a k above what it keeps comes down to that
  const chooseGrouping = (id: string) => setTried(t => ({ ...t, grouping: id, k: Math.min(t.k, previewK(methods, id).max) }))
  const run = async (heldOut: boolean) => {
    setProblem(null)
    if (runner.running) await runner.cancel()
    runner.start(() => apiClient.previewLayer(previewBody(base, methods, layers[li], tried, heldOut)))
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
  const found = result && triedOf(result, tried.graphNeighbors)

  return (
    <section aria-label="Preview one layer" className="min-w-0 space-y-2 rounded-control border border-line bg-surface p-2">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5">
        <Segmented label="Try" value={tried.reduction} disabled={disabled} onChange={chooseReduction}
          choices={methods.reductions.map(r => ({ value: r.id, label: r.label, title: r.reads }))} />
        <Segmented label="with" value={tried.grouping} disabled={disabled} onChange={chooseGrouping}
          choices={methods.groupings.map(g => ({ value: g.id, label: g.label, title: g.note }))} />
      </div>
      <SliderColumns sliders={[
        <NumberSlider key="layer" layout="row" label="Layer" value={layers[li]} min={layers[0]} max={layers[layers.length - 1]} stops={layers}
          disabled={disabled} onValueChange={chooseLayer} title="The layer to fit; its settings start from the form's for that layer" />,
        ...settingSliders({ method: reduction, values: tried.settings, disabled, onChange: change => set({ settings: { ...tried.settings, ...change } }) }),
        ...(hasGraph(methods, tried.grouping) ? [
          <NumberSlider key="graph" layout="row" label="Graph" value={tried.graphNeighbors} min={graph.min} max={graph.max} step={1}
            disabled={disabled} onValueChange={graphNeighbors => set({ graphNeighbors })}
            title={`The neighbours each item is joined to in ${grouping.label}'s graph of the layer's space`} />,
        ] : []),
        <NumberSlider key="k" layout="row" label="k" value={tried.k} min={k.min} max={k.max} step={1} stops={k.stops} disabled={disabled}
          onValueChange={next => set({ k: next })} />,
      ]} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <SettingChoices method={reduction} values={tried.settings} disabled={disabled}
          onChange={change => set({ settings: { ...tried.settings, ...change } })} />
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
      {result && scores && found && (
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
            <Button onClick={() => onUse(layers.indexOf(result.layer), found, !!result.heldout)} disabled={disabled}
              title={builds(found) ? "Copy these settings and k into the form's table for this layer, marked as from a preview"
                : `Switch the form to ${reductionMethod(methods, found.reduction).label} with ${groupingMethod(methods, found.grouping).label}, and copy these settings and k into its table for this layer`}>
              Use for L{result.layer}{builds(found) ? '' : `, on ${reductionMethod(methods, found.reduction).label} with ${groupingMethod(methods, found.grouping).label}`}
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
