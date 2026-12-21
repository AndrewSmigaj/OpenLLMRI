// @vitest-environment jsdom
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiClient } from '../../api/client'
import FingerprintPanel from './FingerprintPanel'

// The grid is drawn on a canvas, which jsdom lacks: the request never answers here, and the test
// reads which population was asked for
const asked = vi.spyOn(apiClient, 'getLensFingerprint').mockImplementation(() => new Promise(() => undefined))
afterEach(() => { cleanup(); asked.mockClear() })

const axes = { label: ['aquarium', 'vehicle'] }
const panel = (selectedNode?: { layer: number; node: number }, follow = true) =>
  <FingerprintPanel session="s1" lens="tank" legacy={false} axes={axes} selectedNode={selectedNode} follow={follow} />
const first = () => (screen.getAllByRole('combobox')[0] as HTMLSelectElement)
const lastAsked = () => asked.mock.calls[asked.mock.calls.length - 1]?.[3]

describe('the expert fingerprint', () => {
  it('follows the selection: the selected node while there is one, every item otherwise', () => {
    const { rerender } = render(panel({ layer: 12, node: 2 }))
    expect(first().selectedOptions[0].textContent).toBe('node L12C2')
    expect(lastAsked()).toEqual({ layer: 12, node: 2 })
    rerender(panel({ layer: 13, node: 0 }))
    expect(lastAsked()).toEqual({ layer: 13, node: 0 })
    rerender(panel())
    expect(first().selectedOptions[0].textContent).toBe('every item')
    expect(lastAsked()).toEqual({})
  })

  it('keeps a population chosen by hand until the selection changes', async () => {
    const { rerender } = render(panel({ layer: 12, node: 2 }))
    await userEvent.selectOptions(first(), 'label = vehicle')
    expect(lastAsked()).toEqual({ axis: 'label', value: 'vehicle' })
    rerender(panel({ layer: 12, node: 2 }))
    expect(first().selectedOptions[0].textContent).toBe('label = vehicle')
    rerender(panel({ layer: 14, node: 1 }))
    expect(first().selectedOptions[0].textContent).toBe('node L14C1')
  })

  it('without that setting only offers the selected node, as before', () => {
    render(panel({ layer: 12, node: 2 }, false))
    expect(first().selectedOptions[0].textContent).toBe('every item')
    expect(screen.getAllByRole('option', { name: 'node L12C2' }).length).toBeGreaterThan(0)
  })
})
