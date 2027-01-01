// @vitest-environment jsdom
// The charts that read a lens name its own reduction and grouping (LENS-58): a UMAP lens's labels
// are as they were, and a lens on another reduction or grouping says its own. Charts are replaced,
// as jsdom draws none; what each was given to draw is read instead. The axes chart's own rows are
// checked in the browser (docs/testing/walks/workshop.js); its title and its legend's room are read
// in legends.test.tsx, from a real reply cut to two layers.
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { apiClient } from '../../api/client'
import { NODES_NO_TREE, answering } from '../../test/lenses'
import type { LensDetail, LensSearch, LensSummary, Validation } from '../../types/lens'
import { MARKS } from '../../utils/kProfile'
import LensCompare from './LensCompare'
import LensTuning from './LensTuning'
import LensValidation from './LensValidation'

type Drawn = { title?: { text?: string } | { text?: string }[]; series?: { name?: string }[]; legend?: { data?: string[] } }
const charts = vi.hoisted(() => ({ drawn: [] as unknown[] }))
vi.mock('../../hooks/useEChart', () => ({
  useEChart: (option: unknown) => { if (option) charts.drawn.push(option); return { current: null } },
}))
afterEach(() => { cleanup(); vi.restoreAllMocks(); charts.drawn = [] })

const titled = (start: string) => (charts.drawn as Drawn[]).filter(o => !Array.isArray(o.title) && o.title?.text?.startsWith(start)).pop()
const withMark = () => (charts.drawn as Drawn[]).filter(o => o.legend?.data?.includes(MARKS.best)).pop()

const UMAP = answering({ name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, current: 'v1',
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' as const }, k_per_layer: [3, 3],
  validation: { folds: { kind: 'families', n_folds: 5, weaker: false }, best: null, created_at: 't' } }) as LensSummary
const PCA = { ...UMAP, name: 'tank-pca', kind: 'pca', settings: { reduction: 'pca', components: 20, grouping: 'kmeans' },
  answers: NODES_NO_TREE } as LensSummary

const entry = (kappa: number) => ({ silhouette: 0.3, seed_ari: 0.9, agreement: {}, heldout: { label: { ami: kappa, kappa, accuracy: kappa } } })
const scores = (kappa: number) => ({ 3: { ami: kappa, kappa, accuracy: kappa } })
const VALIDATION = {
  format: 1, folds: { kind: 'families', n_folds: 5, weaker: false }, axes: { label: ['aquarium', 'vehicle'] }, seeds: 3, raw_pca: 'exact',
  vote_neighbours: 15, layers: { 0: { 2: entry(0.2), 3: entry(0.5) }, 1: { 2: entry(0.1), 3: entry(0.6) } },
  comparison: { 0: { raw_ward: scores(0.4), raw_spectral: scores(0.3), neurons: scores(0.5), ceiling: { kappa: 0.8 } },
    1: { raw_ward: scores(0.4), raw_spectral: scores(0.3), neurons: scores(0.5), ceiling: { kappa: 0.8 } } },
  provenance: { commit: 'c', dirty: false, job_id: 'j', seconds: 12, created_at: 't' },
} as unknown as Validation
const DETAIL = { manifest: { suggestions: {} } } as unknown as LensDetail

describe("a validation's charts", () => {
  const show = async (lens: LensSummary, validation: Validation, note = false) => {
    vi.spyOn(apiClient, 'getLens').mockResolvedValue(DETAIL)
    vi.spyOn(apiClient, 'getLensValidation').mockResolvedValue(validation)
    render(<LensValidation session="s1" lens={lens} rawPcaNote={note} />)
    await screen.findByText(/each held-out item votes by its 15 nearest training items/)
  }

  it("names a UMAP lens as before, with agreement across seeds among its measures and the tree's levels among its marks", async () => {
    await show(UMAP, VALIDATION)
    const versus = titled('UMAP against raw space')
    expect(versus?.title).toMatchObject({ text: "UMAP against raw space: held-out κ on label at this version's k" })
    expect(versus?.series?.map(s => s.name)).toEqual(['UMAP lens', 'raw: PCA-50, Ward', 'raw: PCA-50, spectral',
      'relevant neurons (uses labels)', 'ceiling: logistic regression'])
    expect(screen.getByRole('option', { name: 'agreement across 3 seeds (ARI)' })).toBeTruthy()
    expect(screen.queryByText(/nothing in this lens depends on a seed/)).toBeNull()
    expect(withMark()?.legend?.data).toContain(MARKS.levels)
  })

  it("names a PCA lens's own reduction, says it has no seeds to agree across, and leaves the tree's levels out", async () => {
    await show(PCA, { ...VALIDATION, seeds: null })
    expect(titled('UMAP against raw space')).toBeUndefined()
    expect(titled('PCA against raw space')?.series?.[0].name).toBe('PCA lens')
    expect(screen.queryByRole('option', { name: /agreement across/ })).toBeNull()
    expect(screen.getByText(/nothing in this lens depends on a seed, so it has no agreement across seeds/)).toBeTruthy()
    expect(withMark()?.legend?.data).not.toContain(MARKS.levels)
  })

  it('says, where it is asked to, that an older validation rests on the approximate PCA', async () => {
    const older = { ...VALIDATION, raw_pca: 'approximate' } as Validation
    await show(UMAP, older, true)
    expect(screen.getByText(/rest on an approximate PCA/)).toBeTruthy()
    cleanup()
    await show(UMAP, older) // Build's page does not ask
    expect(screen.queryByText(/rest on an approximate PCA/)).toBeNull()
    cleanup()
    await show(UMAP, VALIDATION, true)
    expect(screen.queryByText(/rest on an approximate PCA/)).toBeNull()
  })
})

describe("a search's table", () => {
  const score = { ami: 0.5, kappa: 0.5, accuracy: 0.7 }
  const search = (winners: object[], extra: object = {}): LensSearch => ({
    format: 1, source: { name: 'tank-k5', version: 'v1' }, tuned: 'tank-k5-tuned', target_axis: 'label', values: ['a', 'b'], n_items: 499,
    grid: {}, ks: [2, 3], configs: [{ id: 0, eligible: true }], layers: winners.map((_, i) => i), notes: [],
    split: { test: { kind: 'families', weaker: false, n_items: 100, share: 0.2, families: null },
      selection: { n_items: 399, folds: { kind: 'families', n_folds: 5, weaker: false } } },
    winners: winners.map((settings, layer) => ({ layer, config: 0, settings, k: 3, selection: score, test: score, runners_up: [] })),
    baseline: { name: 'tank-k5', version: 'v1', layers: winners.map(settings => ({ settings, k: 3, test: score })) },
    comparison: winners.map(() => ({ k: 3, raw_ward: score, raw_spectral: score, neurons: score, ceiling: score })),
    ...extra,
  }) as unknown as LensSearch
  const show = async (lens: LensSummary, found: LensSearch) => {
    vi.spyOn(apiClient, 'getLensSearch').mockResolvedValue(found)
    render(<LensTuning session="s1" lens={lens} />)
    await screen.findByRole('table')
  }

  it("puts a UMAP winner's settings in words, a search from before reductions were named being UMAP's", async () => {
    await show(UMAP, search([{ n_neighbors: 15, dimensions: 6, min_dist: 0.1 }, { n_neighbors: 5, dimensions: 3, min_dist: 0.3, metric: 'cosine' }]))
    expect(screen.getByText('n 15, 6-D')).toBeTruthy()
    expect(screen.getByText('n 5, 3-D, min 0.3, cosine')).toBeTruthy() // a metric other than the usual one is named
    expect(screen.queryByText(/Every candidate was grouped by/)).toBeNull()
  })

  it('says nothing of the grouping for a search that kept Ward and names it', async () => {
    await show(UMAP, search([{ n_neighbors: 15, dimensions: 6, min_dist: 0.1 }], { grouping: { grouping: 'ward', grouping_neighbors: null } }))
    expect(screen.queryByText(/Every candidate was grouped by/)).toBeNull()
  })

  it("puts a PCA winner's own setting in words, and names a grouping other than Ward", async () => {
    await show(PCA, search([{ reduction: 'pca', components: 20 }, { reduction: 'pca', components: 100 }],
      { grouping: { grouping: 'kmeans', grouping_neighbors: null } })) // as search.json holds it
    expect(screen.getByText('20 components')).toBeTruthy()
    expect(screen.getByText('100 components')).toBeTruthy()
    expect(screen.getByText('Every candidate was grouped by K-means, the grouping of the lens the search started from.')).toBeTruthy()
  })
})

describe('comparing lenses', () => {
  const AXIS = answering({ name: 'harm-axis', kind: 'mass_mean', legacy: false, session_id: 's1' }) as LensSummary
  const OLD = answering({ name: 'old_k6', kind: 'umap', legacy: true, session_id: 's1' }) as LensSummary

  it('offers every lens with nodes, whatever made its space, and says which is which when their kinds differ', async () => {
    vi.spyOn(apiClient, 'getLensValidation').mockResolvedValue(VALIDATION)
    vi.spyOn(apiClient, 'getLensSearch').mockResolvedValue(null as never)
    render(<LensCompare session="s1" lenses={[UMAP, PCA, AXIS, OLD]} />)
    expect(screen.getAllByRole('checkbox').map(box => box.parentElement?.textContent)).toEqual(['tank-k5', 'tank-pca'])
    expect(await screen.findByText('tank-k5: UMAP, Ward · tank-pca: PCA, K-means')).toBeTruthy()
  })

  it('says nothing of kinds while the lenses compared are of one kind', () => {
    vi.spyOn(apiClient, 'getLensValidation').mockResolvedValue(VALIDATION)
    render(<LensCompare session="s1" lenses={[UMAP, { ...UMAP, name: 'tank-k6' }]} />)
    expect(screen.queryByText(/UMAP, Ward/)).toBeNull()
  })

  it('says so when the capture has no lens with nodes', () => {
    render(<LensCompare session="s1" lenses={[AXIS, OLD]} />)
    expect(screen.getByText('No lenses with nodes on this capture yet.')).toBeTruthy()
  })
})
