// The k profile's chart (DESIGN.md C3): a layers × k grid of one measure of a validation, with a
// version's k, the held-out best and the build's in-sample suggestions marked. Moved out of the
// validation component so that the panel where k is set can draw it too; pure, so its marks are
// unit-tested. Its legend holds five marks and wraps to two lines, so the chart keeps room for them
// under its layer labels (K_PROFILE_HEIGHT is the height that leaves the grid its size).
import type * as echarts from 'echarts'
import type { KProfileEntry, KSuggestion, Validation } from '../types/lens'

export interface Measure { id: string; label: string; read: (entry: KProfileEntry) => number | null | undefined }

// The measures a validation holds for an axis: held out, then in-sample. Agreement across seeds is
// left out for a lens with no seed in it: no other seed was fitted, and a full score there would
// read as steadiness when it is only the absence of chance.
export function measuresFor(validation: Validation, axis: string): Measure[] {
  const agreement = Object.keys(Object.values(Object.values(validation.layers)[0] ?? {})[0]?.agreement ?? {})
  const seeds: Measure[] = validation.seeds === null ? []
    : [{ id: 'seed_ari', label: `agreement across ${validation.seeds} seeds (ARI)`, read: e => e.seed_ari }]
  return [
    { id: 'kappa', label: `held-out κ (${axis})`, read: e => e.heldout[axis]?.kappa },
    { id: 'ami', label: `held-out AMI (${axis})`, read: e => e.heldout[axis]?.ami },
    { id: 'silhouette', label: 'silhouette (in-sample)', read: e => e.silhouette },
    ...seeds,
    ...agreement.map(name => ({ id: `agree:${name}`, label: `agreement with ${name} (AMI, in-sample)`, read: (e: KProfileEntry) => e.agreement[name] })),
  ]
}

const ascending = (keys: string[]) => keys.map(Number).sort((a, b) => a - b)

// The layers a validation scored, and the k it scored at each (the first layer's, as every layer has the same)
export const profileLayers = (validation: Validation): number[] => ascending(Object.keys(validation.layers))
export const profileKs = (validation: Validation): number[] =>
  ascending(Object.keys(validation.layers[String(profileLayers(validation)[0])] ?? {}))

// The marks, in the legend's order; each is a series of this name
export const MARKS = {
  own: "this version's k",
  best: 'held-out best by AMI (selection-biased)',
  elbow: 'elbow (in-sample)',
  silhouette: 'silhouette (in-sample)',
  levels: 'hierarchy levels (in-sample)',
} as const

// The chart's height that leaves the grid as tall as it was before the legend had its own room
export const K_PROFILE_HEIGHT = 284
const LEGEND_ROOM = 64 // the layer labels, then two lines of legend

export interface KProfileInput {
  validation: Validation
  measure: Measure
  own: number[] // the k marked at each layer, by layer index: a version's, or a draft's
  best: Record<string, number> // the held-out best k by layer
  suggestions: Record<string, KSuggestion> // the build's in-sample suggestions by layer
  ownName?: string // what the marked k is called, when it is not a version's
  levels?: boolean // false for a lens whose grouping has no tree: the levels mark is left out
}

export function kProfileOption({ validation, measure, own, best, suggestions, ownName = MARKS.own,
                                 levels = true }: KProfileInput): echarts.EChartsOption {
  const layers = profileLayers(validation)
  const ks = profileKs(validation)
  const values = layers.flatMap((layer, li) => ks.map((k, ki) => {
    const v = measure.read(validation.layers[String(layer)][String(k)])
    return [li, ki, v === null || v === undefined ? '-' : Number(v.toFixed(3))]
  }))
  // One mark per layer at the k a rule picks, left out where the rule has none or its k was not scored
  const marks = (pick: (layer: number, li: number) => number | undefined) =>
    layers.flatMap((layer, li) => { const k = pick(layer, li); return k === undefined || !ks.includes(k) ? [] : [[li, ks.indexOf(k)]] })
  return {
    title: { text: `k profile: ${measure.label}`, left: 'center', textStyle: { fontSize: 12 } },
    tooltip: { formatter: p => { const v = (p as { value: (number | string)[] }).value; return `L${layers[v[0] as number]}, k ${ks[v[1] as number]}: ${v[2] ?? ''}` } },
    legend: { bottom: 0, itemWidth: 16, itemHeight: 10, itemGap: 8, textStyle: { fontSize: 10 },
      data: [ownName, MARKS.best, MARKS.elbow, MARKS.silhouette, ...(levels ? [MARKS.levels] : [])] },
    grid: { left: 40, right: 70, top: 28, bottom: LEGEND_ROOM },
    xAxis: { type: 'category', data: layers.map(l => `L${l}`), axisLabel: { fontSize: 9 } },
    yAxis: { type: 'category', data: ks.map(k => `k ${k}`), axisLabel: { fontSize: 9 } },
    visualMap: { seriesIndex: 0, min: 0, max: 1, calculable: true, right: 0, top: 'middle', itemHeight: 110,
      inRange: { color: ['#f7fbff', '#6baed6', '#08306b'] }, textStyle: { fontSize: 9 } },
    series: [
      { type: 'heatmap', data: values, progressive: 0 },
      { name: ownName, type: 'scatter', data: marks((_, li) => own[li]), symbol: 'rect', symbolSize: 12,
        itemStyle: { color: 'transparent', borderColor: '#111', borderWidth: 1.5 }, z: 3 },
      { name: MARKS.best, type: 'scatter', data: marks(layer => best[String(layer)]),
        symbol: 'diamond', symbolSize: 7, itemStyle: { color: '#f59e0b', borderColor: '#111', borderWidth: 0.5 }, z: 4 },
      { name: MARKS.elbow, type: 'scatter', data: marks(layer => suggestions[String(layer)]?.elbow), symbol: 'circle',
        symbolSize: 6, symbolOffset: [-11, 0], itemStyle: { color: '#ffffff', borderColor: '#111', borderWidth: 1 }, z: 5 },
      { name: MARKS.silhouette, type: 'scatter', data: marks(layer => suggestions[String(layer)]?.silhouette),
        symbol: 'triangle', symbolSize: 7, symbolOffset: [11, 0], itemStyle: { color: '#22c55e', borderColor: '#111', borderWidth: 0.5 }, z: 5 },
      ...(levels ? [{ name: MARKS.levels, type: 'scatter' as const, symbol: 'rect', symbolSize: [10, 2], symbolOffset: [0, 7],
        itemStyle: { color: '#7c3aed' }, z: 5,
        data: layers.flatMap((layer, li) => (suggestions[String(layer)]?.levels ?? []).filter(k => ks.includes(k)).map(k => [li, ks.indexOf(k)])) }] : []),
    ],
    animation: false,
  }
}

// The layer and k under a point of the chart (a cell or a mark), from the value a click carries
export function cellAt(validation: Validation, value: unknown): { layerIndex: number; layer: number; k: number } | null {
  if (!Array.isArray(value)) return null
  const layers = profileLayers(validation)
  const ks = profileKs(validation)
  const [li, ki] = value as number[]
  return Number.isInteger(li) && Number.isInteger(ki) && li >= 0 && li < layers.length && ki >= 0 && ki < ks.length
    ? { layerIndex: li, layer: layers[li], k: ks[ki] } : null
}
