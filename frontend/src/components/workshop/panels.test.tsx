// @vitest-environment jsdom
// The workshop's own forms, each driven as a person would drive it and checked by what it sends.
// Charts are replaced, as jsdom draws none; what they draw is tested as pure modules
// (utils/kProfile.ts, utils/layerPreview.ts), and the whole room in the browser
// (docs/testing/walks/workshop.js).
import '../../test/dom'
import { useState, type ComponentProps, type ReactElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { ShellContext } from '../shell/shellContext'
import { MUTED, pointColor, type ColourSpec } from '../../color/scheme'
import { DEFAULT_VIEW, type UpdateView, type ViewState } from '../../hooks/useViewState'
import type { JobView, KSuggestion, LayerPreview, LensDetail, LensFlows, LensOptions, LensSummary, LensTrajectory,
  Validation } from '../../types/lens'
import { MARKS } from '../../utils/kProfile'
import type { LensFormStart } from '../../utils/lensForm'
import BuildPanel from './BuildPanel'
import GlancePanel from './GlancePanel'
import MassMeanPanel from './MassMeanPanel'
import TunePanel from './TunePanel'
import ValuesPanel from './ValuesPanel'
import VersionsPanel from './VersionsPanel'
import { METHODS, NODES_NO_TREE, answering } from '../../test/lenses'
import { TANK_DESIGNED_AXES, VALUES_METHODS } from '../../test/designedValues'

// A chart's click handler is kept, so a test can click a cell of the k profile; and what it was last
// given to draw, so a test can read the layers at a glance
type Clicked = { value: unknown; componentType?: string; seriesIndex?: number }
const chart = vi.hoisted(() => ({ click: null as null | ((params: Clicked) => void), option: null as unknown }))
vi.mock('echarts-gl', () => ({}))
vi.mock('../../hooks/useEChart', () => ({
  useEChart: (option: unknown, events: { onClick?: (params: Clicked) => void } = {}) => {
    if (events.onClick) chart.click = events.onClick
    chart.option = option
    return { current: null }
  },
}))
vi.mock('../../hooks/useElementSize', () => ({ useElementSize: () => ({ width: 1200, height: 0 }) })) // jsdom lays nothing out
vi.mock('../lenses/LensReport', () => ({ default: ({ label }: { label: string }) => <p>The {label}'s card</p> }))

const HOLDOUT = METHODS.holdout
const OPTIONS: LensOptions = {
  session_id: 's1', n_records: 600, target_words: { tank: 600 }, labels: { aquarium: 100, septic: 96, vehicle: 100 }, steps: {},
  sources: { residual_stream: [0, 1], attention_write: [1] }, default_items: 499, max_items: 4095,
  layers: [0, 1, 2, 3], category_fields: { scene: 40, register: 3 }, declared_holdout: null,
  designed_axes: { label: { aquarium: 100, septic: 96, vehicle: 100 } },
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

afterEach(() => { vi.restoreAllMocks(); chart.click = null; chart.option = null })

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
      session_id: 's1', layer: 2, k: 3, held_out: true, grouping: 'ward',
      settings: { reduction: 'umap', n_neighbors: 30, dimensions: 6, min_dist: 0.1, metric: 'euclidean' },
    }))
    expect(vi.mocked(apiClient.previewLayer).mock.calls[0][0]).not.toHaveProperty('grouping_neighbors')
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

  it('shows one reduction and one grouping at a time, each with what it is read for, and sends the chosen kind its own settings', async () => {
    show(<Form />)
    expect(screen.getByText('Who is near whom.')).toBeTruthy()
    expect(screen.getByText('A merge tree: every k is a cut of it.')).toBeTruthy()
    await retype(typed('Neighbours'), '30')
    await userEvent.click(screen.getByRole('radio', { name: 'PCA' }))
    expect(screen.queryByRole('slider', { name: 'Neighbours' })).toBeNull() // UMAP's settings leave the form
    expect(screen.queryByRole('radio', { name: 'cosine' })).toBeNull()
    expect(screen.getByText('The layer along its main directions of variance.')).toBeTruthy()
    expect(screen.queryByText('Who is near whom.')).toBeNull()
    expect(typed('Components').value).toBe('50')
    await retype(typed('Components'), '20')
    await userEvent.click(screen.getByRole('radio', { name: 'K-means' }))
    expect(screen.getByText('Round groups around their centres.')).toBeTruthy()
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k6-pca20-kmeans')
    await userEvent.click(button('Build'))
    const sent = vi.mocked(apiClient.buildLens).mock.calls[0][0]
    expect(sent).toMatchObject({ name: 'tank-k6-pca20-kmeans', reduction: 'pca', components: 20, grouping: 'kmeans', k: 6 })
    for (const key of ['n_neighbors', 'dimensions', 'min_dist', 'metric', 'grouping_neighbors']) expect(sent).not.toHaveProperty(key)
    // back on UMAP, its settings are as they were left
    await userEvent.click(screen.getByRole('radio', { name: 'UMAP' }))
    expect(typed('Neighbours').value).toBe('30')
  })

  it("offers a graph's neighbours with Spectral only, caps k at what a grouping without a tree keeps, and drops the tree's levels", async () => {
    show(<Form />)
    expect(screen.queryByRole('slider', { name: 'Graph' })).toBeNull()
    await retype(typed('k'), '30')
    await userEvent.click(button(/^Advanced/))
    await userEvent.click(screen.getByRole('radio', { name: 'by levels' }))
    await userEvent.click(screen.getByRole('radio', { name: 'Spectral' }))
    expect(screen.queryByRole('radio', { name: 'by levels' })).toBeNull()
    expect(screen.getByRole('radio', { name: 'k = 20 everywhere' }).getAttribute('aria-checked')).toBe('true')
    expect(typed('k').value).toBe('20')
    await retype(typed('Graph'), '30')
    await userEvent.click(button('Build'))
    expect(vi.mocked(apiClient.buildLens).mock.calls[0][0]).toMatchObject({
      reduction: 'umap', grouping: 'spectral', grouping_neighbors: 30, k: 20, name: 'tank-k20-n15-spectral' })
    await userEvent.click(screen.getByRole('radio', { name: 'Ward' }))
    expect(screen.queryByRole('slider', { name: 'Graph' })).toBeNull()
    expect(screen.getByRole('radio', { name: 'by levels' })).toBeTruthy()
  })

  it("draws the table's columns from the reduction in view", async () => {
    show(<Form />)
    await userEvent.click(button(/^Advanced/))
    await userEvent.click(screen.getByRole('switch', { name: 'Settings per layer' }))
    const heads = () => within(screen.getByRole('table', { name: 'Settings per layer' })).getAllByRole('columnheader').map(h => h.textContent)
    expect(heads()).toEqual(['layer', 'neighbours', 'dimensions', 'min dist', 'metric', 'k', 'from'])
    await userEvent.click(screen.getByRole('radio', { name: 'PCA' }))
    expect(screen.getByRole('switch', { name: 'Settings per layer' }).getAttribute('aria-checked')).toBe('false') // PCA has no table yet
    await userEvent.click(screen.getByRole('switch', { name: 'Settings per layer' }))
    expect(heads()).toEqual(['layer', 'components', 'k', 'from'])
    const cell = within(screen.getByRole('table', { name: 'Settings per layer' })).getByRole('spinbutton', { name: 'L1 components' }) as HTMLInputElement
    fireEvent.change(cell, { target: { value: '10' } })
    await userEvent.click(button('Build'))
    expect(vi.mocked(apiClient.buildLens).mock.calls[0][0]).toMatchObject({
      reduction: 'pca', per_layer: [{ components: 50 }, { components: 10 }, { components: 50 }, { components: 50 }],
      sources: ['form', 'table', 'form', 'form'] })
  })

  it('tries another approach on one layer without touching the form, and switches the form only when its preview is used', async () => {
    const preview = {
      layer: 2, settings: { reduction: 'pca', components: 20 }, grouping: 'kmeans', k: 4, n_items: 4,
      axes: { label: ['aquarium', 'vehicle'] }, share: 0.6, ks: [2, 3, 4],
      items: ['a', 'b', 'c', 'd'].map((id, i) => ({ probe_id: id, label: i % 2 ? 'vehicle' : 'aquarium', categories: {}, input_text: `the ${id} tank` })),
      points: [[0, 0, 0], [1, 1, 1], [2, 2, 2], [3, 3, 3]], nodes: [2, 0, 2, 1],
      in_sample: { ami: { label: { 2: 0.4, 3: 0.512, 4: 0.3 } }, silhouette: { 4: 0.337 } },
      test: { n_items: 100, weaker: true, kind: 'stratified' }, heldout: null, folds: null, holdout: HOLDOUT, seconds: 0.4,
    } as unknown as LayerPreview
    vi.spyOn(apiClient, 'previewLayer').mockResolvedValue({ job_id: 'p1', session_id: 's1', layer: 2 })
    vi.spyOn(apiClient, 'getPreview').mockResolvedValue(preview)
    show(<Form />)
    await userEvent.click(button(/^Preview a layer/))
    const beside = screen.getByRole('region', { name: 'Preview one layer' })
    await userEvent.click(within(beside).getByRole('radio', { name: 'PCA' }))
    await userEvent.click(within(beside).getByRole('radio', { name: 'K-means' }))
    expect(within(beside).queryByRole('slider', { name: 'Neighbours' })).toBeNull()
    await retype(typed('Components', beside), '20')
    await retype(typed('k', beside), '4')
    await userEvent.click(within(beside).getByRole('button', { name: 'Preview' }))
    const sent = vi.mocked(apiClient.previewLayer).mock.calls[0][0]
    expect(sent).toMatchObject({ layer: 2, k: 4, held_out: false, grouping: 'kmeans', settings: { reduction: 'pca', components: 20 } })
    expect(sent).not.toHaveProperty('grouping_neighbors')
    expect(await within(beside).findByText(/^L2: 4 items, PCA \(20 components\), K-means, k 4;/)).toBeTruthy()
    // the form is still on UMAP and Ward
    expect(screen.getAllByRole('radio', { name: 'UMAP' })[0].getAttribute('aria-checked')).toBe('true')
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k6-n15')
    await userEvent.click(within(beside).getByRole('button', { name: 'Use for L2, on PCA with K-means' }))
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('tank-k6-pca50-kmeans')
    const table = screen.getByRole('table', { name: 'Settings per layer' })
    expect((within(table).getByRole('spinbutton', { name: 'L2 components' }) as HTMLInputElement).value).toBe('20')
    expect(within(table).getAllByRole('row')[3].lastElementChild?.textContent).toBe('preview')
    await userEvent.click(button('Build'))
    expect(vi.mocked(apiClient.buildLens).mock.calls[0][0]).toMatchObject({
      reduction: 'pca', components: 50, grouping: 'kmeans', k_per_layer: [6, 6, 4, 6],
      per_layer: [{ components: 50 }, { components: 50 }, { components: 20 }, { components: 50 }] })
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

// The tank capture's designed axes as the backend lists them, and one more with a value too rare to fit
describe('the form for designed values', () => {
  const TANK: LensOptions = { ...OPTIONS, designed_axes: { ...TANK_DESIGNED_AXES, tone: { common: 480, odd: 15, rare: 4 } } }
  const form = () => screen.getByRole('group', { name: 'Build a lens of designed values' })
  const chip = (name: RegExp) => within(form()).getByRole('button', { name })

  it("starts on the label with every value and mass-mean, and sends the axis under a name that follows it", async () => {
    const built = vi.fn()
    vi.spyOn(apiClient, 'buildDesignedValues').mockResolvedValue({ job_id: 'j3' })
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id, { name: 'label-mass-mean-p1' }))
    show(<ValuesPanel session="s1" options={TANK} limits={VALUES_METHODS} takenNames={[]} disabled={false} onBuilt={built} />)
    expect((screen.getByLabelText('Axis') as HTMLSelectElement).value).toBe('label')
    expect(within(screen.getByLabelText('Axis')).getAllByRole('option').map(o => o.textContent))
      .toEqual(['label (5 values)', 'register (3 values)', 'structure (2 values)', 'tone (3 values)'])
    expect(screen.getByText('499 items of 5 values')).toBeTruthy()
    expect((screen.getByLabelText('Name') as HTMLInputElement).value).toBe('label-mass-mean-p1')
    await userEvent.click(button('Build'))
    expect(apiClient.buildDesignedValues).toHaveBeenCalledWith({ session_id: 's1', name: 'label-mass-mean-p1', axis: 'label',
      method: 'mass_mean', values: null, token_position: 1, created_by: 'app' })
    await waitFor(() => expect(built).toHaveBeenCalledWith('label-mass-mean-p1'))
  })

  it('sends the chosen values and method, and will not build on fewer than two values', async () => {
    vi.spyOn(apiClient, 'buildDesignedValues').mockResolvedValue({ job_id: 'j4' })
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id, { name: 'label-logistic-p1' }))
    show(<ValuesPanel session="s1" options={TANK} limits={VALUES_METHODS} takenNames={[]} disabled={false} onBuilt={() => {}} />)
    await userEvent.click(screen.getByRole('radio', { name: 'Logistic regression' }))
    for (const value of [/^clothing \(100\)/, /^septic \(100\)/, /^vehicle \(100\)/]) await userEvent.click(chip(value))
    expect(screen.getByText('199 items of 2 values')).toBeTruthy()
    await userEvent.click(chip(/^scuba \(99\)/))
    expect(screen.getByText('Choose 2 values or more of label.')).toBeTruthy()
    expect(button('Build').disabled).toBe(true)
    await userEvent.click(chip(/^scuba \(99\)/))
    await userEvent.click(button('Build'))
    expect(apiClient.buildDesignedValues).toHaveBeenCalledWith({ session_id: 's1', name: 'label-logistic-p1', axis: 'label',
      method: 'logistic', values: ['aquarium', 'scuba'], token_position: 1, created_by: 'app' })
  })

  it("starts another axis from the values of it that can be fitted, and says which were left out", async () => {
    show(<ValuesPanel session="s1" options={TANK} limits={VALUES_METHODS} takenNames={['tone-mass-mean-p1']} disabled={false} onBuilt={() => {}} />)
    await userEvent.selectOptions(screen.getByLabelText('Axis'), 'tone')
    expect(screen.getByText('495 items of 2 values')).toBeTruthy()
    expect(screen.getByText('Left out, with fewer than 10 items: rare (4).')).toBeTruthy()
    expect(within(form()).queryByRole('button', { name: /^rare/ })).toBeNull()
    expect(screen.getByText('Name: a lens of this name exists.')).toBeTruthy() // the suggested name is taken
    expect(button('Build').disabled).toBe(true)
  })

  it('is switched off for a visitor', () => {
    show(<ValuesPanel session="s1" options={TANK} limits={VALUES_METHODS} takenNames={[]} disabled onBuilt={() => {}} />)
    expect(button('Build').disabled).toBe(true)
    expect((screen.getByLabelText('Axis') as HTMLSelectElement).disabled).toBe(true)
  })
})

const LENS = answering({ name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, current: 'v1', state: 'draft', versions: ['v1'],
  settings: { n_neighbors: 15, dimensions: 6, min_dist: 0.1, metric: 'euclidean' }, k_per_layer: [5, 5],
  holdout: { ...HOLDOUT, family_field: 'scene' } }) as unknown as LensSummary
const PCA_LENS = answering({ ...LENS, name: 'tank-pca', kind: 'pca', settings: { reduction: 'pca', components: 20, grouping: 'kmeans' },
  answers: NODES_NO_TREE }) as LensSummary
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

  it("searches a PCA lens over PCA's own setting, and says its grouping is kept", async () => {
    vi.spyOn(apiClient, 'getLens').mockResolvedValue(DETAIL)
    vi.spyOn(apiClient, 'tuneLens').mockResolvedValue({ job_id: 'j3', session_id: 's1', source: 'tank-pca', name: 'tank-pca-tuned' })
    vi.spyOn(apiClient, 'getJob').mockImplementation(async id => done(id))
    show(<TunePanel session="s1" lens={PCA_LENS} methods={METHODS} takenNames={[]} disabled={false} onTuned={() => {}} />)
    expect(screen.getByText("Searches PCA's components and k at every layer; the lens keeps its grouping (K-means).")).toBeTruthy()
    expect(screen.getByText(/^4 settings × 2 layers × 5 folds × 5 test draws/)).toBeTruthy()
    await userEvent.click(button(/^Advanced/))
    expect(screen.queryByRole('group', { name: 'Neighbours' })).toBeNull()
    expect(screen.queryByRole('group', { name: 'Metrics' })).toBeNull()
    await userEvent.click(within(screen.getByRole('group', { name: 'Components' })).getByRole('button', { name: '100' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Add a components value' }), '30{Enter}')
    await userEvent.click(button('Tune'))
    expect(vi.mocked(apiClient.tuneLens).mock.calls[0][2].grid).toEqual({ components: [10, 20, 30, 50] })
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
    expect((chart.option as { legend: { data: string[] } }).legend.data).toContain(MARKS.levels)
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

  it("leaves the tree's levels out for a lens whose grouping has no tree, and offers no k above what it kept", async () => {
    vi.spyOn(apiClient, 'newLensVersion').mockResolvedValue({ version: 'v2' } as never)
    show(<VersionsPanel session="s1" lens={{ ...PCA_LENS, validation: VALIDATED.validation }} disabled={false} onChanged={changed} />)
    const table = await screen.findByRole('table', { name: 'k per layer' })
    await screen.findByRole('img', { name: /^The k profile/ })
    expect(within(table).getAllByRole('row').map(r => r.firstElementChild?.textContent)).toEqual(['layer', 'elbow', 'silhouette', 'held-out best', 'k'])
    expect(screen.queryByRole('button', { name: 'levels' })).toBeNull()
    expect(screen.getByText("This lens's grouping has no tree: it kept its groups for k up to 20, and has no levels to suggest.")).toBeTruthy()
    expect((chart.option as { legend: { data: string[] } }).legend.data).not.toContain(MARKS.levels)
    const box = screen.getByRole('spinbutton', { name: 'k at L0' }) as HTMLInputElement
    expect(box.max).toBe('20')
    await userEvent.clear(box)
    await userEvent.type(box, '35')
    expect(k(0)).toBe('20')
    await userEvent.click(button('Cut a new version with these k'))
    expect(apiClient.newLensVersion).toHaveBeenCalledWith('s1', 'tank-pca', { k_per_layer: [20, 5] })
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

describe('the layers at a glance', () => {
  // Three items over two layers: at L0 two nodes, one of them mixed; at L1 each value has its own node
  const item = (id: string, label: string, register: string) => ({ probe_id: id, label, categories: { register }, step: null, target_word: 'tank' })
  const TRAJECTORY: LensTrajectory = {
    lens: 'tank-k5', legacy: false, fit: 'lens', layers: [0, 1], share: [0.9, 1],
    items: [item('a', 'aquarium', 'formal'), item('b', 'vehicle', 'casual'), item('c', 'vehicle', 'formal')],
    points: [[[0, 0, 0], [1, 0, 0]], [[4, 1, 0], [0, 3, 1]], [[2, -1, 3], [5, 5, 0]]],
  }
  const node = (layer: number, index: number, label: Record<string, number>) =>
    ({ id: `L${layer}C${index}`, layer, index, count: 0, weight: 1, counts: { label } })
  const FLOWS = {
    kind: 'cluster', layers: [0, 1], axes: { label: ['aquarium', 'vehicle'], register: ['formal', 'casual'] }, links: [], output: null, recipe: {},
    nodes: [node(0, 0, { aquarium: 1, vehicle: 1 }), node(0, 1, { vehicle: 1 }), node(1, 0, { aquarium: 1 }), node(1, 1, { vehicle: 2 })],
    assignments: { a: { 0: 0, 1: 0 }, b: { 0: 0, 1: 1 }, c: { 0: 1, 1: 1 } },
  } as unknown as LensFlows
  const LENS = answering({ name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', current: 'v1', k_per_layer: [2, 2] }) as LensSummary
  const LABEL: ColourSpec = { axis: 'label', values: ['aquarium', 'vehicle'], gradient: 'red-blue' }
  const seen: ViewState[] = []
  const observed = vi.fn()
  // Validated on both axes, at the k the version has (2) and at one it does not
  const scored = (label: number, register: number) => ({ heldout: { label: { kappa: label }, register: { kappa: register } } })
  const VALIDATION = { axes: { label: ['aquarium', 'vehicle'], register: ['formal', 'casual'] },
    layers: { 0: { 2: scored(0.4, -0.02), 3: scored(0.9, 0.9) }, 1: { 2: scored(1, 0.25) } } } as unknown as Validation
  const VALIDATED = { ...LENS, validation: { folds: {}, best: null, created_at: 't' } } as unknown as LensSummary

  function Panel({ visitor = false, lens = LENS }: { visitor?: boolean; lens?: LensSummary }) {
    const [view, setView] = useState<ViewState>({ ...DEFAULT_VIEW, session: 's1', lens: 'tank-k5' })
    seen.push(view)
    const update: UpdateView = patch => setView(now => ({ ...now, ...(typeof patch === 'function' ? patch(now) : patch) }))
    return <GlancePanel session="s1" lens={lens} view={view} update={update} disabled={visitor} onObserve={observed} />
  }
  type Drawn = { series: { name: string; data: number[][]; itemStyle: { color: (p: unknown) => string } }[]; title: { text: string }[] }
  const drawn = () => chart.option as Drawn
  // each layer's colours in the items' order, whatever order the points are drawn in
  const coloursAt = (li: number) => {
    const { data, itemStyle } = drawn().series[li]
    return [0, 1, 2].map(i => itemStyle.color({ value: data.find(point => point[2] === i) }))
  }
  const plots = () => screen.getByRole('img', { name: /^The layers at a glance/ })

  const scores = () => drawn().title.map(title => title.text).filter(text => text.startsWith('held out'))

  beforeEach(() => {
    seen.length = 0
    observed.mockClear()
    vi.spyOn(apiClient, 'getLensFlows').mockResolvedValue(FLOWS)
    vi.spyOn(apiClient, 'getLensTrajectory').mockResolvedValue(TRAJECTORY)
    vi.spyOn(apiClient, 'getLensValidation').mockResolvedValue(VALIDATION)
  })

  it("draws a plot per layer from the 3-D view's points, each point in its node's colour, or in its own", async () => {
    show(<Panel />)
    await waitFor(() => expect(chart.option).not.toBeNull())
    expect(apiClient.getLensTrajectory).toHaveBeenCalledWith('s1', 'tank-k5', false, undefined)
    expect(apiClient.getLensFlows).toHaveBeenCalledWith('s1', 'tank-k5', false, [], '')
    expect(drawn().series.map(series => series.name)).toEqual(['L0', 'L1'])
    expect(drawn().title.map(title => title.text)).toEqual(['L0 · k 2', '90%', 'L1 · k 2', '100%'])
    const [red, blue] = [pointColor({ label: 'aquarium' }, LABEL), pointColor({ label: 'vehicle' }, LABEL)]
    // by node: at L0 the first two share a mixed node; at L1 each value has a node of its own
    expect(coloursAt(0)[0]).toBe(coloursAt(0)[1])
    expect([red, blue]).not.toContain(coloursAt(0)[0])
    expect(coloursAt(0)[2]).toBe(blue)
    expect(coloursAt(1)).toEqual([red, blue, blue])
    expect(plots().getAttribute('aria-label')).toMatch(/of tank-k5, coloured by node$/)

    await userEvent.click(screen.getByRole('radio', { name: 'item' }))
    await waitFor(() => expect(coloursAt(0)).toEqual([red, blue, blue]))
    expect(coloursAt(1)).toEqual([red, blue, blue])
    expect(plots().getAttribute('aria-label')).toMatch(/coloured by label$/)
    expect(screen.getByText(/Each layer on its own two main directions/)).toBeTruthy()
  })

  it('writes the colour axis it is given to the address, and shows one value alone from the legend', async () => {
    show(<Panel />)
    const axis = await screen.findByRole('combobox', { name: /Axis/ })
    await waitFor(() => expect(within(axis).getAllByRole('option').map(o => o.textContent)).toEqual(['label', 'register']))
    await userEvent.click(screen.getByRole('radio', { name: 'item' }))
    await userEvent.selectOptions(axis, 'register')
    await waitFor(() => expect(seen[seen.length - 1].color).toBe('register'))
    await waitFor(() => expect(plots().getAttribute('aria-label')).toMatch(/coloured by register$/))
    expect(coloursAt(0)[0]).toBe(coloursAt(0)[2]) // the two formal items
    expect(coloursAt(0)[0]).not.toBe(coloursAt(0)[1])

    await userEvent.click(screen.getByRole('button', { name: /casual/ }))
    await waitFor(() => expect(seen[seen.length - 1].only).toBe('casual'))
    await waitFor(() => expect(coloursAt(0)[0]).toBe(MUTED))
    expect(coloursAt(0)[1]).not.toBe(MUTED)
    expect(drawn().series[0].data.map(point => point[2])).toEqual([0, 2, 1]) // the muted ones are drawn under
  })

  it('lets a visitor look: node or item, with the axis and the legend as the address has them', async () => {
    show(<Panel visitor />)
    const axis = await screen.findByRole('combobox', { name: /Axis/ }) as HTMLSelectElement
    await waitFor(() => expect(chart.option).not.toBeNull())
    expect(axis.disabled).toBe(true)
    expect(screen.getByText('vehicle')).toBeTruthy() // the legend still says what the colours are
    expect(screen.queryByRole('button', { name: /vehicle/ })).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: 'item' }))
    await waitFor(() => expect(plots().getAttribute('aria-label')).toMatch(/coloured by label$/))
  })

  it("writes each layer's held-out score under its plot on a validated lens, on the colour axis", async () => {
    show(<Panel lens={VALIDATED} />)
    await waitFor(() => expect(scores()).toEqual(['held out κ 0.40', 'held out κ 1.00']))
    expect(apiClient.getLensValidation).toHaveBeenCalledWith('s1', 'tank-k5')
    expect(screen.getByText(/Under each plot: how well the layer's nodes match label on held-out items/)).toBeTruthy()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /Axis/ }), 'register')
    await waitFor(() => expect(scores()).toEqual(['held out κ −0.02', 'held out κ 0.25']))
    expect(screen.getByText(/match register on held-out items/)).toBeTruthy()
  })

  it('asks for no validation and writes no score for a lens that is not validated', async () => {
    show(<Panel />)
    await waitFor(() => expect(chart.option).not.toBeNull())
    expect(apiClient.getLensValidation).not.toHaveBeenCalled()
    expect(scores()).toEqual([])
    expect(screen.queryByText(/Under each plot/)).toBeNull()
  })

  it('draws the plots without scores when the validation cannot be read', async () => {
    vi.spyOn(apiClient, 'getLensValidation').mockRejectedValue(new Error('gone'))
    show(<Panel lens={VALIDATED} />)
    await waitFor(() => expect(drawn()?.series).toHaveLength(2))
    expect(scores()).toEqual([])
    expect(screen.queryByText('gone')).toBeNull()
  })

  it("opens the observatory at a clicked point's node, the layer before it first in view", async () => {
    show(<Panel />)
    await waitFor(() => expect(chart.option).not.toBeNull())
    expect(screen.getByText(/A click on a point opens the lens in the observatory/)).toBeTruthy()
    chart.click?.({ componentType: 'series', seriesIndex: 1, value: [0, 0, 1] }) // item b at L1, in node 1
    expect(observed).toHaveBeenCalledWith({ layer: 0, sel: 'L1C1' })
    chart.click?.({ componentType: 'title', value: undefined }) // a plot's name is not a point
    expect(observed).toHaveBeenCalledTimes(1)
  })

  it("does nothing on a visitor's click, and does not offer it", async () => {
    show(<Panel visitor />)
    await waitFor(() => expect(chart.option).not.toBeNull())
    chart.click?.({ componentType: 'series', seriesIndex: 1, value: [0, 0, 1] })
    expect(observed).not.toHaveBeenCalled()
    expect(screen.queryByText(/A click on a point/)).toBeNull()
    expect((drawn().series as unknown as { cursor: string }[]).map(s => s.cursor)).toEqual(['default', 'default'])
  })

  it("says so when the lens's points can't be read, and draws nothing", async () => {
    vi.spyOn(apiClient, 'getLensTrajectory').mockRejectedValue(new Error('no points for this lens'))
    show(<Panel />)
    expect(await screen.findByText('no points for this lens')).toBeTruthy()
    expect(chart.option).toBeNull()
    expect((screen.getByRole('button', { name: /Export/ }) as HTMLButtonElement).disabled).toBe(true)
  })
})
