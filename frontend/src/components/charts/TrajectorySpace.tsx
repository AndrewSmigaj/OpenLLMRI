// The 3-D view for the rooms (DESIGN.md E5): each item's trajectory through the layers in view, in
// the lens's own space. Every layer's cloud sits on the lens's three main directions, lined up with
// the layer before (the backend's frame), drawn side by side with one scale on all three axes so
// every cloud keeps its true shape. Each node is marked at the centre of its members, with its
// summary on hover and a click selecting it (ROOM-30). The camera stands where the scene fills the
// panel (ROOM-29) and is put there again, at the angles it was left at, when the scene's proportions
// change: its spacing, its scale, the layers in view, the panel's size. The view's settings belong
// to its panel. One chart instance; one line series for every trajectory; lit items drawn over faded
// ones; items read through the lens with their own marker. Colours, the sample, the marks and the
// lit items come from the page, so the view says nothing of any one study.
// (Layers keeps its own SteppedTrajectoryPlot until it retires.)
import { useCallback, useEffect, useMemo, useRef } from 'react'
import * as echarts from 'echarts'
import 'echarts-gl'
import type { LensTrajectory, TrajectoryItem } from '../../types/lens'
import { layout3d, sample3d, type Point3 } from '../../utils/trajectory3d'
import { SELECTED } from './sankeyOption'
import { frameScene, heldByHand, nodeCentres, scenePoint, turnedSince, type CameraAngles, type Framing, type NodeMark, type SpaceSettings } from '../../utils/trajectoryScene'

// What an export needs: the drawn chart, one row per item and layer, and the camera
export interface TrajectoryExport {
  chart: echarts.ECharts
  rows: Record<string, unknown>[]
  camera: Record<string, unknown> | null
  sample: number
}

interface TrajectorySpaceProps {
  data: LensTrajectory
  layers: number[] // the layers in view, as the Sankeys show them
  settings: SpaceSettings
  fit: number // a count: each change puts the camera back where it starts
  colourOf: (item: TrajectoryItem, layer: number) => string // a point's colour at a layer
  groupOf: (item: TrajectoryItem) => string // its colour value, so the sample keeps each value's share
  nodeOf: (probeId: string, layer: number) => number | undefined
  markOf: (layer: number, node: number) => NodeMark | undefined // a node's mark; none for a node the page doesn't know
  shapeOf?: (item: TrajectoryItem) => string | undefined // a value on the shape axis, drawn as a symbol
  shapeValues?: string[]
  sampleSize: number
  lit: Set<string> // drawn over everything else, which fades
  showRead: boolean // draw the reading's items
  onPick: (probeId: string) => void
  onPickNode: (nodeId: string) => void
  selected?: ReadonlySet<string> // the nodes the selection is (a node, or a route's two ends): their marks are ringed
  onExportable?: (handle: TrajectoryExport | null) => void
}

// A scatter point's value: x, y, z, then what the tooltip and a click read back: an item's id or a
// node's, the layer, and which of the two it is
type PointValue = [number, number, number, string, number, 'lens' | 'read' | 'node']

const READ_MARK = 'diamond'
const HALO = '#111827'
const SHAPE_SYMBOLS = ['circle', 'triangle', 'diamond', 'rect', 'pin', 'arrow']
const CAMERA: CameraAngles = { alpha: 20, beta: 0 } // it starts nearly in front of the layers, which run left to right
const NODE_MARK = 13 // pixels: a node's mark, larger than any item
const NAMED_LAYERS = 12 // with more layers in view the nodes' marks go unnamed (the hover names them), as in the flow charts
const FEW_LIT = 8 // up to this many lit paths are drawn heavy over a halo; a larger group is drawn fine, so its lines still show
const LABEL_ROOM = 20 // pixels a layer's name needs above the scene
const FILL = 0.92 // how far toward the panel's edge the scene reaches
const TURN_REST = 250 // milliseconds without a camera change before a turn counts as over

const escape = echarts.format.encodeHTML
type ViewControl = { alpha?: number; beta?: number; distance?: number; center?: number[] }
// The camera as the chart holds it (the user's own moves included); nothing before the first draw
const viewControlOf = (chart: echarts.ECharts) =>
  (chart.getOption() as { grid3D?: { viewControl?: ViewControl }[] } | undefined)?.grid3D?.[0]?.viewControl

interface Drawn { item: TrajectoryItem; points: Point3[]; read: boolean }

export default function TrajectorySpace({ data, layers, settings, fit, colourOf, groupOf, nodeOf, markOf, shapeOf, shapeValues,
                                          sampleSize, lit, showRead, onPick, onPickNode, selected, onExportable }: TrajectorySpaceProps) {
  const boxRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)
  const scene = useRef<Point3[] | null>(null) // everything last drawn, in the scene's own space
  const framed = useRef('') // the proportions the camera was last fitted to; empty before the first draw
  const placed = useRef<Framing | null>(null) // where the camera was last put: its distance and what it looks at
  const placedAt = useRef<CameraAngles | null>(null) // the angles it was last put at
  const touched = useRef(false) // whether the user pressed or scrolled on the chart since the camera was last put
  const onPickRef = useRef(onPick)
  onPickRef.current = onPick
  const onPickNodeRef = useRef(onPickNode)
  onPickNodeRef.current = onPickNode
  const onExportableRef = useRef(onExportable)
  onExportableRef.current = onExportable
  const { spacing, scale, pointSize, lines, marks } = settings

  // The camera's place for the scene and the panel as they are now: at `angles`, or at the angles
  // it was turned to, looking at the scene's middle from as close as shows all of it. Whoever asks
  // for it sets it, so it is remembered as where the camera was put
  const cameraFor = useCallback((angles?: CameraAngles) => {
    const [chart, element, points] = [chartRef.current, boxRef.current, scene.current]
    if (!chart || !element || !points) return null
    const left = angles ? undefined : viewControlOf(chart)
    const at = angles ?? { alpha: Number(left?.alpha ?? CAMERA.alpha), beta: Number(left?.beta ?? CAMERA.beta) }
    const panel = { width: element.clientWidth, height: element.clientHeight }
    const framing = frameScene(points, panel, at, Math.min(FILL, 1 - 2 * LABEL_ROOM / Math.max(1, panel.height)))
    placed.current = framing
    placedAt.current = at
    touched.current = false
    return { ...at, distance: framing.distance, center: framing.centre, minDistance: 5, maxDistance: framing.distance * 8 }
  }, [])
  const frame = useCallback((angles?: CameraAngles) => {
    const camera = cameraFor(angles)
    if (camera) chartRef.current?.setOption({ grid3D: { viewControl: camera } })
  }, [cameraFor])
  // After the scene's proportions or the panel's size change, or a turn by hand, the camera follows,
  // unless it was zoomed or moved by hand: then it is the user's until Fit. A camera nobody touched
  // since it was put is still gliding to its place, and follows
  const follow = useCallback(() => {
    const chart = chartRef.current
    if (chart && !(touched.current && heldByHand(viewControlOf(chart), placed.current))) frame()
  }, [frame])

  // One chart for the life of the view; it follows its panel's size
  useEffect(() => {
    if (!boxRef.current) return
    const chart = echarts.init(boxRef.current)
    chartRef.current = chart
    chart.on('click', params => {
      const value = params.value as PointValue | undefined
      if (params.seriesType !== 'scatter3D' || !value?.[3]) return
      if (value[5] === 'node') onPickNodeRef.current(value[3])
      else onPickRef.current(value[3])
    })
    const observer = new ResizeObserver(() => requestAnimationFrame(() => {
      chart.resize()
      if (framed.current) follow()
    }))
    observer.observe(boxRef.current)
    // A turn by hand shows the scene from a new side, where it sits elsewhere on the panel and may run
    // off it. Once the turn has come to rest, with the button up, the camera follows it there
    const box = boxRef.current
    let [resting, pressed] = [0, false]
    const settle = () => {
      window.clearTimeout(resting)
      resting = window.setTimeout(() => {
        if (!pressed && framed.current && turnedSince(viewControlOf(chart), placedAt.current)) follow()
      }, TURN_REST)
    }
    const touch = () => { touched.current = true }
    const press = () => { pressed = true; touch() }
    const release = () => { pressed = false; settle() }
    chart.on('grid3dcamerachanged', settle)
    box.addEventListener('pointerdown', press, true)
    box.addEventListener('wheel', touch, { capture: true, passive: true })
    window.addEventListener('pointerup', release)
    return () => {
      window.clearTimeout(resting)
      box.removeEventListener('pointerdown', press, true)
      box.removeEventListener('wheel', touch, true)
      window.removeEventListener('pointerup', release)
      observer.disconnect()
      onExportableRef.current?.(null)
      chart.dispose()
      chartRef.current = null
      scene.current = null
      framed.current = ''
      placed.current = null
      placedAt.current = null
    }
  }, [follow])

  // The layers in view as places in the lens's own list, the items drawn with their frame points
  // there, and every node's centre (over all of the lens's items, drawn or not)
  const at = useMemo(() => layers.map(layer => data.layers.indexOf(layer)).filter(li => li >= 0), [data, layers])
  const drawn = useMemo(() => {
    const pick = (items: TrajectoryItem[], points: Point3[][], read: boolean): Drawn[] =>
      sample3d(items.map(item => item.probe_id), i => groupOf(items[i]), sampleSize, lit)
        .map(i => ({ item: items[i], points: at.map(li => points[i][li]), read }))
    const own = pick(data.items, data.points, false)
    const read = showRead && data.read ? pick(data.read.items, data.read.points, true) : []
    return { own, read, layers: at.map(li => data.layers[li]) }
  }, [data, at, groupOf, sampleSize, lit, showRead])
  const centres = useMemo(() => (marks ? nodeCentres(data.points.map(points => at.map(li => points[li])),
    data.items.map(item => at.map(li => nodeOf(item.probe_id, data.layers[li])))) : []), [marks, data, at, nodeOf])

  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !drawn.own.length || drawn.layers.length < 1) return
    const layout = layout3d(drawn.own.map(d => d.points), spacing, scale)
    const everything = [...drawn.own, ...drawn.read]
    const placed = everything.map(d => d.points.map((p, li) => layout.place(p, li)))
    const nodes = centres.flatMap((layer, li) => layer.flatMap(centre => {
      const mark = markOf(drawn.layers[li], centre.node)
      return mark ? [{ mark, node: centre.node, layer: drawn.layers[li], at: layout.place(centre.centre, li) }] : []
    }))
    const all = [...placed.flat(), ...nodes.map(n => n.at)]
    const range = (i: number): [number, number] => [Math.min(...all.map(p => p[i])), Math.max(...all.map(p => p[i]))]
    const [x, y, z] = [range(0), range(1), range(2)]
    const unit = 100 / Math.max(y[1] - y[0], z[1] - z[0], 1e-9) // one scale on all three axes
    const box = { boxWidth: Math.max(1, unit * (x[1] - x[0])), boxDepth: unit * (y[1] - y[0]), boxHeight: unit * (z[1] - z[0]) }
    const ranges = { x, y, z }
    // A layer's name stands over the middle of its depth, so it stays by its layer when the view is turned
    const nameAt = (li: number): Point3 => [layout.origins[li], (y[0] + y[1]) / 2, z[1]]
    scene.current = [...all, ...drawn.layers.map((_, li) => nameAt(li))] // the layers' names too
      .map(point => scenePoint(point, ranges, box))
    const litCount = everything.filter(d => lit.has(d.item.probe_id)).length
    const anyLit = litCount > 0
    const few = litCount <= FEW_LIT

    // A point's symbol: its shape-axis value's, else a read item's own marker; with a shape axis,
    // read items keep their value's symbol and are outlined instead
    const shaped = !!shapeOf && !!shapeValues?.length
    const symbolOf = (d: Drawn) => {
      const i = shaped ? shapeValues!.indexOf(shapeOf!(d.item) ?? '') : -1
      return i >= 0 ? SHAPE_SYMBOLS[i % SHAPE_SYMBOLS.length] : d.read && !shaped ? READ_MARK : 'circle'
    }
    const pointsOf = (ds: Drawn[], offset: number, lighted: boolean) => ds.flatMap((d, k) => {
      if (anyLit ? lit.has(d.item.probe_id) !== lighted : lighted) return []
      return placed[offset + k].map((p, li) => ({
        value: [...p, d.item.probe_id, drawn.layers[li], d.read ? 'read' : 'lens'] as PointValue,
        symbol: symbolOf(d),
        itemStyle: { color: colourOf(d.item, drawn.layers[li]), opacity: anyLit && !lighted ? 0.08 : 0.9,
                     ...(d.read && shaped ? { borderWidth: 1, borderColor: HALO } : {}) },
      }))
    })
    // Every trajectory in one polyline: between two trajectories, a fully transparent bridge
    const lineOf = (lighted: boolean, halo = false) => everything.flatMap((d, k) => {
      if (anyLit ? lit.has(d.item.probe_id) !== lighted : lighted) return []
      const opacity = lighted ? (few ? 0.95 : 0.55) : anyLit ? 0.025 : 0.35 // faded lines pile up in bundles, so they fade far
      const steps = placed[k].map((p, li) => ({ value: p, lineStyle: { color: halo ? HALO : colourOf(d.item, drawn.layers[li]), opacity } }))
      return [{ value: steps[0].value, lineStyle: { color: steps[0].lineStyle.color, opacity: 0 } }, ...steps,
              { value: steps[steps.length - 1].value, lineStyle: { color: steps[0].lineStyle.color, opacity: 0 } }]
    })
    const scatter = (name: string, values: ReturnType<typeof pointsOf>, symbol: string, size: number) =>
      ({ type: 'scatter3D', name, data: values, symbol, symbolSize: size, emphasis: { itemStyle: { opacity: 1 } } })
    const line = (name: string, values: ReturnType<typeof lineOf>, width: number) =>
      ({ type: 'line3D', name, data: values, lineStyle: { width }, silent: true, animation: false })
    const layerLabels = drawn.layers.map((layer, li) => ({
      value: nameAt(li), label: { show: true, formatter: `L${layer}`, position: 'top', distance: 2, fontSize: 12, fontWeight: 600, color: HALO,
                                  backgroundColor: 'rgba(255,255,255,0.82)', padding: [1, 3], borderRadius: 2 },
    }))
    // A node's mark: its Sankey colour in a dark ring, named over a light plate so it reads on any cloud
    const markFor = (n: (typeof nodes)[number]) => ({
      value: [...n.at, n.mark.id, n.layer, 'node'] as PointValue,
      itemStyle: { color: n.mark.colour, opacity: 1 },
      label: { show: drawn.layers.length <= NAMED_LAYERS, formatter: `C${n.node}`, position: 'top', distance: 3, fontSize: 10, fontWeight: 600, color: HALO,
               backgroundColor: 'rgba(255,255,255,0.82)', padding: [1, 3], borderRadius: 2 },
    })
    const ringed = (n: (typeof nodes)[number]) => !!selected?.has(n.mark.id)
    const summaries = new Map(nodes.map(n => [n.mark.id, n.mark.summary]))
    // A few lit paths keep their colours over a dark halo, so each stands out of bundles of the same
    // colour; a lit group is drawn fine and without the halo, which would join its lines into a slab
    const series: Record<string, unknown>[] = [
      ...(lines ? [line('trajectories', lineOf(false), 1), ...(few ? [line('lit halo', lineOf(true, true), 6)] : []),
                   line('lit', lineOf(true), few ? 3 : 1.2)] : []),
      scatter('items', pointsOf(drawn.own, 0, false), 'circle', pointSize),
      scatter('read', pointsOf(drawn.read, drawn.own.length, false), READ_MARK, pointSize + 1),
      scatter('lit items', pointsOf(drawn.own, 0, true), 'circle', pointSize + (few ? 3 : 1)),
      scatter('lit read', pointsOf(drawn.read, drawn.own.length, true), READ_MARK, pointSize + (few ? 4 : 2)),
      { type: 'scatter3D', name: 'layers', data: layerLabels, symbolSize: 0, silent: true },
      { type: 'scatter3D', name: 'nodes', data: nodes.filter(n => !ringed(n)).map(markFor), symbol: 'circle', symbolSize: NODE_MARK,
        itemStyle: { borderColor: HALO, borderWidth: 1.5 }, emphasis: { itemStyle: { borderColor: HALO, borderWidth: 3 } } },
      // the selection's own marks: larger, ringed in the colour the flow charts mark a selection with
      { type: 'scatter3D', name: 'selected nodes', data: nodes.filter(ringed).map(markFor), symbol: 'circle', symbolSize: NODE_MARK + 6,
        itemStyle: { borderColor: SELECTED, borderWidth: 3.5 }, emphasis: { itemStyle: { borderColor: SELECTED, borderWidth: 4.5 } } },
    ]
    // No axes are seen: the camera stands close to what is drawn, and the box's edges would cross the
    // panel. Their lines stay, clear, because echarts-gl places its labels by them
    const hidden = { axisLabel: { show: false }, axisTick: { show: false }, splitLine: { show: false },
                     axisLine: { lineStyle: { opacity: 0 } }, axisPointer: { show: false }, name: '' }
    // The camera is placed on the first draw; after it, only when the scene's proportions change
    const shape = `${spacing}|${scale}|${drawn.layers.join(',')}`
    const first = !framed.current
    const reframe = !first && framed.current !== shape
    framed.current = shape
    chart.setOption({
      tooltip: {
        confine: true, padding: [5, 8], textStyle: { fontSize: 12 }, // the room's text size: a node's box has several lines
        formatter: (params: echarts.DefaultLabelFormatterCallbackParams) => {
          const [, , , id, layer, kind] = params.value as PointValue
          if (!id) return ''
          if (kind === 'node') {
            const [name, ...rest] = summaries.get(id) ?? [id]
            return `<div style="max-width:340px;white-space:normal;line-height:1.4"><strong>${escape(name)}</strong>
              ${rest.map(text => `<br/>${escape(text)}`).join('')}<br/><em>Click to select the node</em></div>`
          }
          const item = everything.find(d => d.item.probe_id === id)?.item
          const node = nodeOf(id, layer)
          return `<strong>${escape(item?.label ?? '')}</strong> · ${escape(id)}<br/>L${layer}${node !== undefined ? ` · node C${node}` : ''}
            ${kind === 'read' ? '<br/>read through the lens' : ''}<br/><em>Click to light its path</em>`
        },
      },
      xAxis3D: { type: 'value', min: x[0], max: x[1], ...hidden },
      yAxis3D: { type: 'value', min: y[0], max: y[1], ...hidden },
      zAxis3D: { type: 'value', min: z[0], max: z[1], ...hidden },
      grid3D: {
        ...box, axisPointer: { show: false },
        ...(first ? { viewControl: cameraFor(CAMERA) } : {}),
        light: { main: { intensity: 1.0 }, ambient: { intensity: 0.5 } },
      },
      series,
    }, { replaceMerge: ['series'] })
    if (reframe) follow()

    onExportableRef.current?.({
      chart, sample: sampleSize,
      // read when an export is made, so the recipe states the camera as it was turned and zoomed by then
      get camera() {
        const now = viewControlOf(chart)
        return now ? { alpha: now.alpha, beta: now.beta, distance: now.distance } : null
      },
      rows: everything.flatMap(d => d.points.map((p, li) => ({
        probe_id: d.item.probe_id, label: d.item.label, step: d.item.step, ...d.item.categories,
        layer: drawn.layers[li], node: nodeOf(d.item.probe_id, drawn.layers[li]), colour: colourOf(d.item, drawn.layers[li]),
        frame_1: p[0], frame_2: p[1], frame_3: p[2], lit: lit.has(d.item.probe_id), read: d.read,
      }))),
    })
  }, [drawn, centres, spacing, scale, pointSize, lines, colourOf, nodeOf, markOf, shapeOf, shapeValues, lit, selected, sampleSize, cameraFor, follow])

  // Fit puts the camera back where it starts, fitted to the scene and the panel as they are now
  useEffect(() => {
    if (fit) frame(CAMERA)
  }, [fit, frame])

  return (
    <div className="relative h-full min-h-0">
      <div ref={boxRef} className="h-full" />
      {showRead && data.read && (
        <span className="pointer-events-none absolute bottom-1 left-2 text-[11px] text-ink-faint">◆ read through the lens</span>
      )}
    </div>
  )
}
