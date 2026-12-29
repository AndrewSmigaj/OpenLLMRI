// @vitest-environment jsdom
// The two panels Build and the lens workshop share that have nothing to show for a lens fitted on the
// designed values: the axes analysis and the report. Each says so in a sentence, and neither offers
// a job the backend would refuse. Every other lens gets what it got before.
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { apiClient, ApiError } from '../../api/client'
import { VALUES_LENS } from '../../test/designedValues'
import { answering } from '../../test/lenses'
import type { LensSummary } from '../../types/lens'
import LensAxes, { NO_AXES } from './LensAxes'
import LensReport from './LensReport'

vi.mock('../shell/shellContext', () => ({ useShell: () => ({ events: { lensRevision: 0 } }) }))
vi.mock('../../hooks/useJobRunner', () => ({
  useJobRunner: () => ({ job: null, error: null, starting: false, running: false, start: () => undefined, cancel: () => undefined }),
}))
vi.mock('../../hooks/useEChart', () => ({ useEChart: () => ({ current: null }) })) // jsdom has no canvas

const NODES_LENS: LensSummary = answering({
  ...VALUES_LENS, name: 'tank-k5-n15', kind: 'umap', fitted_on: null, answers: undefined,
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', seed: 42 },
} as unknown as LensSummary)
const SESSION = VALUES_LENS.session_id
// the backend's own answer to GET .../lenses/walk-designed-mass-mean/cards (400), copied from the running backend
const REFUSAL = "'walk-designed-mass-mean' is a lens of designed values: cards are for lenses whose nodes were found without the labels"
const never = () => new Promise<never>(() => undefined)

afterEach(() => vi.restoreAllMocks())

describe('the axes panel', () => {
  it('says a lens fitted on the designed values has no axes analysis, and asks the backend for none', () => {
    const asked = vi.spyOn(apiClient, 'getLensAxes').mockImplementation(never)
    render(<LensAxes session={SESSION} lens={VALUES_LENS} disabled={false} />)
    expect(document.querySelector('[data-no-axes]')?.textContent).toBe(NO_AXES)
    expect(screen.queryByRole('button')).toBeNull() // nothing to start
    expect(asked).not.toHaveBeenCalled()
  })

  it('asks for the analysis of a lens that found its own groups, as before', async () => {
    const asked = vi.spyOn(apiClient, 'getLensAxes').mockImplementation(never)
    render(<LensAxes session={SESSION} lens={NODES_LENS} disabled={false} />)
    await waitFor(() => expect(asked).toHaveBeenCalledWith(SESSION, NODES_LENS.name, 'v1'))
    expect(document.querySelector('[data-no-axes]')).toBeNull()
    expect(screen.getByText('Loading the axes analysis…')).toBeTruthy()
  })
})

describe("a lens's report, given the lens's name alone", () => {
  const report = (lens: string) => render(<LensReport session={SESSION} lens={lens} cardId="lens" label="Report on this lens" disabled={false} />)

  it("shows the backend's reason where the report would be, with nothing to write, for a lens it writes no cards on", async () => {
    vi.spyOn(apiClient, 'listCards').mockRejectedValue(new ApiError(REFUSAL, 400))
    const asked = vi.spyOn(apiClient, 'getCard').mockImplementation(never)
    report('walk-designed-mass-mean')
    await waitFor(() => expect(document.querySelector('[data-report-refused]')?.textContent).toBe(`None: ${REFUSAL}.`))
    expect(screen.getByText('Report on this lens')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Write report' })).toBeNull()
    expect(asked).not.toHaveBeenCalled()
  })

  it('offers to write the report of a lens that has none yet, as before', async () => {
    vi.spyOn(apiClient, 'listCards').mockResolvedValue({ version: 'v1', cards: [] })
    report(NODES_LENS.name)
    expect(await screen.findByRole('button', { name: 'Write report' })).toBeTruthy()
    expect(document.querySelector('[data-report-refused]')).toBeNull()
  })

  it('still offers it when the list could not be read for another reason, as before', async () => {
    vi.spyOn(apiClient, 'listCards').mockRejectedValue(new ApiError('Internal Server Error', 500))
    report(NODES_LENS.name)
    expect(await screen.findByRole('button', { name: 'Write report' })).toBeTruthy()
    expect(document.querySelector('[data-report-refused]')).toBeNull()
  })
})
