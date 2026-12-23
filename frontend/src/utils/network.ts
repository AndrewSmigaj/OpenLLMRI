// The network of latent space read beside the expert network (DESIGN.md C7, E8): which expert
// pipeline a cluster pipeline's members keep most, which cluster pipelines keep an expert pipeline
// most, a pipeline's chain as node ids, and clusters against experts for a set of items at one
// layer. Pure functions: the panels only draw the result.
import type { ClusterPipeline, LensNetwork } from '../types/network'

// How far over all items' share a group must keep something for the two to be marked as lining up:
// 15 points. Gaps of a few points are common and say nothing.
export const CROSS_GAP = 0.15

// A cluster pipeline's id (CP1), as against an expert pipeline's (P1)
export const isClusterPipe = (id: string) => /^CP\d+$/.test(id)

// A cluster pipeline's chain as the cluster chart names its nodes
export const chainNodes = (pipeline: { layers: number[]; nodes: number[] }) =>
  pipeline.layers.map((layer, i) => `L${layer}C${pipeline.nodes[i]}`)

// One pipeline read against another: the share of a cluster pipeline's members that keep an expert
// pipeline, beside the share of all items that keep it
export interface Kept { cluster: string; expert: string; share: number; all: number }

const gap = (kept: Kept) => kept.share - kept.all

// A cluster pipeline against every expert pipeline, the widest gap first
export function keptBy(pipeline: ClusterPipeline, network: LensNetwork): Kept[] {
  const all = new Map(network.expert_pipelines.map(expert => [expert.id, expert.share]))
  return pipeline.experts.map(expert => ({ cluster: pipeline.id, expert: expert.id, share: expert.share, all: all.get(expert.id) ?? 0 }))
    .sort((a, b) => gap(b) - gap(a))
}

// The expert pipeline a cluster pipeline's members keep most: the widest gap over all items' share,
// when it is wide enough to mark
export function keptMost(pipeline: ClusterPipeline, network: LensNetwork): Kept | null {
  const [first] = keptBy(pipeline, network)
  return first && gap(first) >= CROSS_GAP ? first : null
}

// The cluster pipelines whose members keep an expert pipeline far more often than all items do, the
// widest gap first
export function keepersOf(expert: string, network: LensNetwork): Kept[] {
  return network.pipelines.flatMap(pipeline => keptBy(pipeline, network).filter(kept => kept.expert === expert))
    .filter(kept => gap(kept) >= CROSS_GAP).sort((a, b) => gap(b) - gap(a))
}

type Assignments = Record<string, Record<string, number>>

// The views of a lens's items that a table can cross at a layer, two at a time: the lens's cluster
// nodes, the experts at the chart's rank, and, with the attention row open, the nodes of the lens on
// attention's write (APP-37). `letter` is the view's in a node id (L5C2, L5E7, L5A2)
export type CrossSide = 'clusters' | 'experts' | 'attention'
export interface CrossPair { rows: CrossSide; columns: CrossSide }
export const CROSS_SIDES: Record<CrossSide, { letter: 'C' | 'E' | 'A'; one: string; a: string; many: string }> = {
  clusters: { letter: 'C', one: 'cluster', a: 'a cluster', many: 'clusters' },
  experts: { letter: 'E', one: 'expert', a: 'an expert', many: 'experts' },
  attention: { letter: 'A', one: 'attention node', a: 'an attention node', many: "attention's nodes" },
}
// The pairs offered, the one the room has without the row first
export const CROSS_PAIRS: CrossPair[] = [
  { rows: 'clusters', columns: 'experts' }, { rows: 'attention', columns: 'experts' }, { rows: 'clusters', columns: 'attention' },
]
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
// "Clusters against experts", "Attention's nodes against experts", "Clusters against attention's nodes"
export const crossName = (pair: CrossPair) => `${capital(CROSS_SIDES[pair.rows].many)} against ${CROSS_SIDES[pair.columns].many}`
export const crossShort = (pair: CrossPair) => `${CROSS_SIDES[pair.rows].letter} × ${CROSS_SIDES[pair.columns].letter}`
export const samePair = (a: CrossPair, b: CrossPair) => a.rows === b.rows && a.columns === b.columns

export interface CrossRow {
  node: number | null // a node of the rows' view; null for the row of every item
  items: number
  shares: number[] // per column: the share of the row's items in that column's node
  other: number // the share in a node that has no column
}

// One view against another at one layer (clusters against experts, unless another pair is chosen): a
// row per node of the first that the counted items sit in, a column per node of the second they take,
// each cell the share of the row; and the same shares for every item of the lens
export interface CrossTable {
  layer: number
  columns: number[] // the columns' nodes, the most taken first
  every: CrossRow
  rows: CrossRow[] // the most items first
  counted: number // the items counted: those with a node in both views at the layer
}

export const CROSS_COLUMNS = 8 // nodes given a column of their own

// `rowsOf` and `columnsOf` give each item's node per layer in the two views crossed
export function crossTable(items: string[], layer: number, rowsOf: Assignments | undefined, columnsOf: Assignments | undefined,
                           everyItem: string[], columns = CROSS_COLUMNS): CrossTable {
  const at = String(layer)
  const placed = (ids: string[]) => ids.flatMap(id => {
    const node = rowsOf?.[id]?.[at]
    const column = columnsOf?.[id]?.[at]
    return node === undefined || column === undefined ? [] : [{ node, column }]
  })
  const counted = placed(items)
  const taken = new Map<number, number>()
  for (const { column } of counted) taken.set(column, (taken.get(column) ?? 0) + 1)
  const shown = [...taken.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, columns).map(([column]) => column)
  const rowOf = (node: number | null, group: { column: number }[]): CrossRow => {
    const shares = shown.map(column => group.filter(item => item.column === column).length / Math.max(1, group.length))
    const other = group.length ? Math.max(0, 1 - shares.reduce((sum, share) => sum + share, 0)) : 0
    return { node, items: group.length, shares, other }
  }
  const byNode = new Map<number, { column: number }[]>()
  for (const item of counted) byNode.set(item.node, [...(byNode.get(item.node) ?? []), item])
  return {
    layer, columns: shown, counted: counted.length, every: rowOf(null, placed(everyItem)),
    rows: [...byNode.entries()].sort((a, b) => b[1].length - a[1].length || a[0] - b[0]).map(([node, group]) => rowOf(node, group)),
  }
}

// A pipeline offered as a chip on its chart's line. With a pipeline of the other network chosen,
// the chips that line up with it are marked, and their hover gives the two shares
export interface PipelineChip { id: string; title: string; marked: boolean }

const pct = (share: number) => `${Math.round(100 * share)}%`
const span = (pipeline: { layers: number[]; members: number }) =>
  `L${pipeline.layers[0]}–L${pipeline.layers[pipeline.layers.length - 1]}, ${pipeline.members} members`
const told = (kept: Kept) => `${pct(kept.share)} of ${kept.cluster}'s members keep ${kept.expert}, ${pct(kept.all)} of all items`

// The strongest `count` pipelines of each network as chips; `selected` is the page's selection
export function pipelineChips(experts: { id: string; layers: number[]; members: number }[], network: LensNetwork | null,
                              selected: string, count: number): { cluster: PipelineChip[]; expert: PipelineChip[] } {
  const chosen = selected.startsWith('pipe:') ? selected.slice('pipe:'.length) : ''
  const chosenCluster = network?.pipelines.find(pipeline => pipeline.id === chosen)
  const most = chosenCluster && network ? keptMost(chosenCluster, network) : null
  const keepers = network && chosen && !chosenCluster ? keepersOf(chosen, network) : []
  return {
    cluster: (network?.pipelines ?? []).slice(0, count).map(pipeline => {
      const lined = keepers.find(kept => kept.cluster === pipeline.id)
      const own = network ? keptMost(pipeline, network) : null
      return { id: pipeline.id, marked: !!lined, title: `${pipeline.id}: ${span(pipeline)}${lined ? `; ${told(lined)}` : own ? `; ${told(own)}` : ''}` }
    }),
    expert: experts.slice(0, count).map(pipeline => {
      const lined = most?.expert === pipeline.id ? most : null
      return { id: pipeline.id, marked: !!lined, title: `${pipeline.id}: ${span(pipeline)}${lined ? `; ${told(lined)}` : ''}` }
    }),
  }
}
