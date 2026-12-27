// The layers at a glance (ROOM-34, ROOM-38): the chosen lens as one small flat plot per layer, from
// what the observatory's 3-D view fetches (the lens's points in its own frame, and its flows for
// each item's node). A point takes its node's colour or its own on the colour axis, as in the 3-D
// view; the axis is the address's, so the observatory opens coloured the same way, and the legend is
// the observatory's, with a press on a value to show it alone. A visitor looks: the axis and the value
// shown alone are the address's, which they do not change, as in the observatory. On a validated lens
// each plot has its layer's held-out score under it, on the colour axis when the validation scored it.
// A click on a point opens the lens in the observatory at the point's node (not for a visitor, as the
// bench's own button). Drawn from utils/layerGlance.ts.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import * as echarts from 'echarts'
import { apiClient } from '../../api/client'
import { nodeFill } from '../charts/sankeyOption'
import ExportMenu from '../common/ExportMenu'
import { Segmented } from '../controls'
import ColourLegend from '../layers/ColourLegend'
import { DEFAULT_OUTPUT_COLOUR, useAxisControls } from '../../hooks/useAxisControls'
import { useEChart } from '../../hooks/useEChart'
import { useElementSize } from '../../hooks/useElementSize'
import { useLensFlows } from '../../hooks/useLensFlows'
import { useLensTrajectory } from '../../hooks/useLensTrajectory'
import type { UpdateView, ViewState } from '../../hooks/useViewState'
import type { DynamicAxis } from '../../types/api'
import type { LensSummary, Validation } from '../../types/lens'
import { chartPng, dataJson, download, rowsCsv, type ExportFormat } from '../../utils/exportFigure'
import { CELL_FOOT, flattenLayers, glanceColours, glanceExport, glanceGrid, glanceHover, glanceNote, glanceOption, glancePick,
  glanceScoreNote, glanceScores, nodeAt, type GlanceColour, type GlancePick } from '../../utils/layerGlance'
import { BOX, FIELD, NOTE, PROBLEM } from './formStyles'

interface GlancePanelProps {
  session: string
  lens: LensSummary
  view: ViewState // the address: its colour axis colours the plots
  update: UpdateView
  disabled: boolean // visitors look
  onObserve: (at: GlancePick) => void // open the lens in the observatory at a clicked point's node
}

const NO_AXES: DynamicAxis[] = []
const keepOutput = () => {} // the plots have no output column to colour
const escape = echarts.format.encodeHTML

export default function GlancePanel({ session, lens, view, update, disabled, onObserve }: GlancePanelProps) {
  const flows = useLensFlows(session, lens.name, false, 'cluster')
  const trajectory = useLensTrajectory(session, lens.name, false, undefined)
  const routes = flows.routes
  const axes = useAxisControls(routes?.available_axes ?? NO_AXES, NO_AXES, view, update, DEFAULT_OUTPUT_COLOUR, keepOutput)
  const [colour, setColour] = useState<GlanceColour>('node')
  const holder = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(holder)
  // A validated lens's scores per layer and k; the plots are drawn without them until they arrive, or if they fail
  const [validation, setValidation] = useState<Validation | null>(null)
  const validated = !!lens.validation
  useEffect(() => {
    setValidation(null)
    if (!validated) return
    let current = true
    apiClient.getLensValidation(session, lens.name)
      .then(found => { if (current) setValidation(found) })
      .catch(() => undefined)
    return () => { current = false }
  }, [session, lens.name, validated, lens.validation?.created_at])

  const data = trajectory.data
  const assignments = routes?.probe_assignments
  const flat = useMemo(() => (data ? flattenLayers(data.points, data.layers, data.share) : null), [data])
  // the room for the scores is kept from the first draw, so the plots do not jump when they arrive
  const grid = useMemo(() => glanceGrid(width, flat?.length ?? 0, validated ? CELL_FOOT : 0), [width, flat, validated])
  const ks = useMemo(() => (data?.layers ?? []).map((_, li) => lens.k_per_layer?.[li]), [data, lens.k_per_layer])
  const scores = useMemo(() => (validation && data ? glanceScores(validation, data.layers, ks, axes.input.axis) : null),
    [validation, data, ks, axes.input.axis])
  const nodeColours = useMemo(() => Object.fromEntries((routes?.nodes ?? []).map(node =>
    [node.id, nodeFill(node, { input: axes.input, output: null, stripes: false })])), [routes, axes.input])
  const colours = useMemo(() => (data ? glanceColours(data.items, data.layers, colour, axes.input, nodeColours, assignments) : []),
    [data, colour, axes.input, nodeColours, assignments])
  const describe = useCallback((li: number, item: number) => {
    if (!data) return ''
    const layer = data.layers[li]
    return glanceHover(data.items[item], layer, nodeAt(assignments, data.items[item], layer), escape)
  }, [data, assignments])
  const ready = !!flat && !!routes && grid.cell > 0
  const option = useMemo(() => (ready ? glanceOption({ flat, grid, colours, ks, scores: scores?.kappa, clickable: !disabled, describe }) : null),
    [ready, flat, grid, colours, ks, scores, disabled, describe])
  const box = useEChart(option, { onClick: params => {
    const point = params.componentType === 'series' ? params.value as [number, number, number] | undefined : undefined
    if (disabled || !data || !point || params.seriesIndex === undefined) return
    const li = params.seriesIndex
    onObserve(glancePick(data.layers, li, nodeAt(assignments, data.items[point[2]], data.layers[li])))
  } })

  // Drawn on a canvas with thousands of points, so it exports PNG, CSV and JSON (no SVG), as the 3-D views do
  const exportGlance = (format: ExportFormat) => {
    if (!flat || !data) return
    const made = { app: 'OpenLLMRI', figure: 'the layers at a glance', link: window.location.href, exported_at: new Date().toISOString(),
      capture: session, lens: lens.name, version: lens.current ?? null, colour_by: colour, colour_axis: axes.input.axis,
      positions: glanceNote(flat), ...(scores ? { heldout: glanceScoreNote(scores, axes.input.axis, !!lens.tuning) } : {}) }
    const name = `${session}_${lens.name}_layers_${colour === 'node' ? 'node' : axes.input.axis}`
    const chart = box.current ? echarts.getInstanceByDom(box.current) : undefined
    const saved = glanceExport(flat, data.items, assignments, ks, scores)
    if (format === 'png' && chart) download(`${name}.png`, chartPng(chart, made))
    if (format === 'csv') download(`${name}.csv`, rowsCsv(saved.rows, made))
    if (format === 'json') download(`${name}.json`, dataJson(saved, made))
  }

  const problem = trajectory.error ?? flows.error
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <Segmented<GlanceColour> label="Colour by" value={colour} onChange={setColour}
          choices={[{ value: 'node', label: 'node', title: "Each point in its node's colour: the mix of the node's members on the colour axis, as the charts draw the node" },
            { value: 'item', label: 'item', title: `Each point in its own colour on the colour axis (${axes.input.axis})` }]} />
        <label className={FIELD}>
          Axis
          <select value={axes.colorAxis?.id ?? ''} className={BOX} disabled={disabled || !axes.allAxes.length}
            title="The colour axis: the observatory opens coloured by it too" onChange={e => axes.setColorAxisId(e.target.value)}>
            {axes.allAxes.map(axis => <option key={axis.id} value={axis.id}>{axis.label}</option>)}
          </select>
        </label>
        {routes && <ColourLegend input={axes.input} output={null} stripes={false} answers={[]} onOnly={disabled ? undefined : axes.setOnly} />}
        <div className="ml-auto"><ExportMenu formats={['png', 'csv', 'json']} onExport={exportGlance} disabled={!ready} /></div>
      </div>
      {problem && <p className={PROBLEM}>{problem}</p>}
      {!problem && !ready && <p className={NOTE}>Reading the lens's layers…</p>}
      <div ref={holder}>
        <div ref={box} role="img" style={{ height: grid.height }}
          aria-label={`The layers at a glance: one flat plot per layer of ${lens.name}, coloured by ${colour === 'node' ? 'node' : axes.input.axis}`} />
      </div>
      {flat && (
        <p className="text-[10px] text-ink-muted">
          {glanceNote(flat)}
          {scores && <> {glanceScoreNote(scores, axes.input.axis, !!lens.tuning)}</>}
          {!disabled && <> A click on a point opens the lens in the observatory at that point's node.</>}
        </p>
      )}
    </div>
  )
}
