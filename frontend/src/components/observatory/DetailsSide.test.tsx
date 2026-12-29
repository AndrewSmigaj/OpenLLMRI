// @vitest-environment jsdom
import '../../test/dom'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLight } from '../../hooks/useReadingLight'
import type { ReadingLists } from '../../hooks/useReadingLists'
import { DEFAULT_VIEW } from '../../hooks/useViewState'
import { parseSelection } from '../../utils/selection'
import { VALUES_LENS } from '../../test/designedValues'
import DetailsSide from './DetailsSide'

// Each part is tested where it lives; here only their order matters
vi.mock('../analysis/AnalysisReport', () => ({ default: ({ label, lens, cardId }: { label: string; lens: string; cardId: string }) => <p data-lens={lens} data-card={cardId}>{label}</p> }))
vi.mock('../analysis/ContextSensitiveCard', () => ({
  default: ({ children, elementDescription }: { children: ReactNode; elementDescription?: string }) => (
    <div><p>the figures</p>{elementDescription && <p data-description>{elementDescription}</p>}{children}<p>the examples</p></div>
  ),
}))
vi.mock('../analysis/SchemaSummary', () => ({ default: () => <p>the lens</p> }))
vi.mock('../layers/NodeDetails', () => ({ default: () => <p>the node's details</p> }))
vi.mock('../layers/LegacyReports', () => ({ default: () => null }))

const data = {
  context: { summary: {}, descriptions: {}, reports: [] }, axes: { axisValues: {}, gradient: 'red-blue' },
  cards: { ids: new Set(['lens', 'L12C2']), reload: () => undefined }, reading: null, stepLabel: 'Tick', nodeDetails: {}, layers: [12], first: 0,
} as unknown as ReadingData
const light = { maps: { experts: {}, outputOf: {} } } as unknown as ReadingLight
const nothing = { card: null, pickedNode: null, shownProbe: null, shownRead: -1, reportIds: ['lens'], splitId: null, selection: null, clusterPath: {}, runSteps: [] }

function renderSide(lists: Partial<ReadingLists>, sel = '', extra: Partial<ReadingData> = {}, legacy = false) {
  const update = vi.fn()
  render(<DetailsSide view={{ ...DEFAULT_VIEW, session: 's1', lens: 'tank', sel, legacy }} update={update} data={{ ...data, ...extra }} light={light}
    lists={{ ...nothing, ...lists } as unknown as ReadingLists} visitor={false} filled={false} onFill={() => undefined} />)
  return { update }
}
// whether the first text comes before the second in the page
const before = (a: string, b: string) => !!(screen.getByText(a).compareDocumentPosition(screen.getByText(b)) & Node.DOCUMENT_POSITION_FOLLOWING)

describe("the observatory's details", () => {
  it("puts a selected node's figures first, its reports after, then its details and examples", () => {
    renderSide({
      card: { type: 'cluster', data: { clusterId: 2, layer: 12 } }, pickedNode: { kind: 'cluster', layer: 12, index: 2 },
      reportIds: ['L12C2'], splitId: 'split-L12C2', selection: parseSelection('L12C2'),
    } as unknown as Partial<ReadingLists>, 'L12C2')
    expect(before('the figures', 'Report on L12C2')).toBe(true)
    expect(before('Report on L12C2', "Where L12C2's items part ways")).toBe(true)
    expect(before("Where L12C2's items part ways", "the node's details")).toBe(true)
    expect(before("the node's details", 'the examples')).toBe(true)
  })

  it("shows both networks' reports, latent space's first, while the pipes and hubs are open with nothing selected", () => {
    renderSide({ reportIds: ['network', 'routes'] })
    expect(before('Report on the network of latent space', 'Report on the expert network')).toBe(true)
    expect(screen.queryByText('Report on this lens')).toBeNull()
  })

  it("shows the lens's report when nothing is selected", () => {
    renderSide({})
    expect(screen.getByText('Report on this lens')).toBeTruthy()
    expect(screen.queryByText('the figures')).toBeNull()
  })

  it("cards a node of the attention row from the row's lens: its report and details there, and the way into that lens", async () => {
    const attention = { cards: { ids: new Set(['L12C2']), reload: () => undefined }, details: {} }
    const { update } = renderSide({
      card: { type: 'cluster', data: { clusterId: 2, layer: 12 } }, pickedNode: null, reportIds: [], selection: parseSelection('L12A2'),
      row: { lens: 'tank-attention', sel: 'L12C2', node: { kind: 'cluster', layer: 12, index: 2 }, reportIds: ['L12C2'] },
    } as unknown as Partial<ReadingLists>, 'L12A2', { attention } as unknown as Partial<ReadingData>)
    const report = screen.getByText('Report on L12A2') // named as the row names the node
    expect([report.getAttribute('data-lens'), report.getAttribute('data-card')]).toEqual(['tank-attention', 'L12C2']) // and read where it is L12C2
    expect(before('the figures', 'Report on L12A2')).toBe(true)
    expect(before('Report on L12A2', "the node's details")).toBe(true)
    expect(before("the node's details", 'the examples')).toBe(true)
    expect(screen.getByText(/is read in/).textContent).toContain('tank-attention')
    await userEvent.click(screen.getByRole('button', { name: 'Open that lens' }))
    expect(update).toHaveBeenLastCalledWith({ lens: 'tank-attention', legacy: false, sel: 'L12C2', attn: '' })
  })

  // A lens of designed values (the real list entry of one fitted on the tank capture's label): the room's
  // data lists no report for it, so here is what the panel says in their place
  const fitted = { listing: VALUES_LENS, reported: false } as unknown as Partial<ReadingData>

  it('says where the report would be that a lens fitted on the designed values has none, and offers none to write', () => {
    renderSide({ reportIds: [] }, '', fitted)
    expect(document.querySelector('[data-no-reports]')?.textContent).toMatch(/^No reports on this lens: .*fitted on them/)
    expect(screen.queryByText('Report on this lens')).toBeNull()
    const line = document.querySelector('[data-no-reports]') as HTMLElement
    expect(line.compareDocumentPosition(screen.getByText('Click a node or a flow for its details')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("says on a node's card of such a lens which value it stands for, and on a route's the answers at its two ends", () => {
    const node = { card: { type: 'cluster', data: { clusterId: 2, layer: 7 } }, pickedNode: { kind: 'cluster', layer: 7, index: 2 },
      reportIds: [], selection: parseSelection('L7C2') } as unknown as Partial<ReadingLists>
    renderSide(node, 'L7C2', fitted)
    expect(document.querySelector('[data-description]')?.textContent).toContain('answers **scuba** at layer 7')
    expect(document.querySelector('[data-no-reports]')).toBeNull() // said once, with nothing selected
    expect(before('the figures', "the node's details")).toBe(true) // its details are worked out as any node's
    document.body.innerHTML = ''
    renderSide({ card: { type: 'route', data: {} }, pickedNode: null, reportIds: [], selection: parseSelection('L7C2>L8C0') } as unknown as Partial<ReadingLists>,
      'L7C2>L8C0', fitted)
    expect(document.querySelector('[data-description]')?.textContent).toBe('The items this lens answers **scuba** at layer 7 and **aquarium** at layer 8.')
  })

  it('keeps every other lens as it was: no such line, and no value on a card', () => {
    renderSide({ card: { type: 'cluster', data: { clusterId: 2, layer: 12 } }, pickedNode: { kind: 'cluster', layer: 12, index: 2 },
      reportIds: ['L12C2'], selection: parseSelection('L12C2') } as unknown as Partial<ReadingLists>, 'L12C2')
    expect(document.querySelector('[data-description]')).toBeNull()
    document.body.innerHTML = ''
    renderSide({})
    expect(document.querySelector('[data-no-reports]')).toBeNull()
  })

  // an expert's card: what the room's data gives it of what attention brought (LENS-56)
  const expertCard = { card: { type: 'expert', data: { expertId: 5, layer: 2 } }, pickedNode: { kind: 'expert', layer: 2, index: 5 },
    reportIds: ['L2E5r1'], selection: parseSelection('L2E5') } as unknown as Partial<ReadingLists>
  const withBrought = (brought: unknown) => ({ brought, narrowing: { on: false },
    axes: { axisValues: {}, gradient: 'red-blue', input: { axis: 'label' } } }) as unknown as Partial<ReadingData>

  it("says on an expert's card how many of its items their own attention brought there, under its report", () => {
    const count = vi.fn(() => ({ items: 54, brought: 48, stillAmongFour: 48, apart: 0, layerItems: 499, layerBrought: 52, values: { vehicle: 33 } }))
    renderSide(expertCard, 'L2E5', withBrought({ count }))
    expect(count).toHaveBeenCalledWith(2, 5, 1) // the expert, at the rank in view
    expect(document.querySelector('[data-brought-count]')?.textContent).toBe('48 of 54')
    expect(before('Report on L2E5 at rank 1', 'Brought by attention')).toBe(true)
    expect(before('Brought by attention', 'the examples')).toBe(true)
  })

  it('says why an expert has no such count, and leaves it out of a legacy schema and of a cluster', () => {
    renderSide(expertCard, 'L2E5', withBrought({ count: () => null, why: 'Not worked out for this lens.' }))
    expect(screen.getByText('Not worked out for this lens.')).toBeTruthy()
    document.body.innerHTML = ''
    const count = vi.fn(() => null)
    renderSide(expertCard, 'L2E5', withBrought({ count, why: 'Not worked out for this lens.' }), true)
    expect(screen.queryByText('Brought by attention')).toBeNull()
    renderSide({ card: { type: 'cluster', data: { clusterId: 2, layer: 12 } }, pickedNode: { kind: 'cluster', layer: 12, index: 2 },
      reportIds: ['L12C2'], selection: parseSelection('L12C2') } as unknown as Partial<ReadingLists>, 'L12C2', withBrought({ count }))
    expect(screen.queryByText('Brought by attention')).toBeNull()
    expect(count).not.toHaveBeenCalled()
  })
})
