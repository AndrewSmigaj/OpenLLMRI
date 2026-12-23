// @vitest-environment jsdom
import '../../test/dom'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ClusterPipeline, LensNetwork } from '../../types/network'
import CrossTable from './CrossTable'
import NetworkPanel from './NetworkPanel'

const pipeline = (id: string, experts: Record<string, number>): ClusterPipeline => ({
  id, layers: [3, 4, 5], nodes: [1, 0, 2], members: 40, makeup: { label: { vehicle: 30, scuba: 10 } }, replicated: id === 'CP1', before: [], after: [],
  member_ids: [], experts: Object.entries(experts).map(([expert, share]) => ({ id: expert, members: Math.round(40 * share), share })),
})
const network: LensNetwork = {
  version: 'v1', n_items: 200, layers: [0, 1, 2, 3, 4, 5], min_items: 10, base: { label: { vehicle: 50, scuba: 150 } },
  pipelines: [pipeline('CP1', { P1: 0.9, P2: 0.95 }), pipeline('CP2', { P1: 0.85, P2: 0.2 })],
  hubs: [{ id: 'CH1', layer: 4, node: 0, items: 80, sources: 2.4, from: [{ node: 1, share: 0.5 }, { node: 2, share: 0.4 }], to: [],
    pipelines: [{ id: 'CP1', items: 40, from: 1 }] }],
  meetings: [{ id: 'CM1', layer: 4, node: 0, items: 80, pipelines: [{ id: 'CP1', items: 40, from: 1 }, { id: 'CP2', items: 22, from: 2 }], hub: 'CH1' },
    { id: 'CM2', layer: 5, node: 2, items: 60, pipelines: [{ id: 'CP1', items: 38, from: 0 }, { id: 'CP2', items: 12, from: 1 }], hub: null }],
  expert_pipelines: [{ id: 'P1', members: 170, share: 0.85 }, { id: 'P2', members: 50, share: 0.25 }],
}

function renderNetwork(selected = '', state = { network, error: null as string | null }) {
  const onSelect = vi.fn()
  render(<NetworkPanel state={state} axis="label" axisValues={{ label: ['scuba', 'vehicle'] }} gradient="red-blue" selected={selected} onSelect={onSelect} />)
  return onSelect
}

describe('the network of latent space in the pipes and hubs', () => {
  it('lists the cluster pipelines, each with its most common value and the expert pipeline its members keep most', () => {
    renderNetwork()
    const row = screen.getAllByRole('row').find(r => within(r).queryByText('L3C1 › L4C0 › L5C2') && within(r).queryByText('CP1'))!
    expect(row.textContent).toContain('L3–L5 (3)')
    expect(row.textContent).toContain('vehicle 75% (all 25%)')
    expect(row.textContent).toContain('P2 95% (all 25%)')
    expect(row.textContent).toContain('yes')
  })

  it('reads every cluster pipeline against every expert pipeline, bold where it is far over all items', () => {
    renderNetwork()
    const table = screen.getByRole('table', { name: 'Cluster pipelines against expert pipelines' })
    const cells = (name: string) => within(within(table).getAllByRole('row').find(r => r.textContent?.startsWith(name))!).getAllByRole('cell')
    expect(cells('all items').map(c => c.textContent)).toEqual(['all items', '85%', '25%'])
    expect(cells('CP1')[2].className).toContain('font-semibold') // 95% beside 25%
    expect(cells('CP1')[1].className).not.toContain('font-semibold') // the trunk: 90% beside 85%
    expect(cells('CP2')[2].className).not.toContain('font-semibold')
  })

  it('lists the meetings with the streams running in, and says which are also hubs', () => {
    renderNetwork()
    expect(screen.getByText('CP1 40 from L3C1 · CP2 22 from L3C2')).toBeTruthy()
    expect(screen.getByText('also the hub CH1')).toBeTruthy()
    expect(screen.getByText('not among the hubs')).toBeTruthy()
    expect(screen.getByText('pipelines running in: CP1')).toBeTruthy()
  })

  it('selects a pipeline, a meeting or a hub from its row, an expert pipeline from its name, and lets go on a second press', async () => {
    const onSelect = renderNetwork('pipe:CP2')
    await userEvent.click(screen.getAllByText('CP1')[0])
    expect(onSelect).toHaveBeenLastCalledWith('pipe:CP1')
    await userEvent.click(screen.getAllByText('CP2')[0])
    expect(onSelect).toHaveBeenLastCalledWith('')
    await userEvent.click(screen.getByText('CM2'))
    expect(onSelect).toHaveBeenLastCalledWith('L5C2')
    await userEvent.click(screen.getByText('CH1'))
    expect(onSelect).toHaveBeenLastCalledWith('L4C0')
    await userEvent.click(screen.getByRole('button', { name: 'P2' }))
    expect(onSelect).toHaveBeenLastCalledWith('pipe:P2')
  })

  it('says so when there is nothing, when it is still being worked out, and when it failed', () => {
    renderNetwork('', { network: { ...network, pipelines: [], hubs: [], meetings: [] }, error: null })
    expect(screen.getAllByText(/^None:/)).toHaveLength(3)
    expect(screen.queryByRole('table')).toBeNull()
    renderNetwork('', { network: null as unknown as LensNetwork, error: null })
    expect(screen.getByText(/Working out the network/)).toBeTruthy()
    renderNetwork('', { network: null as unknown as LensNetwork, error: 'no such lens' })
    expect(screen.getByText(/no such lens/)).toBeTruthy()
  })
})

describe('the table of clusters against experts', () => {
  // Ten items at layers 5 and 6: at layer 5 cluster 0 holds six (five to expert 7), cluster 1 four (all to expert 2)
  const ids = Array.from({ length: 10 }, (_, i) => `p${i}`)
  const assignments = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 6 ? 0 : 1, 6: 0 }]))
  const experts = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 5 ? 7 : 2, 6: 4 }]))

  function renderTable(under = '', selected = under) {
    const onSelect = vi.fn()
    const props = { items: ids, everyItem: ids, population: 'every item', rows: assignments, columns: experts, rank: 1, layers: [4, 5, 6], startLayer: 5,
      titleOf: (id: string) => (id === 'L5C1' ? 'Septic tanks' : undefined), onSelect }
    const view = render(<CrossTable {...props} under={under} selected={selected} />)
    return { onSelect, again: (next: string) => view.rerender(<CrossTable {...props} under={next} selected={next} />) }
  }
  const cellsOf = (name: string) => within(screen.getAllByRole('row').find(r => r.textContent?.startsWith(name))!).getAllByRole('cell').map(c => c.textContent)

  it("gives each cluster's shares beside every item's, with a written name, and marks a share far over every item's", () => {
    renderTable()
    expect(screen.getAllByRole('columnheader').map(h => h.textContent)).toEqual(['cluster', 'E2', 'E7', 'others', 'items'])
    expect(cellsOf('every item')).toEqual(['every item', '50%', '50%', '0%', '10'])
    expect(cellsOf('C0')).toEqual(['C0', '17%', '83%', '0%', '6'])
    expect(cellsOf('C1')).toEqual(['C1Septic tanks', '100%', '0%', '0%', '4'])
    const marked = screen.getAllByRole('cell').filter(c => c.className.includes('font-semibold')).map(c => c.textContent)
    expect(marked).toEqual(['83%', '100%'])
  })

  it('selects a cluster from its name and an expert from its column', async () => {
    const { onSelect } = renderTable('L5C1')
    await userEvent.click(screen.getByRole('button', { name: 'C0' }))
    expect(onSelect).toHaveBeenLastCalledWith('L5C0')
    await userEvent.click(screen.getByRole('button', { name: 'E7' }))
    expect(onSelect).toHaveBeenLastCalledWith('L5E7')
    await userEvent.click(screen.getByRole('button', { name: 'C1' })) // the selection itself: pressed again, it lets go
    expect(onSelect).toHaveBeenLastCalledWith('')
  })

  it('steps through the layers by hand, and goes back to the selection\'s layer when the selection changes', async () => {
    const { again } = renderTable('L5C1')
    await userEvent.click(screen.getByRole('button', { name: 'The next layer' }))
    expect(screen.getByText('L6')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'The next layer' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getAllByRole('columnheader').map(h => h.textContent)).toEqual(['cluster', 'E4', 'others', 'items'])
    again('L5C0')
    expect(screen.getByText('L5')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'The layer before' }))
    expect(screen.getByText(/None of these items has a cluster and an expert at L4/)).toBeTruthy()
  })

  it('crosses clusters against experts and offers no other pair while the attention row is folded', () => {
    renderTable()
    expect(screen.getByRole('region', { name: 'Clusters against experts' })).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'The two views crossed' })).toBeNull()
    expect(screen.getByText(/every item · rank 1 · each cell/)).toBeTruthy()
  })

  it("with the row open offers the three pairs, and names a pair's rows and columns as their charts do", async () => {
    // attention's node 0 holds the first three items at layer 5, node 1 the rest
    const attention = Object.fromEntries(ids.map((id, i) => [id, { 5: i < 3 ? 0 : 1 }]))
    const onPair = vi.fn()
    const onSelect = vi.fn()
    const shared = { items: ids, everyItem: ids, population: 'every item', rank: 1, layers: [5], startLayer: 5, under: '', selected: '', onPair, onSelect }
    const view = render(<CrossTable {...shared} pair={{ rows: 'attention', columns: 'experts' }} rows={attention} columns={experts}
      titleOf={id => (id === 'L5A0' ? 'Threats in fiction' : undefined)} />)
    const pairs = within(screen.getByRole('group', { name: 'The two views crossed' })).getAllByRole('button')
    expect(pairs.map(button => [button.textContent, button.getAttribute('aria-label'), button.getAttribute('aria-pressed')])).toEqual([
      ['C × E', 'Clusters against experts', 'false'], ['A × E', "Attention's nodes against experts", 'true'],
      ['C × A', "Clusters against attention's nodes", 'false']])
    expect(screen.getByRole('region', { name: "Attention's nodes against experts" })).toBeTruthy()
    expect(screen.getAllByRole('columnheader').map(h => h.textContent)).toEqual(['attention node', 'E2', 'E7', 'others', 'items'])
    expect(cellsOf('A1')).toEqual(['A1', '71%', '29%', '0%', '7'])
    expect(cellsOf('A0')).toEqual(['A0Threats in fiction', '0%', '100%', '0%', '3']) // its name from the row's lens
    await userEvent.click(screen.getByRole('button', { name: 'A0' })) // a node of the row, selected as the row names it
    expect(onSelect).toHaveBeenLastCalledWith('L5A0')
    await userEvent.click(pairs[2])
    expect(onPair).toHaveBeenLastCalledWith({ rows: 'clusters', columns: 'attention' })
    // clusters against attention's nodes: no rank to say, and a column selects a node of the row
    view.rerender(<CrossTable {...shared} pair={{ rows: 'clusters', columns: 'attention' }} rows={assignments} columns={attention} />)
    expect(screen.getAllByRole('columnheader').map(h => h.textContent)).toEqual(['cluster', 'A1', 'A0', 'others', 'items'])
    expect(screen.getByText(/^every item · each cell/)).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'A1' }))
    expect(onSelect).toHaveBeenLastCalledWith('L5A1')
  })
})
