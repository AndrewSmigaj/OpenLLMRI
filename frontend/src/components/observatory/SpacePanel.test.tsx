// @vitest-environment jsdom
import '../../test/dom'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DEFAULT_SPACE, type ReadingSpace } from '../../hooks/useReadingSpace'
import type { LensTrajectory } from '../../types/lens'
import type { SpaceSettings } from '../../utils/trajectoryScene'
import SpacePanel, { NEARNESS } from './SpacePanel'

// jsdom has no canvas: the chart itself is checked in the browser. Its stand-in says what it was given
// and hands back a node's mark and a pick, as the chart does
vi.mock('../charts/TrajectorySpace', () => ({
  default: ({ settings, fit, markOf, onPickNode }: { settings: SpaceSettings; fit: number
    markOf: (layer: number, node: number) => { id: string; summary: string[] } | undefined; onPickNode: (id: string) => void }) => (
    <div>
      <p>a scene: spacing {settings.spacing}, scale {settings.scale}, marks {String(settings.marks)}, fit {fit}</p>
      <p>{markOf(3, 2)?.summary.join(' / ')}</p>
      <button type="button" onClick={() => onPickNode('L3C2')}>a mark</button>
    </div>
  ),
}))

const trajectory = { lens: 'tank', legacy: false, fit: 'lens', layers: [0, 1], share: [1, 1], items: [], points: [] } as LensTrajectory

function renderSpace(extra: Partial<ReadingSpace> = {}, folded = false) {
  const change = vi.fn()
  const refit = vi.fn()
  const onPickNode = vi.fn()
  const space = {
    trajectory: { data: trajectory, missing: false, error: null }, colour: 'node', setColour: vi.fn(),
    settings: DEFAULT_SPACE, change, fit: 0, refit, nodeOf: () => undefined, colourOf: () => '#000', groupOf: () => '',
    markOf: (layer: number, node: number) => ({ id: `L${layer}C${node}`, colour: '#000', summary: [`L${layer}C${node} · 94 items`, 'label: vehicle 84%'] }),
    shapeOf: undefined, sampleSize: 499, shown: 499, setShown: vi.fn(), frameNote: "the lens's own space", ...extra,
  } as unknown as ReadingSpace
  render(<SpacePanel space={space} layers={[0, 1]} axis="label" lit={new Set()} showRead={false} folded={folded}
    onFold={() => undefined} filled={false} onFill={() => undefined} onPick={() => undefined} onPickNode={onPickNode}
    onExport={() => undefined} />)
  return { change, refit, onPickNode, space }
}

describe("the observatory's 3-D panel", () => {
  it('starts spread out, with the clusters marked', () => {
    renderSpace()
    expect(DEFAULT_SPACE.spacing).toBeGreaterThan(1)
    expect(DEFAULT_SPACE.scale).toBeGreaterThan(1)
    expect(screen.getByText(`a scene: spacing ${DEFAULT_SPACE.spacing}, scale ${DEFAULT_SPACE.scale}, marks true, fit 0`)).toBeTruthy()
    expect(screen.getByText('L3C2 · 94 items / label: vehicle 84%')).toBeTruthy()
  })

  it("colours a point by its node or by its own value; the axis's name is not a second setting here", async () => {
    const { space } = renderSpace()
    expect(screen.queryByRole('radio', { name: 'label' })).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: 'item' }))
    expect(space.setColour).toHaveBeenLastCalledWith('axis')
  })

  it('says what nearness means in the view', () => {
    renderSpace()
    expect(screen.getByText(NEARNESS)).toBeTruthy()
    expect(NEARNESS).toMatch(/not measures/)
  })

  it('spreads the scene from its line: the layers apart and the clouds larger', async () => {
    const { change } = renderSpace()
    screen.getByRole('slider', { name: 'Spacing' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(change).toHaveBeenLastCalledWith({ spacing: 1.6 })
    screen.getByRole('slider', { name: 'Scale' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(change).toHaveBeenLastCalledWith({ scale: 1.4 })
  })

  it("hides the clusters' marks, and puts the camera back", async () => {
    const { change, refit } = renderSpace()
    await userEvent.click(screen.getByRole('switch', { name: 'Clusters' }))
    expect(change).toHaveBeenLastCalledWith({ marks: false })
    await userEvent.click(screen.getByRole('button', { name: 'Fit' }))
    expect(refit).toHaveBeenCalledTimes(1)
  })

  it('says its note in two parts, and keeps all of it in the hint and under More (APP-41)', async () => {
    renderSpace()
    // the start and the rest are parts of their own, so that each gives way whole when the line has no room
    const start = screen.getByText('layers 0–1')
    const rest = screen.getByText("· the lens's own space")
    const note = start.parentElement as HTMLElement
    expect(rest.parentElement).toBe(note)
    expect(note.title).toBe("layers 0–1 · the lens's own space")
    expect([note, start, rest].some(part => /truncate/.test(part.className))).toBe(false) // nothing is cut with three dots
    await userEvent.click(screen.getByRole('button', { name: 'More settings of the 3-D view' }))
    expect(screen.getByText("layers 0–1 · the lens's own space")).toBeTruthy()
  })

  it('keeps the rest under More: how many trajectories, the point size, the lines', async () => {
    const { change, space } = renderSpace()
    expect(screen.queryByRole('slider', { name: 'Trajectories' })).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: 'More settings of the 3-D view' }))
    screen.getByRole('slider', { name: 'Trajectories' }).focus()
    await userEvent.keyboard('{ArrowLeft}')
    expect(space.setShown).toHaveBeenLastCalledWith(498)
    await userEvent.click(screen.getByRole('switch', { name: 'Lines' }))
    expect(change).toHaveBeenLastCalledWith({ lines: false })
    screen.getByRole('slider', { name: 'Points' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(change).toHaveBeenLastCalledWith({ pointSize: 3.5 })
  })

  it("hands a picked mark's node to the page", async () => {
    const { onPickNode } = renderSpace()
    await userEvent.click(screen.getByRole('button', { name: 'a mark' }))
    expect(onPickNode).toHaveBeenLastCalledWith('L3C2')
  })

  it('folds to its line, without its controls or its scene', () => {
    renderSpace({}, true)
    expect(screen.getByRole('button', { name: 'Open 3-D' })).toBeTruthy()
    expect(screen.queryByRole('slider', { name: 'Spacing' })).toBeNull()
    expect(screen.queryByText(/^a scene/)).toBeNull()
  })

  it('says why there is no scene when a schema kept no 3-D points', () => {
    renderSpace({ trajectory: { data: null, missing: true, error: null } } as unknown as Partial<ReadingSpace>)
    expect(screen.getByText('This schema was built before its 3-D points were kept.')).toBeTruthy()
  })
})
