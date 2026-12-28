// A lens of designed values' held-out results (LENS-62, LENS-63), from the validation it was built
// with: its scores on its own axis across the layers (kappa, the mean accuracy over folds and the
// worst fold, with chance marked), each value's own items answered right across the layers, and
// the table of answers at one layer (which value's items are taken for which). Every item is placed
// by the fit of the folds that did not hold it; its answer is the value it sits highest on.
import { useEffect, useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { apiClient } from '../../api/client'
import { valueColor } from '../../color/scheme'
import { useEChart } from '../../hooks/useEChart'
import type { DesignedValuesValidation, LensSummary } from '../../types/lens'
import { exportElementChart } from '../../utils/exportFigure'
import { foldsLabel } from '../../utils/foldsLabel'
import { valueMethodName } from '../../utils/lensKinds'
import { answersAt, bestLayer, valuesScores } from '../../utils/valuesResults'
import ExportMenu from '../common/ExportMenu'

const text = { fontSize: 9 }
const share = (value: number) => `${Math.round(value * 100)}%`

export default function ValuesResults({ session, lens }: { session: string; lens: LensSummary }) {
  const [validation, setValidation] = useState<DesignedValuesValidation | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [layer, setLayer] = useState<number | null>(null) // the table's layer; null: the best by kappa

  useEffect(() => {
    let current = true
    setValidation(null)
    setError(null)
    setLayer(null)
    apiClient.getDesignedValuesValidation(session, lens.name)
      .then(found => { if (current) setValidation(found) })
      .catch(err => { if (current) setError(err instanceof Error ? err.message : String(err)) })
    return () => { current = false }
  }, [session, lens.name])

  const scores = useMemo(() => (validation ? valuesScores(validation) : null), [validation])
  const shown = layer ?? (scores ? bestLayer(scores) : null)
  const table = useMemo(() => (validation && shown !== null ? answersAt(validation, shown) : null), [validation, shown])

  const heldOut = useMemo<echarts.EChartsOption | null>(() => {
    if (!scores) return null
    const line = (name: string, data: (number | null)[]) => ({ name, type: 'line' as const, data, connectNulls: false })
    return {
      title: { text: `Held out on ${scores.axis}, per layer`, left: 'center', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis' }, legend: { bottom: 0, textStyle: { fontSize: 10 } },
      grid: { left: 40, right: 56, top: 28, bottom: 40 },
      xAxis: { type: 'category', data: scores.layers.map(l => `L${l}`), axisLabel: text },
      yAxis: { type: 'value', min: 0, max: 1, axisLabel: text },
      series: [
        line('κ', scores.kappa),
        { ...line('accuracy (mean over folds)', scores.accuracy),
          markLine: { silent: true, symbol: 'none', lineStyle: { type: 'dotted', color: '#9ca3af' },
            label: { fontSize: 9, formatter: 'chance' }, data: [{ yAxis: scores.chance, name: 'chance' }] } },
        line('worst fold', scores.worstFold),
      ],
      animation: false,
    }
  }, [scores])

  const byValue = useMemo<echarts.EChartsOption | null>(() => {
    if (!scores) return null
    return {
      title: { text: `Each value's own items answered right, per layer`, left: 'center', textStyle: { fontSize: 12 } },
      tooltip: { trigger: 'axis', valueFormatter: value => (typeof value === 'number' ? share(value) : '–') },
      legend: { bottom: 0, textStyle: { fontSize: 10 } },
      grid: { left: 40, right: 56, top: 28, bottom: 40 },
      xAxis: { type: 'category', data: scores.layers.map(l => `L${l}`), axisLabel: text },
      yAxis: { type: 'value', min: 0, max: 1, axisLabel: { ...text, formatter: (value: number) => share(value) } },
      series: scores.values.map(value => {
        const color = valueColor(value, scores.values, 'red-blue')
        return { name: value, type: 'line' as const, data: scores.right[value], connectNulls: false, symbolSize: 4,
          itemStyle: { color }, lineStyle: { color, width: 2 } }
      }),
      animation: false,
    }
  }, [scores])

  const heldOutBox = useEChart(heldOut)
  const byValueBox = useEChart(byValue)

  if (error) return <p className="text-xs text-danger">{error}</p>
  if (!validation || !scores) return <p className="text-xs text-ink-muted">Loading the validation…</p>
  const { fitted_on: fitted } = validation
  const recipe = { lens: { session, name: lens.name, fitted_on: fitted },
    validation: { folds: validation.folds, created_at: validation.provenance.created_at } }
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-ink-muted">
        {valueMethodName(fitted.method)} on {fitted.axis}: {fitted.values.length} values. {foldsLabel(validation.folds)}; each item is placed
        by the fit of the folds that did not hold it, and its answer is the value it sits highest on.
      </p>
      <div className="flex justify-end">
        <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!heldOut}
          onExport={format => exportElementChart(format, heldOutBox.current, `${session}_${lens.name}_heldout`,
            { figure: 'a lens of designed values, held out on its own axis', ...recipe }, heldOut)} />
      </div>
      <div ref={heldOutBox} style={{ height: 240 }} />
      <div className="flex justify-end">
        <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!byValue}
          onExport={format => exportElementChart(format, byValueBox.current, `${session}_${lens.name}_heldout_by_value`,
            { figure: "a lens of designed values: each value's own items answered right, held out", ...recipe }, byValue)} />
      </div>
      <div ref={byValueBox} style={{ height: 240 }} />
      {table && shown !== null && (
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
            <span className="font-semibold text-ink">Answers, held out</span>
            <label className="inline-flex items-center gap-1">at layer
              <select value={shown} onChange={e => setLayer(Number(e.target.value))}
                className="rounded-control border border-line bg-panel px-1 py-0.5 text-xs text-ink">
                {scores.layers.map(l => <option key={l} value={l}>L{l}</option>)}
              </select>
            </label>
            <span>a row is a value's items; a column, the value they were taken for</span>
          </div>
          <div className="overflow-x-auto">
            <table className="border-collapse text-[11px] tabular-nums text-ink" aria-label={`Answers at layer ${shown}`}>
              <thead>
                <tr>
                  <th scope="col" className="px-2 py-1 text-left font-normal text-ink-muted">{fitted.axis}</th>
                  {table.values.map(value => <th key={value} scope="col" className="px-2 py-1 text-right font-normal text-ink-muted">{value}</th>)}
                  <th scope="col" className="px-2 py-1 text-right font-normal text-ink-muted">right</th>
                </tr>
              </thead>
              <tbody>
                {table.values.map((value, i) => (
                  <tr key={value}>
                    <th scope="row" className="whitespace-nowrap px-2 py-1 text-left font-normal">
                      <span className="mr-1 inline-block h-2 w-2 rounded-sm" style={{ backgroundColor: valueColor(value, table.values, 'red-blue') }} />
                      {value} <span className="text-ink-faint">({table.items[i]})</span>
                    </th>
                    {table.counts[i].map((count, j) => (
                      <td key={table.values[j]} title={`${count} of ${table.items[i]} ${value} items taken for ${table.values[j]}`}
                        className={`border border-line-soft px-2 py-1 text-right ${i === j ? 'font-semibold' : ''}`}
                        style={{ backgroundColor: `rgba(55, 126, 184, ${(table.shares[i][j] * 0.55).toFixed(3)})` }}>
                        {count}
                      </td>
                    ))}
                    <td className="px-2 py-1 text-right text-ink-muted">{share(table.shares[i][i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
