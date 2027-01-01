// @vitest-environment jsdom
// The room a chart leaves for its legend, and a long title in two lines (utils/chartLegend.ts). At
// 1280 wide the tuning chart's nine names and the axes chart's seven wrap onto three rows, which
// lay over the layer names while the plots left room for two; and the axes chart's title, 85 letters
// with the stricter count chosen, was cut at both ends of a chart 470 pixels wide. Charts are
// replaced, as jsdom draws none: what each was given to draw is read instead. Whether the drawn
// charts read well is judged from pictures (docs/testing/reports/new-app-step-12.md).
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { apiClient } from '../../api/client'
import { AXES_REPLY } from '../../test/axesReply'
import { answering } from '../../test/lenses'
import type { LensSearch, LensSummary } from '../../types/lens'
import { LEGEND_MARKS, TITLE_ROOM, legendRoom } from '../../utils/chartLegend'
import LensAxes from './LensAxes'
import LensTuning from './LensTuning'

type Drawn = {
  title?: { text?: string; subtext?: string }
  legend?: { bottom?: number; itemWidth?: number; itemHeight?: number; itemGap?: number; data?: string[] }
  grid?: { top?: number; bottom?: number }
}
const charts = vi.hoisted(() => ({ drawn: [] as unknown[] }))
vi.mock('../../hooks/useEChart', () => ({
  useEChart: (option: unknown) => { if (option) charts.drawn.push(option); return { current: null } },
}))
vi.mock('../shell/shellContext', () => ({ useShell: () => ({ events: { lensRevision: 0 } }) }))
afterEach(() => { cleanup(); vi.restoreAllMocks(); charts.drawn = [] })

const titled = (start: string) => (charts.drawn as Drawn[]).filter(o => !Array.isArray(o.title) && o.title?.text?.startsWith(start)).pop()

// the lens the axes reply is about, as far as the panel reads it
const LENS = answering({ name: 'objects-k3-n15-tuned', kind: 'umap', legacy: false, session_id: 'session_2be574c4', n_items: 324,
  current: AXES_REPLY.version, settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' as const },
  k_per_layer: AXES_REPLY.k_per_layer }) as LensSummary

describe("a chart's legend and title", () => {
  it('the tuning chart leaves room under its plot for the layer names and three rows of legend', async () => {
    const score = { ami: 0.5, kappa: 0.5, accuracy: 0.7 }
    const settings = { n_neighbors: 15, dimensions: 6, min_dist: 0.1 }
    const search = {
      format: 1, source: { name: 'tank-k5', version: 'v1' }, tuned: 'tank-k5-tuned', target_axis: 'label', values: ['a', 'b'], n_items: 499,
      grid: {}, ks: [2, 3], configs: [{ id: 0, eligible: true }], layers: [0], notes: [],
      split: { test: { kind: 'families', weaker: false, n_items: 100, share: 0.2, families: null },
        selection: { n_items: 399, folds: { kind: 'families', n_folds: 5, weaker: false } } },
      winners: [{ layer: 0, config: 0, settings, k: 3, selection: score, test: score, runners_up: [] }],
      baseline: { name: 'tank-k5', version: 'v1', layers: [{ settings, k: 3, test: score }] },
      comparison: [{ k: 3, raw_ward: score, raw_spectral: score, neurons: score, ceiling: score }],
    } as unknown as LensSearch
    vi.spyOn(apiClient, 'getLensSearch').mockResolvedValue(search)
    render(<LensTuning session="s1" lens={{ ...LENS, name: 'tank-k5-tuned' }} />)
    await screen.findByRole('table')
    const chart = titled('Tuned on label')
    expect(chart?.legend).toMatchObject({ bottom: 0, ...LEGEND_MARKS })
    expect(chart?.legend?.data).toHaveLength(7) // nine with the two ranges over draws, which this search has none of
    expect(chart?.grid?.bottom).toBe(legendRoom(3))
  })

  it("the axes' first chart has a title of two lines and room for three rows of legend; its second has the same room", async () => {
    vi.spyOn(apiClient, 'getLensAxes').mockResolvedValue(AXES_REPLY)
    render(<LensAxes session={LENS.session_id} lens={LENS} disabled={false} />)
    await waitFor(() => expect(titled('Attributes recovered')).toBeTruthy())
    const recovered = titled('Attributes recovered')
    expect(recovered?.title).toMatchObject({ text: 'Attributes recovered (of 3), held out',
      subtext: "beyond the decoys and at half the probe's best κ" }) // the stricter count, chosen when the panel opens
    expect(recovered?.grid).toMatchObject({ top: TITLE_ROOM.two, bottom: legendRoom(3) })
    expect(recovered?.legend).toMatchObject({ bottom: 0, ...LEGEND_MARKS })

    const directions = titled('Independent directions')
    expect(directions?.legend).toMatchObject({ bottom: 0, ...LEGEND_MARKS })
    expect(directions?.legend?.data).toHaveLength(3) // each on a row of its own in a chart half the room wide
    expect(directions?.grid).toMatchObject({ top: TITLE_ROOM.two, bottom: legendRoom(3) }) // its axes' names under the title
  })

  it('a row of legend is the height of its mark and the gap under it', () => {
    expect(legendRoom(0)).toBe(28)
    expect(legendRoom(3) - legendRoom(2)).toBe(LEGEND_MARKS.itemHeight + LEGEND_MARKS.itemGap)
  })
})
