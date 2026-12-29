import { describe, expect, it } from 'vitest'
import type { LensFlows, LensSummary } from '../types/lens'
import { asAttentionFlows, asClusterSelection, attentionBuild, attentionBuildRefusal, attentionLensName, attentionPath, isAttentionSelection,
  pairedAttentionLenses, sameItems, toAttentionId, toClusterId } from './attentionRow'
import { flowsToRoutes } from './flowsToRoutes'
import { clusterPath, expertPath, linkKey, litFlows, litItems } from './lighting'
import { VALUES_LENS } from '../test/designedValues'
import { answering } from '../test/lenses'

const FILTERS = { labels: null, steps: null, last_occurrence_only: true, max_items: null }
const lens = (name: string, extra: Partial<LensSummary> = {}): LensSummary => answering({
  name, kind: 'umap', legacy: false, session_id: 's1', n_items: 400, current: 'v1', created_at: '2026-12-01T00:00:00+00:00',
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42 },
  site: { source: 'residual_stream', token_position: 1 }, filters: FILTERS, k_per_layer: [3, 2, 4],
  holdout: { family_field: 'scene', whole_families: false, max_folds: null, test_share: 0.2 }, ...extra,
})
const onWrite = (name: string, extra: Partial<LensSummary> = {}) =>
  lens(name, { site: { source: 'attention_write', token_position: 1 }, ...extra })

describe('which lenses pair with the lens in view', () => {
  const viewed = lens('framing')

  it('pairs a lens on attention\'s write that reads the same token with the same filters', () => {
    const pair = onWrite('framing-attention')
    expect(pairedAttentionLenses(viewed, [viewed, pair, lens('framing-k6')]).map(l => l.name)).toEqual(['framing-attention'])
    expect(sameItems(viewed, pair)).toBe(true)
  })

  it('lists several, the newest first', () => {
    const old = onWrite('framing-attention', { created_at: '2026-12-02T00:00:00+00:00' })
    const newer = onWrite('framing-attention-k6', { created_at: '2026-12-20T00:00:00+00:00' })
    expect(pairedAttentionLenses(viewed, [old, newer]).map(l => l.name)).toEqual(['framing-attention-k6', 'framing-attention'])
  })

  it('leaves out a lens that holds other items', () => {
    const others = [
      onWrite('steps', { filters: { ...FILTERS, steps: [1] } }),
      onWrite('labels', { filters: { ...FILTERS, labels: ['a'] } }),
      onWrite('every-occurrence', { filters: { ...FILTERS, last_occurrence_only: false } }),
      onWrite('capped', { filters: { ...FILTERS, max_items: 100 }, n_items: 100 }),
      onWrite('position', { site: { source: 'attention_write', token_position: 2 } }),
      onWrite('fewer', { n_items: 399 }),
      onWrite('unfinished', { current: null }),
    ]
    expect(pairedAttentionLenses(viewed, others)).toEqual([])
  })

  it('reads a filter that lists nothing as one that was not given', () => {
    const pair = onWrite('framing-attention', { filters: { labels: [], steps: undefined, last_occurrence_only: true } })
    expect(pairedAttentionLenses(viewed, [pair])).toHaveLength(1)
    // the order of a filter's values does not matter
    const a = lens('a', { filters: { ...FILTERS, labels: ['x', 'y'] } })
    expect(sameItems(a, onWrite('b', { filters: { ...FILTERS, labels: ['y', 'x'] } }))).toBe(true)
  })

  it('gives no row to a legacy schema, a mass-mean lens, or a lens that is itself on attention\'s write', () => {
    const pair = onWrite('framing-attention')
    expect(pairedAttentionLenses(undefined, [pair])).toEqual([])
    expect(pairedAttentionLenses(lens('old', { legacy: true }), [pair])).toEqual([])
    expect(pairedAttentionLenses(lens('axis', { kind: 'mass_mean' }), [pair])).toEqual([])
    // a lens is paired by what it answers: a PCA lens with nodes pairs as a UMAP one does
    expect(pairedAttentionLenses(lens('framing', { kind: 'pca' }), [{ ...pair, kind: 'pca' }]).map(l => l.name)).toEqual([pair.name])
    expect(pairedAttentionLenses(pair, [pair, onWrite('another')])).toEqual([])
  })
})

describe("the row's node ids", () => {
  it('names a node of the row with an A, and reads it back as the cluster it is in its own lens', () => {
    expect(toAttentionId('L3C2')).toBe('L3A2')
    expect(toClusterId('L3A2')).toBe('L3C2')
    expect(toAttentionId('L3E17')).toBe('L3E17') // an expert is not a node of the row
    expect(toAttentionId('Generated:yes')).toBe('Generated:yes')
    expect(toClusterId('L12C0')).toBe('L12C0')
  })

  it('knows a selection in the row: a node, a route, a route into the output column', () => {
    expect(['L3A2', 'L3A2>L4A0', 'L23A1>Generated:yes'].map(isAttentionSelection)).toEqual([true, true, true])
    expect(['L3C2', 'L3E17', 'L3C2>L4C0', 'Generated:yes', 'probe:p1', 'pipe:P3', 'pipe:CP1', ''].map(isAttentionSelection))
      .toEqual([false, false, false, false, false, false, false, false])
    expect(asClusterSelection('L3A2')).toBe('L3C2')
    expect(asClusterSelection('L3A2>L4A0')).toBe('L3C2>L4C0')
    expect(asClusterSelection('L23A1>Generated:yes')).toBe('L23C1>Generated:yes')
  })
})

// Four items over two layers, in the lens in view (clusters, experts) and in the row's lens
//        clusters  experts  row
//   a x   C0 C0     E5 E1   A0 A1   yes
//   b x   C0 C1     E5 E2   A0 A0   yes
//   c y   C1 C1     E7 E2   A1 A1   no
//   d y   C1 C1     E7 E2   A0 A1   no
const layers = [0, 1]
const clusters = { a: { '0': 0, '1': 0 }, b: { '0': 0, '1': 1 }, c: { '0': 1, '1': 1 }, d: { '0': 1, '1': 1 } }
const experts = { a: { '0': 5, '1': 1 }, b: { '0': 5, '1': 2 }, c: { '0': 7, '1': 2 }, d: { '0': 7, '1': 2 } }
const row = { a: { '0': 0, '1': 1 }, b: { '0': 0, '1': 0 }, c: { '0': 1, '1': 1 }, d: { '0': 0, '1': 1 } }
const outputOf = { a: 'yes', b: 'yes', c: 'no', d: 'no' }
const NONE = {}
const rowFlows: LensFlows = {
  kind: 'cluster', layers, axes: { label: ['x', 'y'] }, recipe: { name: 'framing-attention' }, assignments: row, output_of: outputOf,
  nodes: [{ id: 'L0C0', layer: 0, index: 0, count: 3, counts: NONE }, { id: 'L0C1', layer: 0, index: 1, count: 1, counts: NONE },
    { id: 'L1C0', layer: 1, index: 0, count: 1, counts: NONE }, { id: 'L1C1', layer: 1, index: 1, count: 3, counts: NONE }],
  links: [{ source: 'L0C0', target: 'L1C0', count: 1 }, { source: 'L0C0', target: 'L1C1', count: 2 }, { source: 'L0C1', target: 'L1C1', count: 1 }],
  output: {
    axes: {},
    nodes: [{ id: 'Generated:no', layer: 2, index: -1, count: 2, counts: NONE, value: 'no' }, { id: 'Generated:yes', layer: 2, index: -1, count: 2, counts: NONE, value: 'yes' }],
    links: [{ source: 'L1C0', target: 'Generated:yes', count: 1 }, { source: 'L1C1', target: 'Generated:yes', count: 1 }, { source: 'L1C1', target: 'Generated:no', count: 2 }],
  },
}

describe("the row's flows", () => {
  const named = asAttentionFlows(rowFlows)

  it('names every bar and band as the row does, and keeps the output column', () => {
    expect(named.nodes.map(n => n.id)).toEqual(['L0A0', 'L0A1', 'L1A0', 'L1A1'])
    expect(named.links.map(l => linkKey(l.source, l.target))).toEqual(['L0A0>L1A0', 'L0A0>L1A1', 'L0A1>L1A1'])
    expect(named.output?.nodes.map(n => n.id)).toEqual(['Generated:no', 'Generated:yes'])
    expect(named.output?.links.map(l => linkKey(l.source, l.target))).toEqual(['L1A0>Generated:yes', 'L1A1>Generated:yes', 'L1A1>Generated:no'])
    expect(named.nodes.map(n => n.count)).toEqual(rowFlows.nodes.map(n => n.count)) // nothing counted again
    expect(rowFlows.nodes[0].id).toBe('L0C0') // the lens's own flows are left as they were
  })

  it("draws as a chart of its own: the route shape holds the row's ids and each item's node", () => {
    const routes = flowsToRoutes(named, 's1')
    expect(routes.nodes.map(n => n.id)).toEqual(['L0A0', 'L0A1', 'L1A0', 'L1A1', 'Generated:no', 'Generated:yes'])
    expect(routes.probe_assignments).toBe(row)
  })
})

describe('one selection lights three charts', () => {
  const light = (sel: string) => {
    const items = litItems(sel, clusters, outputOf, experts, undefined, row)
    return {
      items: items.sort(),
      cluster: litFlows(items, clusterPath(clusters, layers, outputOf)),
      expert: litFlows(items, expertPath(experts, layers, outputOf)),
      attention: litFlows(items, attentionPath(row, layers, outputOf)),
    }
  }

  it("a node of the row lights its members' paths through the clusters, the experts and the row", () => {
    const lit = light('L0A0')
    expect(lit.items).toEqual(['a', 'b', 'd'])
    expect(lit.attention.nodes).toEqual({ L0A0: 3, L1A0: 1, L1A1: 2, 'Generated:yes': 2, 'Generated:no': 1 })
    expect(lit.cluster.nodes).toEqual({ L0C0: 2, L0C1: 1, L1C0: 1, L1C1: 2, 'Generated:yes': 2, 'Generated:no': 1 })
    expect(lit.expert.nodes).toEqual({ L0E5: 2, L0E7: 1, L1E1: 1, L1E2: 2, 'Generated:yes': 2, 'Generated:no': 1 })
    // the same items in each chart
    expect([lit.cluster.total, lit.expert.total, lit.attention.total]).toEqual([3, 3, 3])
  })

  it('a route of the row lights the items along it, in all three', () => {
    const lit = light('L0A0>L1A1')
    expect(lit.items).toEqual(['a', 'd'])
    expect(lit.attention.links).toMatchObject({ 'L0A0>L1A1': 2 })
    expect(lit.cluster.links).toMatchObject({ 'L0C0>L1C0': 1, 'L0C1>L1C1': 1 })
    expect(light('L1A1>Generated:no').items).toEqual(['c', 'd'])
  })

  it('a cluster, an expert and an item light their paths through the row', () => {
    expect(light('L0C1').attention.nodes).toEqual({ L0A0: 1, L0A1: 1, L1A1: 2, 'Generated:no': 2 })
    expect(light('L0E5').attention.nodes).toEqual({ L0A0: 2, L1A0: 1, L1A1: 1, 'Generated:yes': 2 })
    expect(light('probe:c').attention.links).toEqual({ 'L0A1>L1A1': 1, 'L1A1>Generated:no': 1 })
  })

  it('a page without a row finds no members for a node of one', () => {
    expect(litItems('L0A0', clusters, outputOf, experts)).toEqual([])
  })
})

describe('the narrowed row', () => {
  // the row lens's flows as the backend sends them for the kept items (c and d, of label y)
  const sent: LensFlows = {
    ...rowFlows, assignments: { c: row.c, d: row.d }, output_of: { c: 'no', d: 'no' },
    nodes: [{ id: 'L0C0', layer: 0, index: 0, count: 1, counts: NONE }, { id: 'L0C1', layer: 0, index: 1, count: 1, counts: NONE },
      { id: 'L1C1', layer: 1, index: 1, count: 2, counts: NONE }],
    links: [{ source: 'L0C0', target: 'L1C1', count: 1 }, { source: 'L0C1', target: 'L1C1', count: 1 }],
    output: { axes: {}, nodes: [{ id: 'Generated:no', layer: 2, index: -1, count: 2, counts: NONE, value: 'no' }],
      links: [{ source: 'L1C1', target: 'Generated:no', count: 2 }] },
  }
  const narrowed = asAttentionFlows(sent)

  it("names the kept items' bars and bands in the row's ids", () => {
    expect(narrowed.nodes.map(n => [n.id, n.count])).toEqual([['L0A0', 1], ['L0A1', 1], ['L1A1', 2]])
    expect(narrowed.links.map(l => [l.source, l.target, l.count])).toEqual([['L0A0', 'L1A1', 1], ['L0A1', 'L1A1', 1]])
    expect(narrowed.output?.links.map(l => [l.source, l.target, l.count])).toEqual([['L1A1', 'Generated:no', 2]])
    expect(Object.keys(narrowed.assignments ?? {})).toEqual(['c', 'd'])
  })

  it('lights a kept selection among the kept items', () => {
    const kept = litItems('L0A0', undefined, outputOf, undefined, undefined, narrowed.assignments)
    expect(kept).toEqual(['d']) // a and b are in the node, and not in the view
  })
})

describe('the build the row offers', () => {
  it('names the lens after the one in view, within the length a name may have', () => {
    expect(attentionLensName('framing-k4-auto-levels')).toBe('framing-k4-auto-levels-attention')
    expect(attentionLensName('x'.repeat(64))).toBe(`${'x'.repeat(54)}-attention`)
    expect(attentionLensName('x'.repeat(64))).toHaveLength(64)
  })

  it("copies the lens in view's items, hold-out design, seed, lens-wide settings and k per layer, on attention's write", () => {
    const viewed = lens('framing', { filters: { ...FILTERS, steps: [1] }, settings: { n_neighbors: 30, dimensions: 4, min_dist: 0.2, metric: 'cosine', seed: 7 } })
    expect(attentionBuild(viewed, 'app')).toEqual({
      session_id: 's1', name: 'framing-attention', reduction: 'umap', n_neighbors: 30, dimensions: 4, min_dist: 0.2, metric: 'cosine',
      grouping: 'ward', seed: 7,
      holdout: viewed.holdout, k_per_layer: [3, 2, 4], source: 'attention_write', token_position: 1,
      filters: { labels: null, steps: [1], last_occurrence_only: true, max_items: null }, created_by: 'app',
    })
  })

  it("copies a lens of another kind as that kind: its own reduction's settings, its grouping, and a graph's neighbours when it has them", () => {
    const pca = lens('tank-pca', { kind: 'pca', settings: { reduction: 'pca', components: 20, grouping: 'kmeans', seed: 7 } })
    const build = attentionBuild(pca, 'app')
    expect(build).toMatchObject({ name: 'tank-pca-attention', reduction: 'pca', components: 20, grouping: 'kmeans', source: 'attention_write' })
    for (const key of ['n_neighbors', 'dimensions', 'min_dist', 'metric', 'grouping_neighbors']) expect(build).not.toHaveProperty(key)
    const spectral = lens('tank-spectral', { settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean',
      grouping: 'spectral', grouping_neighbors: 30, seed: 7 } })
    expect(attentionBuild(spectral, 'app')).toMatchObject({ reduction: 'umap', grouping: 'spectral', grouping_neighbors: 30 })
  })

  it("gives a lens tuned layer by layer its lens-wide settings, not its layers' own", () => {
    const tuned = lens('objects-tuned', { settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42,
      per_layer: [{ n_neighbors: 5, dimensions: 3, min_dist: 0, metric: 'cosine' }] } })
    const build = attentionBuild(tuned, 'app')
    expect(build).toMatchObject({ n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' })
    expect(build).not.toHaveProperty('per_layer')
  })

  it('offers nothing for a legacy schema, a mass-mean lens, a lens on attention\'s write, or one without a k per layer', () => {
    expect(attentionBuild(lens('old', { legacy: true }), 'app')).toBeNull()
    expect(attentionBuild(lens('axis', { kind: 'mass_mean' }), 'app')).toBeNull()
    expect(attentionBuild(onWrite('framing-attention'), 'app')).toBeNull()
    expect(attentionBuild(lens('draft', { k_per_layer: null }), 'app')).toBeNull()
  })

  // A lens of designed values chooses its items by its values, not by its filters, and has no
  // reduction or grouping: a build copied from it would be an ordinary UMAP lens on every item of
  // the capture, under a line saying it holds this lens's items
  it('offers nothing for a lens of designed values, and says why', () => {
    expect(VALUES_LENS.k_per_layer).toHaveLength(24) // it has a k per layer, so that rule alone would let the build through
    expect(attentionBuild(VALUES_LENS, 'app')).toBeNull()
    expect(attentionBuildRefusal(VALUES_LENS)).toMatch(/lens of designed values.*chooses its items by its values/)
  })

  it('says why it offers nothing, and nothing when it offers a build', () => {
    expect(attentionBuildRefusal(lens('framing'))).toBeNull()
    expect(attentionBuildRefusal(lens('draft', { k_per_layer: null }))).toBe('This lens has no k per layer to copy')
  })
})
