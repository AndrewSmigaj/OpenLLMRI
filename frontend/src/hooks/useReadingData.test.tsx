// @vitest-environment jsdom
// What the observatory asks the backend for, by what the lens in view says it can answer (LENS-61):
// reports and the marks against raw space are for a lens that found its own groups. A lens fitted on
// the designed values is asked for neither (the backend would refuse both), and the room offers no
// report on it. The charts themselves are checked in the browser (docs/testing/walks/observatory.js).
import '../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { apiClient } from '../api/client'
import { VALUES_LENS } from '../test/designedValues'
import { answering } from '../test/lenses'
import type { LensSummary } from '../types/lens'
import { useReadingData } from './useReadingData'
import { useReadingLight } from './useReadingLight'
import { useReadingLists } from './useReadingLists'
import { DEFAULT_VIEW, type ViewState } from './useViewState'

vi.mock('../components/shell/shellContext', () => ({ useShell: () => ({ events: { lensRevision: 0 } }) }))
vi.mock('./useJobRunner', () => ({
  useJobRunner: () => ({ job: null, error: null, starting: false, running: false, start: () => undefined, cancel: () => undefined }),
}))

// a validated lens that found its own groups, on the same capture as the real list entry of a lens of designed values
const NODES_LENS: LensSummary = answering({
  ...VALUES_LENS, name: 'tank-k5-n15', kind: 'umap', fitted_on: null, answers: undefined,
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42 },
} as unknown as LensSummary)
const SESSION = VALUES_LENS.session_id

const never = () => new Promise<never>(() => undefined) // what the test does not read stays loading
let listCards: ReturnType<typeof vi.spyOn>
let getLensMarks: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  for (const call of ['getSessionDetails', 'getClusteringDetails', 'getLensFlows', 'getLensExpertFlows', 'getLensDetails', 'getLensTrajectory',
    'getLensRoutes', 'getLensNetwork', 'getLensBrought', 'getLensMembers'] as const) {
    vi.spyOn(apiClient, call).mockImplementation(never)
  }
  listCards = vi.spyOn(apiClient, 'listCards').mockResolvedValue({ version: 'v1', cards: [{ card_id: 'lens', title: 'Five senses' }] })
  getLensMarks = vi.spyOn(apiClient, 'getLensMarks').mockResolvedValue({ layers: {} } as never)
})
afterEach(() => vi.restoreAllMocks())

function read(lens: string, extra: Partial<ViewState> = {}) {
  const view: ViewState = { ...DEFAULT_VIEW, session: SESSION, lens, ...extra }
  const update = vi.fn()
  return renderHook(() => {
    const data = useReadingData(view, update)
    const light = useReadingLight(view, data)
    return { data, lists: useReadingLists(view, update, data, light) }
  })
}

describe('what the observatory asks of the lens in view', () => {
  it('asks a lens that found its own groups for its reports and its marks, and offers its report', async () => {
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue([NODES_LENS, VALUES_LENS])
    const { result } = read(NODES_LENS.name)
    await waitFor(() => expect(result.current.data.listing?.name).toBe(NODES_LENS.name))
    await waitFor(() => expect(listCards).toHaveBeenCalledWith(SESSION, NODES_LENS.name))
    expect(getLensMarks).toHaveBeenCalledWith(SESSION, NODES_LENS.name)
    expect(result.current.data.reported).toBe(true)
    expect(result.current.lists.reportIds).toEqual(['lens'])
  })

  it('asks a lens fitted on the designed values for neither, and offers no report on it, on a node or on its networks', async () => {
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue([NODES_LENS, VALUES_LENS])
    expect(VALUES_LENS.validation).toBeTruthy() // validated as it was built: that alone would ask for its marks
    for (const view of [{}, { sel: 'L7C2' }, { tab: 'routes' as const }]) {
      const { result, unmount } = read(VALUES_LENS.name, view)
      await waitFor(() => expect(result.current.data.listing?.name).toBe(VALUES_LENS.name))
      expect(result.current.data.reported).toBe(false)
      expect(result.current.lists.reportIds).toEqual([])
      expect(result.current.lists.splitId).toBeNull()
      unmount()
    }
    expect(listCards).not.toHaveBeenCalled()
    expect(getLensMarks).not.toHaveBeenCalled()
  })

  it('asks for no reports before the lens is listed, so a refusal is never the first answer', async () => {
    vi.spyOn(apiClient, 'listLenses').mockImplementation(never)
    const { result } = read(VALUES_LENS.name)
    await waitFor(() => expect(apiClient.listLenses).toHaveBeenCalled())
    expect(result.current.data.reported).toBe(false)
    expect(listCards).not.toHaveBeenCalled()
    expect(getLensMarks).not.toHaveBeenCalled()
  })

  it('asks a legacy schema for neither, as before', async () => {
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue([NODES_LENS])
    const { result } = read('tank_polysemy_k6_n15', { legacy: true })
    await waitFor(() => expect(apiClient.getClusteringDetails).toHaveBeenCalled())
    expect(result.current.data.reported).toBe(false)
    expect(result.current.lists.reportIds).toEqual([])
    expect(listCards).not.toHaveBeenCalled()
    expect(getLensMarks).not.toHaveBeenCalled()
  })
})
