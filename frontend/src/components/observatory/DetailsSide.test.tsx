// @vitest-environment jsdom
import '../../test/dom'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReadingData } from '../../hooks/useReadingData'
import type { ReadingLight } from '../../hooks/useReadingLight'
import type { ReadingLists } from '../../hooks/useReadingLists'
import { DEFAULT_VIEW } from '../../hooks/useViewState'
import { parseSelection } from '../../utils/selection'
import DetailsSide from './DetailsSide'

// Each part is tested where it lives; here only their order matters
vi.mock('../analysis/AnalysisReport', () => ({ default: ({ label }: { label: string }) => <p>{label}</p> }))
vi.mock('../analysis/ContextSensitiveCard', () => ({ default: ({ children }: { children: ReactNode }) => <div><p>the figures</p>{children}<p>the examples</p></div> }))
vi.mock('../analysis/SchemaSummary', () => ({ default: () => <p>the lens</p> }))
vi.mock('../layers/NodeDetails', () => ({ default: () => <p>the node's details</p> }))
vi.mock('../layers/LegacyReports', () => ({ default: () => null }))

const data = {
  context: { summary: {}, descriptions: {}, reports: [] }, axes: { axisValues: {}, gradient: 'red-blue' },
  cards: { ids: new Set(['lens', 'L12C2']), reload: () => undefined }, reading: null, stepLabel: 'Tick', nodeDetails: {}, layers: [12], first: 0,
} as unknown as ReadingData
const light = { maps: { experts: {}, outputOf: {} } } as unknown as ReadingLight
const nothing = { card: null, pickedNode: null, shownProbe: null, shownRead: -1, reportIds: ['lens'], splitId: null, selection: null, clusterPath: {}, runSteps: [] }

function renderSide(lists: Partial<ReadingLists>, sel = '') {
  render(<DetailsSide view={{ ...DEFAULT_VIEW, session: 's1', lens: 'tank', sel }} update={() => undefined} data={data} light={light}
    lists={{ ...nothing, ...lists } as unknown as ReadingLists} visitor={false} filled={false} onFill={() => undefined} />)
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
})
