// @vitest-environment jsdom
// The capture and lens pickers of the bar along the top (ROOM-13). In a tight bar the pickers narrow
// first, so a picker's box may show only the start of a long name: its hint holds the name whole.
// Whether the bar fits its window with nothing cut is the walk's to check, since layout is not
// measured here (docs/testing/walks/institute.js).
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { frameClient } from '../../api/client'
import { DEFAULT_VIEW } from '../../hooks/useViewState'
import { VALUES_LENS } from '../../test/designedValues'
import type { SessionListItem } from '../../types/api'
import LensPickers from './LensPickers'

// the tank capture's entry in the backend's list of captures, as it answered on 2027-01-01
const TANK: SessionListItem = {
  session_id: 'session_1434a9be', session_name: 'sentence_tank_polysemy_v3', created_at: '2026-03-23T11:53:34.284215',
  probe_count: 499, target_word: 'tank', labels: ['aquarium', 'vehicle', 'scuba', 'septic', 'clothing'], state: 'completed',
}

const pickers = (view = DEFAULT_VIEW, locked = false) => {
  // the pickers are the frame's, so they ask through its own client
  vi.spyOn(frameClient, 'listSessions').mockResolvedValue([TANK])
  vi.spyOn(frameClient, 'listLenses').mockResolvedValue([VALUES_LENS])
  render(<LensPickers view={view} update={() => undefined} visitor={false} locked={locked} lensRevision={0} />)
  return {
    capture: () => screen.getByLabelText('Capture') as HTMLSelectElement,
    lens: () => screen.getByLabelText('Lens') as HTMLSelectElement,
  }
}

afterEach(() => vi.restoreAllMocks())

describe('the capture and lens pickers', () => {
  it("hold each choice's name whole in the picker's hint, beside the capture's size", async () => {
    const { capture, lens } = pickers({ ...DEFAULT_VIEW, session: TANK.session_id, lens: VALUES_LENS.name })
    await waitFor(() => expect(capture().value).toBe(TANK.session_id))
    await waitFor(() => expect(lens().value).toBe(`lens:${VALUES_LENS.name}`))
    expect(capture().title).toBe('sentence_tank_polysemy_v3')
    expect(lens().title).toBe(VALUES_LENS.name)
    const size = screen.getByText(/499 items/)
    expect(size.textContent).toBe('499 items · "tank"')
    expect(size.title).toBe('499 items · "tank"')
  })

  it('say why the capture cannot be changed where a lab keeps it, and leave the lens free', async () => {
    const { capture, lens } = pickers({ ...DEFAULT_VIEW, session: TANK.session_id, lens: VALUES_LENS.name }, true)
    await waitFor(() => expect(capture().value).toBe(TANK.session_id))
    expect(capture().disabled).toBe(true)
    expect(capture().title).toBe('sentence_tank_polysemy_v3. A lab keeps its capture: it cannot be changed here.')
    expect(lens().disabled).toBe(false)
  })

  it('have no hint with nothing chosen', async () => {
    const { capture, lens } = pickers()
    await waitFor(() => expect(capture().options).toHaveLength(2)) // the prompt and the tank capture
    expect(capture().title).toBe('')
    expect(lens().title).toBe('')
    expect(lens().disabled).toBe(true) // no capture, no lens to choose
  })
})
