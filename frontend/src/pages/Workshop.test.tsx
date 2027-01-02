// @vitest-environment jsdom
// The lens workshop's page: its list, its bench and what the address holds. The room's forms and
// Build's components (the charts, the badges) are replaced by lines that say what they were given:
// they are tested where they live (the forms in components/workshop/panels.test.tsx), and the whole
// room in the browser (docs/testing/walks/workshop.js).
import '../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient, frameClient } from '../api/client'
import JumpBox from '../components/shell/JumpBox'
import type { ShellContext } from '../components/shell/shellContext'
import type { InstituteLayout, InstituteRoom } from '../types/institute'
import type { LensMethods, LensOptions, LensSummary } from '../types/lens'
import RoomPage from './RoomPage'
import { answering } from '../test/lenses'
import { VALUES_LENS, VALUES_METHODS } from '../test/designedValues'

type Given = { lens: LensSummary; disabled?: boolean }
const looking = (disabled?: boolean) => (disabled ? ', only looking' : '')
vi.mock('../components/observatory/ReadingView', () => ({ default: ({ view }: { view: { lens: string } }) => <p>Reading {view.lens}</p> }))
vi.mock('../components/analysis/SchemaSummary', () => ({ default: ({ schema }: { schema?: { name: string } }) => <p>Summary of {schema?.name}</p> }))
interface BuildGiven {
  start: { from: string } | null; disabled: boolean; previewing: boolean
  onBuilt: (name: string) => void; onClearStart: () => void; onPreviewing: (on: boolean) => void
}
vi.mock('../components/workshop/BuildPanel', () => ({
  default: ({ start, disabled, previewing, onBuilt, onClearStart, onPreviewing }: BuildGiven) => (
    <div>
      <p>Build form{start ? ` from ${start.from}` : ''}{looking(disabled)}{previewing ? ', previewing a layer' : ''}</p>
      <button onClick={() => onBuilt('tank-new')}>finish the build</button>
      <button onClick={() => onPreviewing(!previewing)}>preview a layer</button>
      {start && <button onClick={onClearStart}>a new lens instead</button>}
    </div>
  ),
}))
vi.mock('../components/workshop/MassMeanPanel', () => ({
  default: ({ disabled, onBuilt }: { disabled: boolean; onBuilt: (name: string) => void }) => (
    <div><p>Mass-mean form{looking(disabled)}</p><button onClick={() => onBuilt('harm-axis')}>finish the axis</button></div>
  ),
}))
vi.mock('../components/workshop/ValuesPanel', () => ({
  default: ({ disabled, onBuilt }: { disabled: boolean; onBuilt: (name: string) => void }) => (
    <div><p>Designed-values form{looking(disabled)}</p><button onClick={() => onBuilt('walk-values-logistic')}>finish the values</button></div>
  ),
}))
vi.mock('../components/lenses/ValuesResults', () => ({ default: ({ lens }: Given) => <p>Values scores of {lens.name}</p> }))
vi.mock('../components/lenses/ValuesReadings', () => ({ default: ({ lens }: Given) => <p>Values readings of {lens.name}</p> }))
vi.mock('../components/lenses/LensBadges', () => ({ default: ({ lens, disabled }: Given) => <p>Badges of {lens.name}{looking(disabled)}</p> }))
vi.mock('../components/workshop/GlancePanel', () => ({
  default: ({ lens, view, disabled, onObserve }: Given & { view: { color: string }; onObserve: (at: { layer: number; sel: string }) => void }) => (
    <div><p>Flat plots of {lens.name}, coloured on {view.color}{looking(disabled)}</p>
      <button onClick={() => onObserve({ layer: 11, sel: 'L12C3' })}>click a point at L12</button></div>
  ),
}))
vi.mock('../components/lenses/LensValidation', () => ({ default: ({ lens }: Given) => <p>Validation charts of {lens.name}</p> }))
vi.mock('../components/workshop/VersionsPanel', () => ({ default: ({ lens, disabled }: Given) => <p>Versions of {lens.name}{looking(disabled)}</p> }))
vi.mock('../components/workshop/TunePanel', () => ({
  default: ({ lens, disabled, onTuned }: Given & { onTuned: (name: string) => void }) => (
    <div><p>Tune form of {lens.name}{looking(disabled)}</p><button onClick={() => onTuned(`${lens.name}-tuned`)}>finish the tuning</button></div>
  ),
}))
vi.mock('../components/lenses/LensTuning', () => ({ default: ({ lens }: Given) => <p>Search behind {lens.name}</p> }))
vi.mock('../components/lenses/LensAxes', () => ({ default: ({ lens, disabled }: Given) => <p>Axes of {lens.name}{looking(disabled)}</p> }))
vi.mock('../components/lenses/LensReport', () => ({ default: ({ lens, disabled }: { lens: string; disabled: boolean }) => <p>Report on {lens}{looking(disabled)}</p> }))
vi.mock('../components/lenses/LensCompare', () => ({ default: ({ lenses }: { lenses: LensSummary[] }) => <p>Comparison among {lenses.length} lenses</p> }))
vi.mock('../components/lenses/AnalystStatus', () => ({ default: ({ lens, disabled }: { lens: string | null; disabled: boolean }) => <p>Analysts on {lens ?? 'no lens'}{looking(disabled)}</p> }))
vi.mock('../components/lenses/MassMeanResults', () => ({ default: ({ lens }: Given) => <p>Axis scores of {lens.name}</p> }))
vi.mock('../components/lenses/MassMeanReadings', () => ({ default: ({ lens }: Given) => <p>Axis readings of {lens.name}</p> }))
vi.mock('../components/lenses/MassMeanDetails', () => ({ default: ({ lens, disabled }: Given) => <p>Axis details of {lens.name}{looking(disabled)}</p> }))

const room = (id: string, name: string, extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name, area: [0, 0, 0, 0], summary: `What the ${name.toLowerCase()} is for.`, opens: null, department: null, corridor: false,
  description: '', notes: [], stairs: null, preset: null, ...extra,
})
const LAYOUT: InstituteLayout = {
  version: 2, title: 'A small institute', about: '', grid: { columns: [1], rows: [1] }, departments: [], entrance: 'entrance_hall',
  rooms: [room('entrance_hall', 'Entrance hall', { opens: 'entrance' }), room('observatory', 'Observatory', { opens: 'observatory' }),
    room('lens_workshop', 'Lens workshop', { opens: 'workshop' })],
  doors: [],
}
const SHELL = {
  room: null, events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: { layout: LAYOUT, problems: [], error: null }, failed: '' },
  roster: { report: null, failed: '' }, labs: { presets: {}, failed: {} }, foldTerminal: () => {},
} as unknown as ShellContext
const VISITOR = { ...SHELL, room: { role: 'visitor' } } as unknown as ShellContext

const folds = { kind: 'stratified, identical texts kept together', n_folds: 5, weaker: true }
const lens = (name: string, extra: Partial<LensSummary> = {}): LensSummary => answering({
  name, kind: 'umap', legacy: false, session_id: 's1', n_items: 499, settings: { n_neighbors: 15, dimensions: 6 }, current: 'v1',
  state: 'draft', versions: ['v1'], k_per_layer: [5, 5], ...extra,
}) as LensSummary
const LENSES = [
  lens('tank-k5', { state: 'saved', validation: { folds, best: { layer: 13, k: 5, accuracy: 0.7, kappa: 0.62, worst_fold: 0.5 }, created_at: 't' } }),
  lens('tank-k5-tuned', { tuning: { source: 'tank-k5', target_axis: 'label', layer: 12, k: 6, test: { ami: 0.55 }, test_items: 100, weaker: true } as unknown as LensSummary['tuning'] }),
  lens('tank-k6'),
  lens('harm-axis', { kind: 'mass_mean', contrast: { label_a: 'harmless', label_b: 'harmful' },
    validation: { folds, best: { layer: 9, accuracy: 0.912, kappa: 0.82, worst_fold: 0.8 }, created_at: 't' } }),
  lens('old_k6', { legacy: true }),
]
const OPTIONS = { session_id: 's1', labels: { aquarium: 250, vehicle: 249 }, sources: { residual_stream: [1] }, layers: [0, 1],
  target_words: { tank: 499 }, category_fields: {}, declared_holdout: null, default_items: 499, max_items: 4095, n_records: 499, steps: {},
  designed_axes: { label: { aquarium: 250, vehicle: 249 } } } as LensOptions
const METHODS = { metrics: ['euclidean'], defaults: {}, k_auto: [], groupings: [], reductions: [], holdout: {},
  designed_values: VALUES_METHODS } as unknown as LensMethods

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}
// The view's setter reads the real address when it is called, so the page is rendered at one
function renderAt(path: string, shell: ShellContext = SHELL) {
  window.history.pushState({}, '', path)
  return render(
    <BrowserRouter>
      <JumpBox layout={LAYOUT} />
      <Where />
      <Routes>
        <Route path="/" element={<Outlet context={shell} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
        </Route>
      </Routes>
    </BrowserRouter>,
  )
}
const where = () => screen.getByTestId('where').textContent ?? ''
const query = () => new URLSearchParams(where().split('?')[1] ?? '')
// A section's title line (it says whether it is open), and what it reads without its fold mark
const panel = (name: RegExp) => screen.getAllByRole('button', { name }).find(b => b.hasAttribute('aria-expanded'))!
const titles = (buttons: HTMLElement[]) => buttons.map(b => (b.textContent ?? '').replace('▸', ''))
// A button that is not a title line: the two over the list share their names with the panels they open
const button = (name: string) => screen.getAllByRole('button', { name }).find(b => !b.hasAttribute('aria-expanded'))!
const WORKSHOP = '/rooms/lens_workshop'
// Typing into the jump box. Without a layout engine every box sits at the page's corner, so a pointer
// press anywhere lands on the list's divider, which takes it; the keys are sent to the focused box.
const typeInto = async (box: HTMLElement, keys: string) => { box.focus(); await userEvent.keyboard(keys) }

beforeEach(() => {
  vi.spyOn(apiClient, 'listLenses').mockResolvedValue(LENSES)
  vi.spyOn(frameClient, 'listLenses').mockResolvedValue(LENSES) // the jump box's own asking, in the frame
  vi.spyOn(apiClient, 'getLensOptions').mockResolvedValue(OPTIONS)
  vi.spyOn(apiClient, 'getLensMethods').mockResolvedValue(METHODS)
})
afterEach(() => { vi.restoreAllMocks(); window.history.pushState({}, '', '/') })

describe('the lens workshop', () => {
  it('asks for a capture, then lists its lenses by approach, each with where it stands', async () => {
    const { unmount } = renderAt(WORKSHOP)
    expect(screen.getByText(/Choose a capture in the top bar/)).toBeTruthy()
    unmount()
    renderAt(`${WORKSHOP}?session=s1`)
    const list = await screen.findByRole('navigation', { name: "The capture's lenses" })
    expect(within(list).getAllByRole('heading').map(h => h.textContent)).toEqual(['Lenses with nodes (3)', 'Mass-mean axes (1)', 'Legacy schemas (1)'])
    expect(within(list).getByRole('button', { name: /tank-k5\s*UMAP, Ward\s*v1 saved · κ 0.62 at L13/ })).toBeTruthy()
    expect(within(list).getByRole('button', { name: /tank-k5-tuned\s*UMAP, Ward\s*v1 draft · not validated · tuned/ })).toBeTruthy()
    expect(within(list).getByRole('button', { name: /harm-axis harmless − \/ harmful \+ · accuracy 0.91 at L9/ })).toBeTruthy()
    expect(within(list).getByRole('button', { name: /old_k6 499 items/ })).toBeTruthy()
    expect(screen.getByText('Choose a lens in the list to see where it stands.')).toBeTruthy()
    expect(screen.getByText('Analysts on tank-k5')).toBeTruthy() // the first lens with nodes, until one is chosen
  })

  it('puts the chosen lens on the bench and in the address; each section says where the lens stands while folded', async () => {
    renderAt(`${WORKSHOP}?session=s1`)
    await userEvent.click(await screen.findByRole('button', { name: /^tank-k5\s*UMAP, Ward\s*v1 saved/ }))
    await waitFor(() => expect(query().get('lens')).toBe('tank-k5'))
    expect(query().get('session')).toBe('s1') // the rest of the view stays
    const bench = await screen.findByRole('region', { name: 'The lens tank-k5' })
    expect(within(bench).getByText('Summary of tank-k5')).toBeTruthy()
    expect(within(bench).getByText('Badges of tank-k5')).toBeTruthy()
    expect(within(bench).getByText(/v1 saved · 1 version\(s\)/)).toBeTruthy()
    expect(titles(within(bench).getAllByRole('button', { expanded: false }))).toEqual([
      'Layers at a glance2 flat plots', 'Validationκ 0.62 at L13 (k 5) · weaker folds', 'k per layer and versionsv1 saved · 1 version', 'Tune', 'Axesnot run', 'Report'])
    expect(screen.getByRole('button', { name: /^tank-k5\s*UMAP, Ward\s*v1 saved/ }).getAttribute('aria-current')).toBe('true')
    expect(screen.queryByText('Validation charts of tank-k5')).toBeNull() // a folded section isn't drawn
  })

  it('opens the panels the address names, and writes the address when one is opened or folded', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=validation+versions`)
    expect(await screen.findByText('Validation charts of tank-k5')).toBeTruthy()
    expect(screen.getByText('Versions of tank-k5')).toBeTruthy()
    expect(screen.queryByText('Axes of tank-k5')).toBeNull()
    await userEvent.click(panel(/^Axes/))
    expect(await screen.findByText('Axes of tank-k5')).toBeTruthy()
    expect(query().get('open')).toBe('validation versions axes')
    await userEvent.click(panel(/^Validation/))
    await waitFor(() => expect(screen.queryByText('Validation charts of tank-k5')).toBeNull())
    expect(query().get('open')).toBe('versions axes')
    await userEvent.click(screen.getByRole('button', { name: /^tank-k6/ })) // another lens: the same sections stay open
    expect(await screen.findByText('Versions of tank-k6')).toBeTruthy()
    expect(query().get('open')).toBe('versions axes')
  })

  it("draws a lens with nodes its layers at a glance, on the address's colour axis; no other approach has them", async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&color=register&open=layers`)
    expect(await screen.findByText('Flat plots of tank-k5, coloured on register')).toBeTruthy()
    expect(titles([panel(/^Layers at a glance/)])).toEqual(['Layers at a glance2 flat plots'])
    await userEvent.click(screen.getByRole('button', { name: /^harm-axis/ }))
    const axis = await screen.findByRole('region', { name: 'The lens harm-axis' })
    expect(within(axis).queryByRole('button', { name: /^Layers at a glance/ })).toBeNull()
    expect(query().get('open')).toBe('layers') // still open for the next lens with nodes
    await userEvent.click(screen.getByRole('button', { name: /^tank-k6/ }))
    expect(await screen.findByText('Flat plots of tank-k6, coloured on register')).toBeTruthy()
  })

  it("shows a tuned lens its search, a lens that isn't validated a line in place of charts", async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5-tuned&open=validation+tuning`)
    expect(await screen.findByText('Search behind tank-k5-tuned')).toBeTruthy()
    expect(titles([panel(/^Tuning/), panel(/^Validation/)])).toEqual(['Tuningtest AMI 0.55 at L12 (k 6)', 'Validationnot validated'])
    expect(screen.getByText(/Not validated yet/)).toBeTruthy()
    expect(screen.queryByText('Validation charts of tank-k5-tuned')).toBeNull()
  })

  it('gives a mass-mean lens its results, and a legacy schema no sections', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=harm-axis&open=results`)
    const axis = await screen.findByRole('region', { name: 'The lens harm-axis' })
    expect(within(axis).getByText(/mass-mean: harmless at −1, harmful at \+1/)).toBeTruthy()
    expect(titles(within(axis).getAllByRole('button', { expanded: true }))).toEqual(['Resultsaccuracy 0.912 at L9 · weaker folds'])
    for (const part of ['Axis scores', 'Axis readings', 'Axis details']) expect(within(axis).getByText(`${part} of harm-axis`)).toBeTruthy()
    expect(within(axis).queryByRole('button', { name: 'Open in the observatory' })).toBeNull() // no nodes to read across layers
    expect(within(axis).queryByRole('button', { name: 'Rebuild with…' })).toBeNull()
    expect(screen.getByText('Analysts on tank-k5')).toBeTruthy() // the analysts' line stays on a lens with nodes

    await userEvent.click(screen.getByRole('button', { name: /^old_k6/ }))
    const legacy = await screen.findByRole('region', { name: 'The lens old_k6' })
    expect(query().get('legacy')).toBe('1')
    expect(within(legacy).getByText(/legacy schema · 499 items/)).toBeTruthy()
    expect(within(legacy).queryAllByRole('button', { expanded: false })).toEqual([])
    expect(within(legacy).getByRole('button', { name: 'Open in the observatory' })).toBeTruthy()
  })

  it('shows one approach to a new lens at a time, opened from the button over the list', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5`)
    await screen.findByRole('region', { name: 'The lens tank-k5' })
    expect(screen.queryByText('Build form')).toBeNull()
    await userEvent.click(button('New lens'))
    expect(await screen.findByText('Build form')).toBeTruthy()
    expect(query().get('open')).toBe('build')
    await userEvent.click(screen.getByRole('radio', { name: 'One mass-mean axis' }))
    expect(await screen.findByText('Mass-mean form')).toBeTruthy()
    expect(screen.queryByText('Build form')).toBeNull()
    expect(query().get('open')).toBe('massmean')
    await userEvent.click(button('Compare'))
    expect(await screen.findByText('Comparison among 5 lenses')).toBeTruthy()
    expect(query().get('open')).toBe('massmean compare')
    await userEvent.click(panel(/^New lens/))
    await waitFor(() => expect(screen.queryByText('Mass-mean form')).toBeNull())
    expect(query().get('open')).toBe('compare')
  })

  it('offers designed values as a third approach, and says so when no axis of the capture can be fitted', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=build+preview`)
    await userEvent.click(await screen.findByRole('radio', { name: 'Designed values' }))
    expect(await screen.findByText('Designed-values form')).toBeTruthy()
    expect(screen.queryByText(/^Build form/)).toBeNull()
    expect(query().get('open')).toBe('values') // the preview went with the form it belongs to
    await userEvent.click(screen.getByRole('radio', { name: 'Nodes per layer' }))
    expect(await screen.findByText('Build form')).toBeTruthy()
    expect(query().get('open')).toBe('build')
    await userEvent.click(screen.getByRole('radio', { name: 'Designed values' }))
    await userEvent.click(panel(/^New lens/))
    await waitFor(() => expect(screen.queryByText('Designed-values form')).toBeNull())
    expect(query().get('open')).toBeNull()
  })

  it('says so when no axis of the capture has enough values with enough items', async () => {
    vi.mocked(apiClient.getLensOptions).mockResolvedValue({ ...OPTIONS, designed_axes: { label: { aquarium: 250, vehicle: 4 } } })
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=values`)
    expect(await screen.findByText(/needs an axis with 2 values or more of\s+10 items each/)).toBeTruthy()
    expect(screen.queryByText('Designed-values form')).toBeNull()
  })

  it('lists the lenses of designed values in a group of their own, and gives one its results and the way to the observatory', async () => {
    vi.mocked(apiClient.listLenses).mockResolvedValue([...LENSES, VALUES_LENS])
    renderAt(`${WORKSHOP}?session=s1&lens=walk-values-logistic&open=results`)
    const list = await screen.findByRole('navigation', { name: "The capture's lenses" })
    expect(within(list).getAllByRole('heading').map(h => h.textContent))
      .toEqual(['Lenses with nodes (3)', 'Mass-mean axes (1)', 'Lenses of designed values (1)', 'Legacy schemas (1)'])
    expect(within(list).getByRole('button', { name: /walk-values-logistic\s*logistic regression\s*label: 5 values · κ 0\.79 at L4/ })).toBeTruthy()
    const bench = await screen.findByRole('region', { name: 'The lens walk-values-logistic' })
    expect(within(bench).getByText('Summary of walk-values-logistic')).toBeTruthy()
    expect(within(bench).getByText(/aquarium, clothing, scuba, septic, vehicle · token position 1 · draft · built 2026-12-28 22:30 by claude-code/)).toBeTruthy()
    expect(within(bench).getByText('Badges of walk-values-logistic')).toBeTruthy()
    expect(titles(within(bench).getAllByRole('button', { expanded: true }))).toEqual(['Resultsκ 0.79 at L4 · weaker folds'])
    for (const part of ['Values scores', 'Values readings']) expect(within(bench).getByText(`${part} of walk-values-logistic`)).toBeTruthy()
    expect(within(bench).queryByRole('button', { name: 'Rebuild with…' })).toBeNull() // no settings to rebuild from
    expect(within(bench).queryByRole('button', { name: /^(Validation|k per layer|Tune|Axes|Report|Layers at a glance)/ })).toBeNull()
    expect(screen.getByText('Analysts on tank-k5')).toBeTruthy() // cards are for lenses whose nodes were found without the labels
    await userEvent.click(within(bench).getByRole('button', { name: 'Open in the observatory' }))
    await waitFor(() => expect(where()).toMatch(/^\/rooms\/observatory\?/))
    expect(query().get('lens')).toBe('walk-values-logistic')
  })

  it('puts a newly built lens of designed values on the bench with its results, and keeps the form for the next one', async () => {
    vi.mocked(apiClient.listLenses).mockResolvedValue([...LENSES, VALUES_LENS])
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=values`)
    await userEvent.click(await screen.findByRole('button', { name: 'finish the values' }))
    await waitFor(() => expect(query().get('lens')).toBe('walk-values-logistic'))
    expect(query().get('open')).toBe('values results')
    expect(await screen.findByText('Values scores of walk-values-logistic')).toBeTruthy()
    expect(screen.getByText('Designed-values form')).toBeTruthy()
  })

  it("keeps the build form's one-layer preview in the address, and opens the form with it", async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=build`)
    await userEvent.click(await screen.findByRole('button', { name: 'preview a layer' }))
    expect(await screen.findByText('Build form, previewing a layer')).toBeTruthy()
    expect(query().get('open')).toBe('build preview')
    await userEvent.click(screen.getByRole('button', { name: 'preview a layer' }))
    expect(await screen.findByText('Build form')).toBeTruthy()
    expect(query().get('open')).toBe('build')
  })

  it('puts a newly built axis on the bench with its results, and keeps the form for the next contrast', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=massmean`)
    await userEvent.click(await screen.findByRole('button', { name: 'finish the axis' }))
    await waitFor(() => expect(query().get('lens')).toBe('harm-axis'))
    expect(query().get('open')).toBe('massmean results')
    expect(await screen.findByText('Axis scores of harm-axis')).toBeTruthy()
    expect(screen.getByText('Mass-mean form')).toBeTruthy()
    expect(apiClient.listLenses).toHaveBeenCalledTimes(2) // the list is read again, as it has a new lens
  })

  it('fills the build form from a lens for "Rebuild with…", and a finished build opens in the observatory', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5`)
    await userEvent.click(await screen.findByRole('button', { name: 'Rebuild with…' }))
    expect(await screen.findByText('Build form from tank-k5')).toBeTruthy()
    expect(titles([panel(/^New lens/)])).toEqual(['New lensfrom tank-k5'])
    await userEvent.click(screen.getByRole('button', { name: 'a new lens instead' }))
    expect(await screen.findByText('Build form')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'finish the build' }))
    expect(await screen.findByText('Reading tank-new')).toBeTruthy()
    expect(where().startsWith('/rooms/observatory?')).toBe(true)
    expect(query().get('lens')).toBe('tank-new')
  })

  it('opens a lens in the observatory, and a finished tuning puts the tuned lens on the bench with its search', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=tune`)
    await userEvent.click(await screen.findByRole('button', { name: 'finish the tuning' }))
    await waitFor(() => expect(query().get('lens')).toBe('tank-k5-tuned'))
    expect(query().get('open')).toBe('tuning')
    expect(await screen.findByText('Search behind tank-k5-tuned')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Open in the observatory' }))
    expect(await screen.findByText('Reading tank-k5-tuned')).toBeTruthy()
  })

  it("opens the observatory at the node of a point clicked in the layers at a glance, coloured as the plots are", async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=layers&color=register&sel=L3C1&layer=5`)
    await userEvent.click(await screen.findByRole('button', { name: 'click a point at L12' }))
    expect(await screen.findByText('Reading tank-k5')).toBeTruthy()
    expect(where().startsWith('/rooms/observatory?')).toBe(true)
    expect([query().get('layer'), query().get('sel'), query().get('color')]).toEqual(['11', 'L12C3', 'register'])
    expect(query().get('open')).toBe('layers') // so the way back reopens the section
  })

  it('opens the build form on a capture with no lenses, and says a name the capture does not hold', async () => {
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue([])
    const { unmount } = renderAt(`${WORKSHOP}?session=s1`)
    expect(await screen.findByText('Build form')).toBeTruthy()
    expect(screen.getByText('No lenses on this capture yet.')).toBeTruthy()
    expect(screen.getByText(/build the first one above/)).toBeTruthy()
    unmount()
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue(LENSES)
    renderAt(`${WORKSHOP}?session=s1&lens=gone`)
    expect(await screen.findByText(/This capture has no lens called "gone"/)).toBeTruthy()
    expect(screen.queryByText('Build form')).toBeNull()
  })

  it("turns a visitor's controls off: they look, and choose and start nothing", async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5&open=build+layers+versions+tune+axes+report`, VISITOR)
    expect(await screen.findByText('Build form, only looking')).toBeTruthy()
    expect(screen.getByText('Flat plots of tank-k5, coloured on label, only looking')).toBeTruthy()
    for (const text of ['Badges of tank-k5', 'Versions of tank-k5', 'Tune form of tank-k5', 'Axes of tank-k5', 'Report on tank-k5', 'Analysts on tank-k5']) {
      expect(screen.getByText(`${text}, only looking`)).toBeTruthy()
    }
    for (const name of ['New lens', 'Rebuild with…', 'Open in the observatory']) expect((button(name) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: /^tank-k6/ }) as HTMLButtonElement).disabled).toBe(true)
    await userEvent.click(panel(/^Validation/)) // looking is allowed
    expect(await screen.findByText('Validation charts of tank-k5')).toBeTruthy()
  })

  it('folds its list to a strip and opens it again', async () => {
    renderAt(`${WORKSHOP}?session=s1&lens=tank-k5`)
    await screen.findByRole('navigation', { name: "The capture's lenses" })
    await userEvent.click(screen.getByRole('button', { name: 'Fold Lenses' }))
    expect(screen.queryByRole('navigation', { name: "The capture's lenses" })).toBeNull()
    expect(screen.getByRole('region', { name: 'The lens tank-k5' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Open Lenses' }))
    expect(screen.getByRole('navigation', { name: "The capture's lenses" })).toBeTruthy()
  })
})

describe('the ways into the workshop', () => {
  it('the jump box opens the new-lens panel for "lens build", and a mass-mean lens with its results', async () => {
    renderAt('/rooms/observatory?session=s1&lens=tank-k5')
    const box = screen.getByRole('combobox')
    await typeInto(box, 'lens build{Enter}')
    expect(await screen.findByText('Build form')).toBeTruthy()
    expect(where().startsWith(`${WORKSHOP}?`)).toBe(true)
    expect(query().get('open')).toBe('build')
    await typeInto(box, 'lens show harm{Enter}')
    expect(await screen.findByText('Axis scores of harm-axis')).toBeTruthy()
    expect(query().get('lens')).toBe('harm-axis')
    expect(query().get('open')).toBe('build results')
  })

  it('the observatory sends a mass-mean lens back to the workshop, and points there for building', async () => {
    const { unmount } = renderAt('/rooms/observatory?session=s1&lens=harm-axis&open=results')
    expect(await screen.findByText(/is a mass-mean axis: it has no nodes to read across/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'the lens workshop' }).getAttribute('href')).toBe(`${WORKSHOP}?session=s1&lens=harm-axis&open=results`)
    unmount()
    renderAt('/rooms/observatory?session=s1')
    expect(screen.getByText(/Choose a lens in the top bar, or build one in/)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'the lens workshop' }).getAttribute('href')).toBe(`${WORKSHOP}?session=s1`)
  })
})
