import { describe, expect, it } from 'vitest'
import type { ClusterPipeline, LensNetwork } from '../types/network'
import { chainNodes, CROSS_PAIRS, crossName, crossShort, crossTable, isClusterPipe, keepersOf, keptBy, keptMost, pipelineChips, samePair } from './network'

const pipeline = (id: string, experts: Record<string, number>, extra: Partial<ClusterPipeline> = {}): ClusterPipeline => ({
  id, layers: [3, 4, 5], nodes: [1, 0, 2], members: 40, makeup: {}, replicated: true, before: [], after: [], member_ids: [],
  experts: Object.entries(experts).map(([expert, share]) => ({ id: expert, members: Math.round(40 * share), share })), ...extra,
})

// P1 is a trunk (most items keep it); P2 is kept by a quarter of all items, and by nearly all of CP1
const network: LensNetwork = {
  version: 'v1', n_items: 200, layers: [0, 1, 2, 3, 4, 5], min_items: 10, base: {}, hubs: [], meetings: [],
  pipelines: [pipeline('CP1', { P1: 0.9, P2: 0.95 }), pipeline('CP2', { P1: 0.85, P2: 0.2 }), pipeline('CP3', { P1: 0.8, P2: 0.5 })],
  expert_pipelines: [{ id: 'P1', members: 170, share: 0.85 }, { id: 'P2', members: 50, share: 0.25 }],
}

describe('the network of latent space beside the expert network', () => {
  it('tells a cluster pipeline from an expert pipeline, and names its chain as the chart does', () => {
    expect(['CP1', 'CP12', 'P1', 'CH1', 'CP'].map(isClusterPipe)).toEqual([true, true, false, false, false])
    expect(chainNodes(network.pipelines[0])).toEqual(['L3C1', 'L4C0', 'L5C2'])
  })

  it("reads a cluster pipeline against every expert pipeline, the widest gap over all items' share first", () => {
    const kept = keptBy(network.pipelines[0], network)
    expect(kept.map(k => k.expert)).toEqual(['P2', 'P1'])
    expect(kept[0]).toEqual({ cluster: 'CP1', expert: 'P2', share: 0.95, all: 0.25 })
  })

  it('marks the expert pipeline kept most only when the gap is wide: a trunk every item keeps is not one', () => {
    expect(keptMost(network.pipelines[0], network)?.expert).toBe('P2')
    expect(keptMost(network.pipelines[1], network)).toBeNull() // 85% beside 85%, and less of P2 than all items
    expect(keptMost(network.pipelines[2], network)?.expert).toBe('P2') // 50% beside 25%
    expect(keptMost(pipeline('CP9', {}), network)).toBeNull()
  })

  it('finds the cluster pipelines that keep an expert pipeline, the widest gap first', () => {
    expect(keepersOf('P2', network).map(k => k.cluster)).toEqual(['CP1', 'CP3'])
    expect(keepersOf('P1', network)).toEqual([])
  })

  it('offers the strongest pipelines as chips, and marks those lining up with the one chosen in the other chart', () => {
    const experts = [{ id: 'P1', layers: [0, 1, 2, 3], members: 170 }, { id: 'P2', layers: [2, 3, 4], members: 50 }]
    const none = pipelineChips(experts, network, '', 2)
    expect(none.cluster.map(chip => chip.id)).toEqual(['CP1', 'CP2']) // two at most
    expect([...none.cluster, ...none.expert].some(chip => chip.marked)).toBe(false)
    expect(none.cluster[0].title).toBe("CP1: L3–L5, 40 members; 95% of CP1's members keep P2, 25% of all items")
    expect(none.cluster[1].title).toBe('CP2: L3–L5, 40 members')

    const cluster = pipelineChips(experts, network, 'pipe:CP1', 6)
    expect(cluster.expert.map(chip => chip.marked)).toEqual([false, true])
    expect(cluster.expert[1].title).toBe("P2: L2–L4, 50 members; 95% of CP1's members keep P2, 25% of all items")
    expect(cluster.cluster.some(chip => chip.marked)).toBe(false)

    const expert = pipelineChips(experts, network, 'pipe:P2', 6)
    expect(expert.cluster.map(chip => chip.marked)).toEqual([true, false, true])
    expect(expert.expert.some(chip => chip.marked)).toBe(false)
    expect(pipelineChips(experts, null, 'pipe:P2', 6)).toEqual({ cluster: [], expert: experts.map(e => expect.objectContaining({ id: e.id, marked: false })) })
  })
})

describe('clusters against experts at one layer', () => {
  // Ten items at layer 5: cluster 0 holds six (five to expert 7, one to expert 2), cluster 1 four (all to expert 2)
  const ids = Array.from({ length: 10 }, (_, i) => `p${i}`)
  const assignments = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 6 ? 0 : 1 }]))
  const experts = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 5 ? 7 : 2 }]))

  it("gives a row per cluster and a column per expert, each cell the share of its row, beside every item's", () => {
    const table = crossTable(ids, 5, assignments, experts, ids)
    expect(table.columns).toEqual([2, 7]) // five each: the lower expert first
    expect(table.counted).toBe(10)
    expect(table.every).toEqual({ node: null, items: 10, shares: [0.5, 0.5], other: 0 })
    expect(table.rows.map(row => [row.node, row.items])).toEqual([[0, 6], [1, 4]])
    expect(table.rows[0].shares.map(share => Math.round(100 * share))).toEqual([17, 83])
    expect(table.rows[1].shares).toEqual([1, 0])
  })

  it("counts only the chosen items in the rows, and keeps every item's shares for the columns it shows", () => {
    const table = crossTable(ids.slice(0, 5), 5, assignments, experts, ids)
    expect(table.columns).toEqual([7])
    expect(table.rows).toEqual([{ node: 0, items: 5, shares: [1], other: 0 }])
    expect(table.every).toEqual({ node: null, items: 10, shares: [0.5], other: 0.5 }) // the other half takes an expert without a column
  })

  it('folds the experts beyond its columns into the rest, and leaves out items the layer has nothing for', () => {
    const table = crossTable([...ids, 'unplaced'], 5, assignments, { ...experts, p9: { 5: 30 } }, ids, 1)
    expect(table.columns).toEqual([7])
    expect(table.counted).toBe(10)
    expect(table.rows[1]).toEqual({ node: 1, items: 4, shares: [0], other: 1 })
    expect(crossTable(ids, 6, assignments, experts, ids)).toEqual({ layer: 6, columns: [], counted: 0, rows: [], every: { node: null, items: 0, shares: [], other: 0 } })
    expect(crossTable(ids, 5, undefined, undefined, ids).counted).toBe(0)
  })

  // The attention row's lens puts the same ten items in its own nodes: node 0 holds the first three, node 1 the rest
  const attention = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 3 ? 0 : 1 }]))

  it("crosses any two of the three views: attention's nodes against experts, and clusters against attention's nodes", () => {
    const byExpert = crossTable(ids, 5, attention, experts, ids)
    expect(byExpert.columns).toEqual([2, 7])
    expect(byExpert.rows).toEqual([
      { node: 1, items: 7, shares: [5 / 7, 2 / 7], other: 0 }, // two of its seven take expert 7
      { node: 0, items: 3, shares: [0, 1], other: 0 },
    ])
    const byNode = crossTable(ids, 5, assignments, attention, ids)
    expect(byNode.columns).toEqual([1, 0]) // seven items in attention's node 1, three in node 0
    expect(byNode.every).toEqual({ node: null, items: 10, shares: [0.7, 0.3], other: 0 })
    expect(byNode.rows).toEqual([
      { node: 0, items: 6, shares: [0.5, 0.5], other: 0 },
      { node: 1, items: 4, shares: [1, 0], other: 0 },
    ])
  })

  it('names the three pairs, in full and in short, the one the room has without the row first', () => {
    expect(CROSS_PAIRS.map(crossName)).toEqual(['Clusters against experts', "Attention's nodes against experts", "Clusters against attention's nodes"])
    expect(CROSS_PAIRS.map(crossShort)).toEqual(['C × E', 'A × E', 'C × A'])
    expect(samePair(CROSS_PAIRS[1], { rows: 'attention', columns: 'experts' })).toBe(true)
    expect(samePair(CROSS_PAIRS[1], CROSS_PAIRS[2])).toBe(false)
  })
})
