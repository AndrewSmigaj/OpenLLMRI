// The observatory's 3-D view (DESIGN.md E5): the lens's own space with the shown reading's items in
// it, how many trajectories are drawn, each point's colour, group and shape, how the scene is drawn
// (its settings outlive a fold or a fill of the room), and each node's mark with its summary.
import { useCallback, useMemo, useState } from 'react'
import { NEUTRAL, pointColor } from '../color/scheme'
import { nodeFill } from '../components/charts/sankeyOption'
import type { LensTrajectory, TrajectoryItem } from '../types/lens'
import { nodeSummary } from '../utils/nodeSummary'
import type { NodeMark, SpaceSettings } from '../utils/trajectoryScene'
import { useLensTrajectory } from './useLensTrajectory'
import type { ReadingData } from './useReadingData'
import type { ReadingLight } from './useReadingLight'
import type { ViewState } from './useViewState'

export const DEFAULT_SAMPLE = 600 // trajectories drawn in 3-D until the slider asks for more
export type SpaceColour = 'axis' | 'node'
// The scene starts spread out: clouds half as large again, and the layers half as far again apart,
// so the bundles between nodes can be told apart
export const DEFAULT_SPACE: SpaceSettings = { spacing: 1.5, scale: 1.5, pointSize: 3, lines: true, marks: true }

// An item's value on an axis: its label, its step, or one of its categories
const valueOf = (item: TrajectoryItem, axis: string) => axis === 'label' ? item.label ?? undefined
  : axis === 'step' ? (item.step === null ? undefined : String(item.step)) : item.categories?.[axis]

// What the 3-D positions are, for the panel's line and an export's recipe
export function frameNoteOf(data: LensTrajectory | null, layersInView: number[]): string {
  if (data?.fit === 'separate') {
    return "the schema's own 3-D fit, separate from the space it clusters in; each layer lined up with the one before"
  }
  const shares = data ? layersInView.map(l => data.layers.indexOf(l)).filter(i => i >= 0).map(i => data.share[i]) : []
  const range = shares.length ? `${Math.round(100 * Math.min(...shares))}–${Math.round(100 * Math.max(...shares))}% of the variance` : ''
  return `the lens's own space on its three main directions (${range}); each layer lined up with the one before`
}

export function useReadingSpace(view: ViewState, data: ReadingData, light: ReadingLight) {
  const { routes, axes, reading, stepReading } = data
  const { maps } = light
  const [maxTrajectories, setMaxTrajectories] = useState<number | null>(null) // null draws the default sample
  const [colour, setColour] = useState<SpaceColour>('node')
  const [settings, setSettings] = useState(DEFAULT_SPACE)
  const change = useCallback((patch: Partial<SpaceSettings>) => setSettings(now => ({ ...now, ...patch })), [])
  const [fit, setFit] = useState(0) // each change puts the camera back where it starts
  const refit = useCallback(() => setFit(count => count + 1), [])
  const trajectory = useLensTrajectory(view.session, view.lens, view.legacy, reading ? stepReading.listed?.key : undefined)

  const nodeOf = useCallback((probeId: string, layer: number) => maps.assignments[probeId]?.[String(layer)], [maps])
  // A point's colour: its node's, as the Sankey draws the node, or its own value on the colour axis
  const nodeColours = useMemo(() => Object.fromEntries((routes?.nodes ?? []).map(n =>
    [n.id, nodeFill(n, { input: axes.input, output: axes.output, stripes: false })])), [routes, axes.input, axes.output])
  const colourOf = useCallback((item: TrajectoryItem, layer: number) => {
    if (colour === 'node') {
      const node = maps.assignments[item.probe_id]?.[String(layer)]
      return node === undefined ? NEUTRAL : nodeColours[`L${layer}C${node}`] ?? NEUTRAL
    }
    const spec = axes.input
    const values = Object.fromEntries([spec.axis, spec.lightness?.axis, spec.fade?.axis]
      .filter((a): a is string => !!a).map(a => [a, valueOf(item, a)]))
    return values[spec.axis] === undefined ? NEUTRAL : pointColor(values, spec)
  }, [colour, maps, nodeColours, axes.input])
  const groupOf = useCallback((item: TrajectoryItem) => valueOf(item, axes.input.axis) ?? '', [axes.input.axis])
  // A node's mark: its colour in the Sankey and its summary, from what the page already holds
  const records = useMemo(() => new Map((routes?.nodes ?? []).map(n => [n.id, n])), [routes])
  const total = routes?.statistics.total_probes ?? 0
  const details = data.nodeDetails.details
  const descriptions = data.context.descriptions // a legacy schema's
  const headlines = data.cards.titles // a lens's written reports'
  const markOf = useCallback((layer: number, node: number): NodeMark | undefined => {
    const id = `L${layer}C${node}`
    const record = records.get(id)
    if (!record) return undefined
    const worked = details?.kind === 'umap' ? details.layers[String(layer)]?.nodes[String(node)] : undefined
    return {
      id, colour: nodeColours[id] ?? NEUTRAL,
      summary: nodeSummary({
        id, count: record.token_count, total, axis: axes.input.axis,
        counts: { ...(record.label_distribution ? { label: record.label_distribution } : {}), ...record.category_distributions },
        tokens: worked?.logit_lens.distinctive.map(([token]) => token),
        description: headlines?.get(id) || descriptions[`cluster-${node}-L${layer}`],
      }),
    }
  }, [records, total, details, descriptions, headlines, nodeColours, axes.input.axis])
  const shapeAxisId = axes.shapeAxis?.id
  const shapeOf = useMemo(() => (shapeAxisId ? (item: TrajectoryItem) => valueOf(item, shapeAxisId) : undefined), [shapeAxisId])

  const sampleSize = trajectory.data?.items.length ?? data.context.summary?.sample_size ?? routes?.statistics.total_probes ?? 0
  return {
    trajectory, colour, setColour, settings, change, fit, refit, nodeOf, colourOf, groupOf, markOf, shapeOf, sampleSize,
    shown: Math.min(maxTrajectories ?? DEFAULT_SAMPLE, sampleSize), setShown: setMaxTrajectories,
    frameNote: frameNoteOf(trajectory.data, data.layersInView),
  }
}

export type ReadingSpace = ReturnType<typeof useReadingSpace>
