// One ECharts chart in a box: created once for the box, given each new option whole, kept the size of
// its box (a window resized, a panel folded or dragged beside it), disposed with the box. A panel that
// shows its box only while it has something to draw takes the box away and later puts a new one in
// its place: the chart is then made again in the new box. A click on a point of the chart reaches
// `onClick`, for charts that are also controls.
import { useEffect, useRef } from 'react'
import * as echarts from 'echarts'

export interface ChartEvents {
  onClick?: (params: echarts.ECElementEvent) => void
}

export function useEChart(option: echarts.EChartsOption | null, events: ChartEvents = {}) {
  const box = useRef<HTMLDivElement>(null)
  const chart = useRef<echarts.ECharts | null>(null)
  const sized = useRef<ResizeObserver | null>(null)
  const onClick = useRef(events.onClick) // the newest handler, without making the chart again
  onClick.current = events.onClick
  const drawnIn = useRef<HTMLDivElement | null>(null) // the box the chart was made in
  const letGo = () => { sized.current?.disconnect(); sized.current = null; chart.current?.dispose(); chart.current = null }
  useEffect(() => {
    if (!box.current || !option) return
    if (chart.current && drawnIn.current !== box.current) letGo() // its box went; this is a new one
    if (!chart.current) {
      chart.current = echarts.init(box.current)
      drawnIn.current = box.current
      chart.current.on('click', params => onClick.current?.(params as echarts.ECElementEvent))
      sized.current = new ResizeObserver(() => chart.current?.resize())
      sized.current.observe(box.current)
    }
    chart.current.setOption(option, true)
  }, [option])
  useEffect(() => letGo, [])
  return box
}
