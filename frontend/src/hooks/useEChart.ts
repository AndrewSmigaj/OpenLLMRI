// One ECharts chart in a box: created once, given each new option whole, kept the size of its box
// (a window resized, a panel folded or dragged beside it), disposed with the box. A click on a point
// of the chart reaches `onClick`, for charts that are also controls.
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
  useEffect(() => {
    if (!box.current || !option) return
    if (!chart.current) {
      chart.current = echarts.init(box.current)
      chart.current.on('click', params => onClick.current?.(params as echarts.ECElementEvent))
      sized.current = new ResizeObserver(() => chart.current?.resize())
      sized.current.observe(box.current)
    }
    chart.current.setOption(option, true)
  }, [option])
  useEffect(() => () => { sized.current?.disconnect(); chart.current?.dispose(); chart.current = null }, [])
  return box
}
