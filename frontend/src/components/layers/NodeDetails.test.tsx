// @vitest-environment jsdom
// Node details say what they were read from when the lens is built on a write, so that what
// attention wrote is not taken for the token's state (LENS-55); a lens on the state says nothing more.
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { LensDetailsState } from '../../hooks/useLensDetails'
import type { LensNodeDetails } from '../../types/lens'
import NodeDetails from './NodeDetails'

afterEach(cleanup)

const details = (readFrom?: string, kind: LensNodeDetails['kind'] = 'umap'): LensNodeDetails => ({
  kind,
  ...(readFrom ? { read_from: readFrom } : {}),
  layers: { 3: { surface_kappa: null, routing_effect: null, nodes: { 2: {
    neurons: [[2090, -0.57]], logit_lens: { top: [[' march', 4.1]], distinctive: [[' tension', 1.2]] }, surface: null, routing: null } } } },
  provenance: { commit: 'abc', dirty: false, job_id: 'job', seconds: 46, created_at: '2026-12-23T06:33:00' },
})

const renderDetails = (record: LensNodeDetails) => {
  const state = { details: record, missing: false, error: null, compute: () => undefined,
    runner: { job: null, running: false, starting: false, error: null, cancel: () => undefined } } as unknown as LensDetailsState
  return render(<NodeDetails state={state} layer={3} node={2} disabled={false} />)
}

describe('what node details were read from', () => {
  it("says so for a lens on attention's write, in a line and in the logit lens's note", () => {
    const view = renderDetails(details('attention_write'))
    expect(view.container.querySelector('[data-read-from]')?.textContent).toMatch(/^Read from what attention writes at each layer, not from the token's state/)
    expect(screen.getByText('Logit lens').getAttribute('title')).toContain("its members' mean write")
  })

  it("says so for a lens on the experts' write", () => {
    const view = renderDetails(details('expert_output'))
    expect(view.container.querySelector('[data-read-from]')?.textContent).toContain('what the experts write at each layer')
  })

  it("shows a PCA lens's node as a UMAP lens's: by what the record holds, not by what made the lens's space", () => {
    const view = renderDetails(details('attention_write', 'pca'))
    expect(screen.getByText('Logit lens').getAttribute('title')).toContain("its members' mean write")
    expect(view.container.querySelector('[data-read-from]')?.textContent).toMatch(/^Read from what attention writes/)
    expect(view.container.textContent).toContain('march')
  })

  it('adds nothing for a lens on the state, or for a record from before the field', () => {
    for (const record of [details('residual_stream'), details()]) {
      const view = renderDetails(record)
      expect(view.container.querySelector('[data-read-from]')).toBeNull()
      expect(screen.getByText('Logit lens').getAttribute('title')).toContain("its members' mean state")
      view.unmount()
    }
  })
})
