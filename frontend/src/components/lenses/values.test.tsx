// @vitest-environment jsdom
// A lens of designed values in the components that read a lens (LENS-62, LENS-63): its results and
// its readings, and the branch each shared component takes for it (the badges, the validation
// panel, the summary line, the comparison). The lens, its validation and its reading are a real
// lens's records (test/designedValues.ts). Charts are replaced, as jsdom draws none; what each was
// given to draw is read instead.
import '../../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { apiClient } from '../../api/client'
import { VALUES_LENS, VALUES_LENS_MASS_MEAN, VALUES_READING, VALUES_VALIDATION } from '../../test/designedValues'
import { answering } from '../../test/lenses'
import type { LensSummary, Validation } from '../../types/lens'
import { lensAsSchema } from '../../utils/lensAsSchema'
import SchemaSummary from '../analysis/SchemaSummary'
import LensBadges from './LensBadges'
import LensCompare from './LensCompare'
import LensValidation from './LensValidation'
import ValuesReadings from './ValuesReadings'
import ValuesResults from './ValuesResults'

type Series = { name?: string; data?: (number | null)[]; lineStyle?: { width?: number } }
type Drawn = { title?: { text?: string }; series?: Series[]; legend?: { data?: string[] } }
const charts = vi.hoisted(() => ({ drawn: [] as unknown[] }))
vi.mock('../../hooks/useEChart', () => ({
  useEChart: (option: unknown) => { if (option) charts.drawn.push(option); return { current: null } },
}))
vi.mock('../../hooks/useJobRunner', () => ({ useJobRunner: () => ({ running: false, starting: false, start: vi.fn(), job: null, error: null }) }))
afterEach(() => { cleanup(); vi.restoreAllMocks(); charts.drawn = [] })
const titled = (start: string) => (charts.drawn as Drawn[]).filter(o => o.title?.text?.startsWith(start)).pop()
// A median between two positions kept to four decimals is compared to three
const near = (found: (number | null)[] | undefined, expected: number[]) => {
  expect(found).toHaveLength(expected.length)
  found!.forEach((value, i) => expect(value as number).toBeCloseTo(expected[i], 3))
}

describe("a lens of designed values' results", () => {
  it('draws its held-out scores per layer with chance at one in its number of values, and each value alone', async () => {
    vi.spyOn(apiClient, 'getDesignedValuesValidation').mockResolvedValue(VALUES_VALIDATION)
    render(<ValuesResults session="s1" lens={VALUES_LENS} />)
    expect(await screen.findByText(/^logistic regression on label: 5 values\. stratified, identical texts kept together, 5 folds/)).toBeTruthy()
    const held = titled('Held out on label')!
    expect(held.series!.map(s => s.name)).toEqual(['κ', 'accuracy (mean over folds)', 'worst fold'])
    expect(held.series![0].data).toEqual([0.35, 0.7875, 0.7625, 0.75, 0.7375])
    expect((held.series![1] as { markLine?: { data: { yAxis: number }[] } }).markLine!.data[0].yAxis).toBeCloseTo(0.2)
    const alone = titled("Each value's own items answered right")!
    expect(alone.series!.map(s => s.name)).toEqual(['aquarium', 'clothing', 'scuba', 'septic', 'vehicle'])
    expect(alone.series![2].data).toEqual([0.5, 0.7, 0.6, 0.65, 0.75])
    expect(apiClient.getDesignedValuesValidation).toHaveBeenCalledWith('s1', 'walk-values-logistic')
  })

  it("opens the table of answers at the best layer, and reads another layer's when it is chosen", async () => {
    vi.spyOn(apiClient, 'getDesignedValuesValidation').mockResolvedValue(VALUES_VALIDATION)
    render(<ValuesResults session="s1" lens={VALUES_LENS} />)
    const best = await screen.findByRole('table', { name: 'Answers at layer 4' })
    expect(within(best).getAllByRole('columnheader').map(h => h.textContent)).toEqual(['label', 'aquarium', 'clothing', 'scuba', 'septic', 'vehicle', 'right'])
    await userEvent.selectOptions(screen.getByRole('combobox', { name: /at layer/ }), '10')
    const table = await screen.findByRole('table', { name: 'Answers at layer 10' })
    const scuba = within(table).getByRole('rowheader', { name: /scuba \(20\)/ }).closest('tr')!
    expect(within(scuba).getAllByRole('cell').map(c => c.textContent)).toEqual(['2', '1', '12', '3', '2', '60%'])
    expect(within(scuba).getByTitle('3 of 20 scuba items taken for septic')).toBeTruthy()
  })

  it('says so when the validation cannot be read', async () => {
    vi.spyOn(apiClient, 'getDesignedValuesValidation').mockRejectedValue(new Error('no validation on disk'))
    render(<ValuesResults session="s1" lens={VALUES_LENS} />)
    expect(await screen.findByText('no validation on disk')).toBeTruthy()
  })
})

describe("a lens of designed values' readings", () => {
  it("reads its own capture whole, one value's direction at a time, and says how many items were held out", async () => {
    vi.spyOn(apiClient, 'listSessions').mockResolvedValue([])
    vi.spyOn(apiClient, 'getDesignedValuesReadings').mockResolvedValue(VALUES_READING)
    render(<ValuesReadings session="session_1434a9be" lens={VALUES_LENS} />)
    expect(await screen.findByText(/^12 items of session_1434a9be at token position 1, by their label; the 5 the lens was fitted on are read by the fits that did not see them/)).toBeTruthy()
    expect(apiClient.getDesignedValuesReadings).toHaveBeenCalledWith('session_1434a9be', 'walk-values-logistic', 'session_1434a9be')
    const first = titled('Positions on the direction of aquarium')!
    expect(first.legend!.data).toEqual(['aquarium', 'clothing', 'scuba', 'septic', 'vehicle']) // the lens's own order
    const median = (drawn: Drawn, name: string) => drawn.series!.find(s => s.name === name)!
    near(median(first, 'aquarium').data, [4.746, 7.549, 8.5035, 7.0554, 7.5676])
    expect([median(first, 'aquarium').lineStyle!.width, median(first, 'septic').lineStyle!.width]).toEqual([3, 1.5]) // the direction's own value stands out
    await userEvent.selectOptions(screen.getByLabelText(/direction of/), 'clothing')
    const second = await waitFor(() => { const found = titled('Positions on the direction of clothing'); expect(found).toBeTruthy(); return found! })
    near(median(second, 'clothing').data, [0.9543, 11.8086, 10.6599, 9.3343, 10.7094])
  })

  it('reads another capture when one is chosen', async () => {
    vi.spyOn(apiClient, 'listSessions').mockResolvedValue([{ session_id: 's2', session_name: 'another capture' }] as never)
    const read = vi.spyOn(apiClient, 'getDesignedValuesReadings').mockResolvedValue(VALUES_READING)
    render(<ValuesReadings session="session_1434a9be" lens={VALUES_LENS} />)
    await userEvent.selectOptions(await screen.findByLabelText(/^capture/), await screen.findByRole('option', { name: 'another capture (s2)' }))
    await waitFor(() => expect(read).toHaveBeenLastCalledWith('session_1434a9be', 'walk-values-logistic', 's2'))
  })
})

describe('the components shared with lenses with nodes', () => {
  it("badges a lens of designed values with its held-out score on its axis, and offers nothing to run", () => {
    render(<LensBadges session="s1" lens={VALUES_LENS} disabled={false} onValidated={() => {}} />)
    expect(screen.getByText(/held out on label: κ 0\.79 at L4/).textContent).toContain('weaker folds')
    expect(screen.getByText('fitted on the design')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull() // no Validate: it is validated as it is built
    expect(screen.queryByText(/self-check/)).toBeNull()
  })

  it("still badges a mass-mean axis by its accuracy, and a lens with nodes with its self-check and Validate", () => {
    const axis = answering({ name: 'harm-axis', kind: 'mass_mean', legacy: false, session_id: 's1', n_items: 200, settings: {},
      validation: { folds: { kind: 'families', n_folds: 5, weaker: false }, best: { layer: 9, accuracy: 0.912, kappa: 0.82, worst_fold: 0.8 }, created_at: 't' } })
    const { unmount } = render(<LensBadges session="s1" lens={axis} disabled={false} onValidated={() => {}} />)
    expect(screen.getByText(/held out: accuracy 0\.912 at L9/)).toBeTruthy()
    expect(screen.queryByText('fitted on the design')).toBeNull()
    unmount()
    render(<LensBadges session="s1" lens={answering({ name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', n_items: 499, settings: {} })} disabled={false} onValidated={() => {}} />)
    expect(screen.getByText('no self-check')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Validate' })).toBeTruthy()
  })

  it("draws a lens of designed values' validation as its own results, without the k profile or raw space", async () => {
    vi.spyOn(apiClient, 'getDesignedValuesValidation').mockResolvedValue(VALUES_VALIDATION)
    const nodes = vi.spyOn(apiClient, 'getLensValidation')
    render(<LensValidation session="s1" lens={VALUES_LENS} />)
    expect(await screen.findByRole('table', { name: 'Answers at layer 4' })).toBeTruthy()
    expect(titled('Held out on label')).toBeTruthy()
    expect(nodes).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('Measure')).toBeNull()
  })

  it("says a lens of designed values in one line: its nodes are an axis's values, fitted by a method", () => {
    const { unmount } = render(<SchemaSummary schema={lensAsSchema(VALUES_LENS)} />)
    expect(screen.getByText('5 nodes/layer, one for each value of label')).toBeTruthy()
    expect(screen.getByText('logistic regression')).toBeTruthy()
    expect(document.body.textContent).toContain('100 probes')
    expect(document.body.textContent).not.toMatch(/clusters\/layer|UMAP|DESIGNED_VALUES|undefined/)
    unmount()
    render(<SchemaSummary schema={lensAsSchema(VALUES_LENS_MASS_MEAN)} />)
    expect(screen.getByText('mass-mean')).toBeTruthy()
  })

  it('compares a lens of designed values with a lens with nodes, names each kind, and says what its line is', async () => {
    const UMAP = answering({ name: 'tank-k5', kind: 'umap', legacy: false, session_id: 's1', n_items: 100, current: 'v1',
      settings: { n_neighbors: 15, dimensions: 6 }, k_per_layer: Array(24).fill(5), filters: VALUES_LENS.filters,
      validation: VALUES_LENS.validation }) as LensSummary
    const scored = { heldout: { label: { ami: 0.4, kappa: 0.3, accuracy: 0.5, worst_fold: 0.2 } } }
    const validation = { ...VALUES_VALIDATION, layers: Object.fromEntries([0, 4, 10, 16, 23].map(layer => [layer, { 5: scored }])) } as unknown as Validation
    vi.spyOn(apiClient, 'getLensValidation').mockImplementation(async (_session, name) =>
      (name === 'tank-k5' ? validation : VALUES_VALIDATION as unknown as Validation))
    render(<LensCompare session="s1" lenses={[UMAP, VALUES_LENS]} />)
    expect(screen.getAllByRole('checkbox').map(box => box.parentElement?.textContent)).toEqual(['tank-k5', 'walk-values-logistic'])
    expect(await screen.findByText('tank-k5: UMAP, Ward · walk-values-logistic: logistic regression')).toBeTruthy()
    expect(await screen.findByText(/A lens of designed values was fitted on the values it is scored on/)).toBeTruthy()
    const drawn = titled('Held-out AMI on label')!
    expect(drawn.series!.map(s => s.name)).toEqual(['tank-k5', 'walk-values-logistic (fitted on the values)'])
    expect(drawn.series![1].data).toEqual([0.0819, 0.6516, 0.6165, 0.5918, 0.5369])
    // a line fitted on the values is marked apart from a line found without them, whatever its colour
    const marks = drawn.series!.map(s => (s as { symbol?: string }).symbol)
    expect(marks).toEqual([undefined, 'diamond'])
    expect(screen.getByText(/its points are diamonds\./)).toBeTruthy()
  })
})
