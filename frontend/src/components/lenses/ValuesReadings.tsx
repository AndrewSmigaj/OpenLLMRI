// A capture read through a lens of designed values (LENS-62, LENS-63): where each class of the
// capture sits on one value's direction, layer by layer (its median and its middle half), one
// direction at a time. The capture is the lens's own by default, whole: the items the lens was
// fitted on are read by the fits that did not see them, and every other item by the fit on all of
// them. Any other capture can be read at the lens's site.
import { useEffect, useMemo, useState } from 'react'
import type * as echarts from 'echarts'
import { apiClient } from '../../api/client'
import { useEChart } from '../../hooks/useEChart'
import type { SessionListItem } from '../../types/api'
import type { DesignedValuesReadings, LensSummary } from '../../types/lens'
import { exportElementChart } from '../../utils/exportFigure'
import { classColours, heldOutItems, valueBands } from '../../utils/valuesResults'
import ExportMenu from '../common/ExportMenu'

const SELECT = 'ml-1 max-w-[22rem] rounded-control border border-line bg-panel px-1 py-0.5 text-[11px] text-ink'

export default function ValuesReadings({ session, lens }: { session: string; lens: LensSummary }) {
  const [target, setTarget] = useState(session)
  const [captures, setCaptures] = useState<SessionListItem[]>([])
  const [found, setFound] = useState<DesignedValuesReadings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [direction, setDirection] = useState(0) // the value whose direction is shown, by its place in the lens's values

  useEffect(() => {
    apiClient.listSessions().then(setCaptures).catch(() => setCaptures([]))
  }, [])

  useEffect(() => {
    let current = true
    setFound(null)
    setError(null)
    apiClient.getDesignedValuesReadings(session, lens.name, target)
      .then(read => { if (current) setFound(read) })
      .catch(err => { if (current) setError(err instanceof Error ? err.message : String(err)) })
    return () => { current = false }
  }, [session, lens.name, target])

  const at = found && direction < found.values.length ? direction : 0
  const bands = useMemo(() => (found ? valueBands(found, at) : []), [found, at])

  const option = useMemo<echarts.EChartsOption | null>(() => {
    if (!found) return null
    const names = bands.map(b => b.name)
    const colours = classColours(found.values, names)
    const colour = (name: string) => colours[name]
    const series: echarts.SeriesOption[] = bands.flatMap(b => [
      // the middle half as a band: an invisible lower edge, then the width stacked on it. The edge
      // is often negative, so the stack must add across signs ('all')
      { name: `${b.name} lower`, type: 'line' as const, data: b.q1, stack: b.name, stackStrategy: 'all' as const,
        symbol: 'none', lineStyle: { opacity: 0 }, silent: true, tooltip: { show: false } },
      { name: `${b.name} middle half`, type: 'line' as const, data: b.q3.map((v, i) => v - b.q1[i]), stack: b.name,
        stackStrategy: 'all' as const, symbol: 'none', lineStyle: { opacity: 0 },
        areaStyle: { color: colour(b.name), opacity: 0.15 }, silent: true, tooltip: { show: false } },
      { name: b.name, type: 'line' as const, data: b.median, symbol: 'circle', symbolSize: 4,
        lineStyle: { color: colour(b.name), width: b.name === found.values[at] ? 3 : 1.5 }, itemStyle: { color: colour(b.name) } },
    ])
    return {
      title: { text: `Positions on the direction of ${found.values[at]}: median and middle half of each class`, left: 'center',
        textStyle: { fontSize: 12 } },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const index = (params as { dataIndex: number }[])[0]?.dataIndex ?? 0
          return [`L${found.layers[index]}`, ...bands.map(b =>
            `${b.name} (${b.n}): ${b.median[index].toFixed(2)} [${b.q1[index].toFixed(2)}, ${b.q3[index].toFixed(2)}]`)].join('<br/>')
        },
      },
      legend: { bottom: 0, data: names, textStyle: { fontSize: 10 } },
      grid: { left: 44, right: 24, top: 28, bottom: 40 },
      xAxis: { type: 'category', data: found.layers.map(l => `L${l}`), axisLabel: { fontSize: 9 } },
      yAxis: { type: 'value', name: 'position', nameTextStyle: { fontSize: 9 }, axisLabel: { fontSize: 9 } },
      series,
      animation: false,
    }
  }, [found, bands, at])
  const box = useEChart(option)

  const others = captures.filter(c => c.session_id !== session)
  const own = found ? heldOutItems(found) : 0
  return (
    <div className="space-y-1 border-t border-line-soft pt-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink">Readings</span>
        <label className="text-[11px] text-ink-muted">capture
          <select value={target} onChange={e => setTarget(e.target.value)} className={SELECT}>
            <option value={session}>its own ({session})</option>
            {others.map(c => <option key={c.session_id} value={c.session_id}>{c.session_name} ({c.session_id})</option>)}
          </select>
        </label>
        {found && (
          <label className="text-[11px] text-ink-muted">direction of
            <select value={at} onChange={e => setDirection(Number(e.target.value))} className={SELECT}>
              {found.values.map((value, v) => <option key={value} value={v}>{value}</option>)}
            </select>
          </label>
        )}
        <div className="ml-auto">
          <ExportMenu formats={['png', 'svg', 'csv', 'json']} disabled={!option || !found}
            onExport={format => found && exportElementChart(format, box.current,
              `${session}_${lens.name}_readings_${found.target}_${found.values[at]}`, {
                figure: "a lens of designed values' readings: median and middle half per class on one value's direction",
                lens: { session, name: lens.name, fitted_on: found.fitted_on }, direction: found.values[at],
                target: found.target, position: found.position, held_out_items: own,
                classes: bands.map(b => ({ name: b.name, n: b.n })) }, option)} />
        </div>
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
      {!error && !found && <p className="text-xs text-ink-muted">Reading the capture…</p>}
      {found && (
        <p className="text-[11px] text-ink-muted">
          {found.items.length} items of {found.target} at token position {found.position}, by their {found.fitted_on.axis}
          {own > 0 ? `; the ${own} the lens was fitted on are read by the fits that did not see them` : ''}
        </p>
      )}
      <div ref={box} style={{ height: 260 }} />
    </div>
  )
}
