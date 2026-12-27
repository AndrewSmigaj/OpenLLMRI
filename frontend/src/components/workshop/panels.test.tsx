// @vitest-environment jsdom
// The workshop's own forms, each driven as a person would drive it and checked by what it sends.
// Charts are replaced, as jsdom draws none; what they draw is tested as pure modules
// (utils/kProfile.ts, utils/layerPreview.ts), and the whole room in the browser
// (docs/testing/walks/workshop.js).
import '../../test/dom'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { ShellContext } from '../shell/shellContext'
import type { JobView, KSuggestion, LayerPreview, LensDetail, LensMethods, LensOptions, LensSummary, Validation } from '../../types/lens'
import type { LensFormStart } from '../../utils/lensForm'
import BuildPanel from './BuildPanel'
import MassMeanPanel from './MassMeanPanel'
import TunePanel from './TunePanel'
import VersionsPanel from './VersionsPanel'

// A chart's click handler is kept, so a test can click a cell of the k profile
const chart = vi.hoisted(() => ({ click: null as null | ((params: { value: unknown }) => void) }))
vi.mock('echarts-gl', () => ({}))
vi.mock('../../hooks/useEChart', () => ({
  useEChart: (_option: unknown, events: { onClick?: (params: { value: unknown }) => void } = {}) => {
    if (events.onClick) chart.click = events.onClick
    return { current: null }
  },
}))
vi.mock('../lenses/LensReport', () => ({ default: ({ label }: { label: string }) => <p>The {label}'s card</p> }))

const HOLDOUT = { family_field: null, whole_families: false, max_folds: null, test_share: 0.2 }
const METHODS = {
  reductions: [{ id: 'umap', label: 'UMAP', defaults: {} }], groupings: [{ id: 'ward', label: 'Ward (hierarchical); any k is a cut of its tree' }],
  k_auto: [{ id: 'elbow', note: 'the elbow' }, { id: 'silhouette', note: 'best separated' }, { id: 'levels', note: 'clear levels' }],
  defaults: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean', k: 6, seed: 1, source: 'residual_stream',
    token_position: 1, last_occurrence_only: true },
  metrics: ['euclidean', 'cosine', 'correlation', 'manhattan'], holdout: HOLDOUT,
  tuning: { grid: { n_neighbors: [5, 15, 50], dimensions: [3, 6, 12], min_dist: [0.1] }, k_min: 2, k_max: 10, test_share: 0.2, n_folds: 5,
    family_field: null, max_settings: 60, seconds_per_fit: [0.005, 0.25], workers: 2, draws: 5 },
} as unknown as LensMethods
const OPTIONS: LensOptions = {
  session_id: 's1', n_records: 600, target_words: { tank: 600 }, labels: { aquarium: 100, septic: 96, vehicle: 100 }, steps: {},
  sources: { residual_stream: [0, 1], attention_write: [1] }, default_items: 499, max_items: 4095,
  layers: [0, 1, 2, 3], category_fields: { scene: 40, register: 3 }, declared_holdout: null,
}
const done = (id: string, params: Record<string, unknown> = {}): JobView => ({
  id, kind: 'job', lane: 'cpu', params, state: 'done', created_by: 'app', created_at: 't', progress: { stage: '', done: 1, total: 1 },
})
// A form runs jobs, and a job's progress reaches it through the app's shell
const SHELL = { room: null, events: { jobs: {}, lensRevision: 0, open: true } } as unknown as ShellContext
const show = (form: ReactElement) => render(
  <MemoryRouter>
    <Routes>
      <Route path="/" element={<Outlet context={SHELL} />}><Route index element={form} /></Route>
    </Routes>
  </MemoryRouter>,
)
const slider = (name: string, within_: HTMLElement = document.body) => within(within_).getByRole('slider', { name })
const typed = (name: string, within_: HTMLElement = document.body) => within(within_).getByRole('textbox', { name: `${name}, typed` }) as HTMLInputElement
const retype = async (box: HTMLInputElement, text: string) => { await userEvent.clear(box); await userEvent.type(box, `${text}{Enter}`) }
const button = (name: string | RegExp) => screen.getByRole('button', { name }) as HTMLButtonElement

afterEach(() => { vi.restoreAllMocks(); chart.click = null })

describe('the build form', () => {
  const built = vi.fn()
  function Form(props: Partial<ComponentProps<typeof BuildPanel>>) {
    const [previewing, setPreviewing] = useState(false)
    return <BuildPanel session="s1" options={OPTIONS} methods={METHODS} takenNames={[]} disabled={false} onBuilt={built}
      previewing={previewing} onPreviewing={setPreviewing} {...props} />
  }
  beforeEach(() => {
    built.mockClear()
    vi.spyOn(apiClient, 'buildLens').mockImplementation(async body => ({ job_id: 'j1', session_id: 's1', name: body.name }))
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id, { name: 'the-built-lens' }))
  })

  it('sends what its sliders, typed numbers and choices say, under a name that follows them', async () => {
    show(<Form />)
    slider('Neighbours').focus()
    await userEvent.keyboard('{ArrowRight}')
    await retype(typed('Dimensions'), '8')
    await userEvent.click(screen.getByRole('radio', { name: 'cosine' }))
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k6-n16-cos')
    await userEvent.click(button('Build'))
    expect(apiClient.buildLens).toHaveBeenCalledWith(expect.objectContaining({
      session_id: 's1', name: 'tank-k6-n16-cos', n_neighbors: 16, dimensions: 8, min_dist: 0.1, metric: 'cosine', k: 6,
      source: 'residual_stream', token_position: 1, created_by: 'app',
    }))
    await waitFor(() => expect(built).toHaveBeenCalledWith('the-built-lens'))
  })

  it('keeps a typed number that sits between two of a slider\'s stops', async () => {
    show(<Form />)
    await retype(typed('Neighbours'), '33')
    expect(slider('Neighbours').getAttribute('aria-valuetext')).toBe('35') // the thumb rests at the nearest stop
    await userEvent.click(button('Build'))
    expect(apiClient.buildLens).toHaveBeenCalledWith(expect.objectContaining({ n_neighbors: 33, name: 'tank-k6-n33' }))
  })

  it('will not build under a name the capture already holds, until a setting or a typed name changes it', async () => {
    show(<Form takenNames={['tank-k6-n15']} />)
    expect(screen.getByText('Name: a lens of this name exists.')).toBeTruthy()
    expect(button('Build').disabled).toBe(true)
    await retype(typed('k'), '5')
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k5-n15')
    expect(screen.queryByText(/^Name:/)).toBeNull()
    expect(button('Build').disabled).toBe(false)
    await userEvent.type(screen.getByLabelText('Name'), ' Second Try')
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k5-n15-second-try')
  })

  it('opens filled in from a lens for a rebuild, with its table of settings per layer', async () => {
    const umap = (n: number, d: number) => ({ n_neighbors: n, dimensions: d, min_dist: 0.1, metric: 'euclidean' as const })
    const start: LensFormStart = {
      from: 'tank-tuned',
      settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'cosine', seed: 42,
        per_layer: [umap(50, 12), umap(15, 12), umap(15, 3), umap(5, 6)], sources: ['tuned', 'tuned', 'table', 'preview held out'] },
      k_per_layer: [10, 10, 9, 6], site: { source: 'residual_stream', token_position: 1 },
      filters: { labels: ['aquarium'], steps: null, last_occurrence_only: false, max_items: 200 },
      holdout: { family_field: 'register', whole_families: true, max_folds: 12, test_share: 0.25 },
    }
    const cleared = vi.fn()
    show(<Form start={start} onClearStart={cleared} />)
    expect(screen.getByText(/with other settings/).textContent).toBe('Rebuild tank-tuned with other settings')
    const table = screen.getByRole('table', { name: 'Settings per layer' })
    expect((within(table).getByRole('spinbutton', { name: 'L0 neighbours' }) as HTMLInputElement).value).toBe('50')
    expect((within(table).getByRole('spinbutton', { name: 'L2 k' }) as HTMLInputElement).value).toBe('9')
    expect(within(table).getAllByRole('row').map(r => r.lastElementChild?.textContent)).toEqual(['from', 'tuned', 'tuned', 'table', 'preview held out'])
    expect(button('aquarium (100)').getAttribute('aria-pressed')).toBe('true')
    await userEvent.click(button('Build'))
    expect(apiClient.buildLens).toHaveBeenCalledWith(expect.objectContaining({
      name: 'tank-tuned-r1', k_per_layer: [10, 10, 9, 6], seed: 42, per_layer: [umap(50, 12), umap(15, 12), umap(15, 3), umap(5, 6)],
      filters: expect.objectContaining({ labels: ['aquarium'], max_items: 200 }),
      holdout: { family_field: 'register', whole_families: true, max_folds: 12, test_share: 0.25 },
    }))
    await userEvent.click(button('a new lens instead'))
    expect(cleared).toHaveBeenCalled()
  })

  it("previews one layer beside it, and copies the preview's settings into that layer's row", async () => {
    const preview: LayerPreview = {
      layer: 2, settings: { n_neighbors: 30, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }, k: 3, n_items: 4,
      axes: { label: ['aquarium', 'vehicle'] }, share: 0.434, ks: [2, 3, 4],
      items: ['a', 'b', 'c', 'd'].map((id, i) => ({ probe_id: id, label: i % 2 ? 'vehicle' : 'aquarium', categories: {}, input_text: `the ${id} tank` })),
      points: [[0, 0, 0], [1, 1, 1], [2, 2, 2], [3, 3, 3]], nodes: [2, 0, 2, 1],
      in_sample: { ami: { label: { 2: 0.4, 3: 0.512, 4: 0.3 } }, silhouette: { 3: 0.337 } },
      test: { n_items: 100, weaker: true, kind: 'stratified' },
      heldout: { 2: { label: { ami: 0.31, kappa: 0.4, accuracy: 0.7 } }, 3: { label: { ami: 0.448, kappa: 0.61, accuracy: 0.8 } } },
      folds: { kind: 'stratified', n_folds: 5, weaker: true }, holdout: HOLDOUT, seconds: 12.4,
    } as unknown as LayerPreview
    vi.spyOn(apiClient, 'previewLayer').mockResolvedValue({ job_id: 'p1', session_id: 's1', layer: 2 })
    vi.spyOn(apiClient, 'getPreview').mockResolvedValue(preview)
    show(<Form />)
    expect(screen.queryByRole('region', { name: 'Preview one layer' })).toBeNull()
    await userEvent.click(button(/^Preview a layer/))
    const beside = screen.getByRole('region', { name: 'Preview one layer' })
    expect(typed('Layer', beside).value).toBe('2') // the middle layer, with the form's settings
    await retype(typed('Neighbours', beside), '30')
    await retype(typed('k', beside), '3')
    await userEvent.click(within(beside).getByRole('button', { name: 'Hold out' }))
    expect(apiClient.previewLayer).toHaveBeenCalledWith(expect.objectContaining({
      session_id: 's1', layer: 2, k: 3, held_out: true, settings: { n_neighbors: 30, dimensions: 6, min_dist: 0.1, metric: 'euclidean' },
    }))
    await userEvent.click(await within(beside).findByRole('button', { name: 'Use for L2' }))
    const table = screen.getByRole('table', { name: 'Settings per layer' })
    expect((within(table).getByRole('spinbutton', { name: 'L2 neighbours' }) as HTMLInputElement).value).toBe('30')
    expect((within(table).getByRole('spinbutton', { name: 'L2 k' }) as HTMLInputElement).value).toBe('3')
    expect(within(table).getAllByRole('row')[3].lastElementChild?.textContent).toBe('preview held out')
    expect(screen.getByRole('radio', { name: 'from the table' }).getAttribute('aria-checked')).toBe('true')
    await userEvent.click(button('Build'))
    expect(apiClient.buildLens).toHaveBeenCalledWith(expect.objectContaining({
      k_per_layer: [6, 6, 3, 6], sources: ['form', 'form', 'preview held out', 'form'],
    }))
  })

  it("is switched off for a visitor", () => {
    show(<Form disabled />)
    expect(button('Build').disabled).toBe(true)
    expect(typed('Neighbours').disabled).toBe(true)
  })
})

describe('the mass-mean form', () => {
  it('sends the contrast under a name that follows it, and refuses a label against itself', async () => {
    const built = vi.fn()
    vi.spyOn(apiClient, 'buildMassMean').mockResolvedValue({ job_id: 'j2' })
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id, { name: 'aquarium-vs-vehicle-axis-p1' }))
    show(<MassMeanPanel session="s1" options={OPTIONS} takenNames={[]} disabled={false} onBuilt={built} />)
    const b = screen.getByLabelText(/^B, at/) as HTMLSelectElement
    expect([(screen.getByLabelText(/^A, at/) as HTMLSelectElement).value, b.value]).toEqual(['aquarium', 'septic'])
    await userEvent.selectOptions(b, 'aquarium')
    expect(screen.getByText('Choose two different labels.')).toBeTruthy()
    expect(button('Build').disabled).toBe(true)
    await userEvent.selectOptions(b, 'vehicle')
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('aquarium-vs-vehicle-axis-p1')
    await userEvent.click(button('Build'))
    expect(apiClient.buildMassMean).toHaveBeenCalledWith({ session_id: 's1', name: 'aquarium-vs-vehicle-axis-p1', label_a: 'aquarium',
      label_b: 'vehicle', token_position: 1, created_by: 'app' })
    await waitFor(() => expect(built).toHaveBeenCalledWith('aquarium-vs-vehicle-axis-p1'))
  })
})

const LENS = { name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, current: 'v1', state: 'draft', versions: ['v1'],
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }, k_per_layer: [5, 5],
  holdout: { ...HOLDOUT, family_field: 'scene' } } as unknown as LensSummary
const s = (elbow: number, silhouette: number, levels: number[]) => ({ elbow, silhouette, levels, silhouette_by_k: {} }) as KSuggestion
const DETAIL = { name: 'tank-k5', legacy: false, layers: [0, 1], axes: { label: ['aquarium', 'vehicle'], register: ['plain', 'formal'], scene: ['x'] },
  n_items: 499, manifest: { suggestions: { 0: s(2, 3, [2, 6]), 1: s(2, 5, []) }, versions: ['v1'], current: 'v1' } } as unknown as LensDetail

describe('the tune form', () => {
  it('sends the grid as its values are switched on and off, and says how long the search takes', async () => {
    const tuned = vi.fn()
    vi.spyOn(apiClient, 'getLens').mockResolvedValue(DETAIL)
    vi.spyOn(apiClient, 'tuneLens').mockResolvedValue({ job_id: 'j3', session_id: 's1', source: 'tank-k5', name: 'tank-k5-tuned' })
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id))
    show(<TunePanel session="s1" lens={LENS} methods={METHODS} takenNames={[]} disabled={false} onTuned={tuned} />)
    expect(screen.getByText(/^9 settings × 2 layers × 5 folds × 5 test draws/)).toBeTruthy()
    await screen.findByRole('option', { name: 'register' }) // the axes a lens can be tuned for, from the lens
    await userEvent.click(button(/^Advanced/))
    const neighbours = screen.getByRole('group', { name: 'Neighbours' })
    await userEvent.click(within(neighbours).getByRole('button', { name: '50' }))
    expect(screen.getByText(/^6 settings/)).toBeTruthy()
    await userEvent.type(screen.getByRole('textbox', { name: 'Add a neighbours value' }), '30{Enter}')
    await userEvent.click(within(screen.getByRole('group', { name: 'Metrics' })).getByRole('button', { name: 'cosine' }))
    expect(screen.getByText(/^18 settings/)).toBeTruthy()
    await retype(typed('Folds'), '4')
    await userEvent.click(button('Tune'))
    expect(apiClient.tuneLens).toHaveBeenCalledWith('s1', 'tank-k5', expect.objectContaining({
      name: 'tank-k5-tuned', target_axis: 'label', n_folds: 4, family_field: 'scene', draws: 5, created_by: 'app',
      grid: expect.objectContaining({ n_neighbors: [5, 15, 30], dimensions: [3, 6, 12], min_dist: [0.1] }),
    }))
    await waitFor(() => expect(tuned).toHaveBeenCalledWith('tank-k5-tuned'))
  })

  it('will not search under a name the capture already holds', () => {
    vi.spyOn(apiClient, 'getLens').mockResolvedValue(DETAIL)
    show(<TunePanel session="s1" lens={LENS} methods={METHODS} takenNames={['tank-k5-tuned']} disabled={false} onTuned={() => {}} />)
    expect(screen.getByText('a lens of this name exists.')).toBeTruthy()
    expect(button('Tune').disabled).toBe(true)
  })
})

describe('k per layer and versions', () => {
  const entry = (ami: number) => ({ silhouette: 0.3, seed_ari: null, agreement: {}, heldout: { label: { ami, kappa: ami, accuracy: ami } } })
  const VALIDATION = { format: 1, folds: { kind: 'families', n_folds: 5, weaker: false }, axes: { label: ['aquarium', 'vehicle'] }, seeds: 3,
    vote_neighbours: 15, layers: { 0: { 2: entry(0.2), 3: entry(0.5), 4: entry(0.3) }, 1: { 2: entry(0.1), 3: entry(0.2), 4: entry(0.6) } },
    provenance: { commit: 'c', dirty: false, job_id: 'j', seconds: 1, created_at: 't' } } as unknown as Validation
  const VALIDATED = { ...LENS, validation: { folds: VALIDATION.folds, best: null, created_at: 't' } } as LensSummary
  const k = (layer: number) => (screen.getByRole('spinbutton', { name: `k at L${layer}` }) as HTMLInputElement).value
  const changed = vi.fn()
  beforeEach(() => {
    changed.mockClear()
    vi.spyOn(apiClient, 'getLens').mockResolvedValue(DETAIL)
    vi.spyOn(apiClient, 'getLensValidation').mockResolvedValue(VALIDATION)
  })

  it("lists each layer's suggestions, takes a row of them, and cuts a new version with the k set", async () => {
    vi.spyOn(apiClient, 'newLensVersion').mockResolvedValue({ version: 'v2' } as never)
    show(<VersionsPanel session="s1" lens={LENS} disabled={false} onChanged={changed} />)
    const table = await screen.findByRole('table', { name: 'k per layer' })
    expect(within(table).getAllByRole('row').map(r => r.textContent)).toEqual(['layer01', 'elbow22', 'silhouette35', 'levels2 6–', 'k'])
    expect(screen.queryByRole('img')).toBeNull() // no profile until the lens is validated
    expect(button('Cut a new version with these k').disabled).toBe(true)
    await userEvent.click(button('levels'))
    expect([k(0), k(1)]).toEqual(['6', '5'])
    await userEvent.click(button('reset'))
    expect([k(0), k(1)]).toEqual(['5', '5'])
    await userEvent.click(button('silhouette'))
    await userEvent.click(button('Cut a new version with these k'))
    expect(apiClient.newLensVersion).toHaveBeenCalledWith('s1', 'tank-k5', { k_per_layer: [3, 5] })
    await waitFor(() => expect(changed).toHaveBeenCalled())
  })

  it("on a validated lens, a click on the k profile sets that layer's k, and the held-out best is a row", async () => {
    show(<VersionsPanel session="s1" lens={VALIDATED} disabled={false} onChanged={changed} />)
    await screen.findByRole('img', { name: /^The k profile/ })
    expect(screen.getByText("The k advisor's card")).toBeTruthy()
    await waitFor(() => expect(chart.click).toBeTruthy())
    chart.click?.({ value: [1, 2] }) // the second layer's cell at the third k scored
    await waitFor(() => expect(k(1)).toBe('4'))
    expect(k(0)).toBe('5')
    expect(button('Cut a new version with these k').disabled).toBe(false)
    chart.click?.({ value: 'not a cell' })
    await userEvent.click(button('held-out best'))
    expect([k(0), k(1)]).toEqual(['3', '4'])
  })

  it('saves the version with its keywords, and follows its reports; a changed k is cut first', async () => {
    vi.spyOn(apiClient, 'saveLensVersion').mockResolvedValue({ version: 'v1', analysis_job_id: 'j9' } as never)
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => ({ ...done(id), state: 'running' }))
    show(<VersionsPanel session="s1" lens={LENS} disabled={false} onChanged={changed} />)
    await screen.findByRole('table', { name: 'k per layer' })
    await userEvent.click(button('elbow'))
    expect(button('Save v1').disabled).toBe(true)
    await userEvent.click(button('reset'))
    await userEvent.type(screen.getByRole('textbox', { name: 'Keywords for the saved version' }), 'tank, polysemy')
    await userEvent.click(button('Save v1'))
    expect(apiClient.saveLensVersion).toHaveBeenCalledWith('s1', 'tank-k5', 'v1', ['tank', 'polysemy'])
    expect(await screen.findByText('Reports running')).toBeTruthy()
    expect(apiClient.getJob).toHaveBeenCalledWith('j9')
  })

  it('shows a visitor the k and its suggestions, with nothing to set', async () => {
    show(<VersionsPanel session="s1" lens={VALIDATED} disabled onChanged={changed} />)
    await screen.findByRole('img', { name: /^The k profile/ })
    expect((screen.getByRole('spinbutton', { name: 'k at L0' }) as HTMLInputElement).disabled).toBe(true)
    expect(button('elbow').disabled).toBe(true)
    expect(screen.queryByText(/^Click a cell/)).toBeNull()
    chart.click?.({ value: [1, 2] })
    expect(k(1)).toBe('5')
  })
})
