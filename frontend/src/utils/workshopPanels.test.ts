import { describe, expect, it } from 'vitest'
import type { LensSummary } from '../types/lens'
import { approachOf, groupLenses, lensPanels, newLensApproach, panelState, toggleOpen } from './workshopPanels'

const lens = (name: string, extra: Partial<LensSummary> = {}): LensSummary => ({
  name, kind: 'umap', legacy: false, session_id: 's1', n_items: 499, settings: {}, ...extra,
})
const FOLDS = { kind: 'stratified', n_folds: 5, weaker: true }
const FAMILIES = { kind: 'families', n_folds: 5, weaker: false, field: 'scene' }

const PLAIN = lens('tank-k5')
const VALIDATED = lens('tank-k5-n15', {
  current: 'v1', state: 'saved', versions: ['v1'],
  validation: { folds: FOLDS, best: { layer: 13, k: 5, accuracy: 0.71, kappa: 0.617, worst_fold: 0.5 }, created_at: '' },
})
const TUNED = lens('tank-tuned', {
  current: 'v2', state: 'draft', versions: ['v1', 'v2'], axes: true,
  validation: { folds: FAMILIES, best: { layer: 12, k: 6, accuracy: 0.7, kappa: 0.63, worst_fold: 0.4 }, created_at: '' },
  tuning: { source: { name: 'tank-k5-n15', version: 'v1' }, target_axis: 'label', layer: 12, k: 6,
    test: { ami: 0.548, kappa: 0.6, accuracy: 0.7, worst_fold: null }, test_items: 100, weaker: true },
})
const AXIS = lens('harm-axis', {
  kind: 'mass_mean', contrast: { label_a: 'safe', label_b: 'harmful' },
  validation: { folds: FAMILIES, best: { layer: 9, accuracy: 0.9123, kappa: 0.82, worst_fold: 0.8 }, created_at: '' },
})
const LEGACY = lens('tank_polysemy_k6_n15', { legacy: true })

describe("the workshop's list", () => {
  it('knows the approach each lens takes', () => {
    expect([PLAIN, AXIS, LEGACY].map(approachOf)).toEqual(['nodes', 'axis', 'legacy'])
    expect(approachOf(lens('odd', { legacy: true, kind: 'mass_mean' }))).toBe('legacy')
  })

  it('groups a capture’s lenses by approach, in the order they are listed, and leaves an empty group out', () => {
    const groups = groupLenses([LEGACY, VALIDATED, AXIS, PLAIN])
    expect(groups.map(g => [g.title, g.lenses.map(l => l.name)])).toEqual([
      ['Lenses with nodes', ['tank-k5-n15', 'tank-k5']],
      ['Mass-mean axes', ['harm-axis']],
      ['Legacy schemas', ['tank_polysemy_k6_n15']],
    ])
    expect(groupLenses([PLAIN]).map(g => g.approach)).toEqual(['nodes'])
    expect(groupLenses([])).toEqual([])
  })
})

describe("the bench's sections", () => {
  it('shows a lens with nodes its sections, with the search only when it was tuned', () => {
    expect(lensPanels(PLAIN)).toEqual(['validation', 'versions', 'tune', 'axes', 'report'])
    expect(lensPanels(TUNED)).toEqual(['validation', 'versions', 'tune', 'tuning', 'axes', 'report'])
  })

  it('shows a mass-mean lens its results, and a legacy schema nothing', () => {
    expect(lensPanels(AXIS)).toEqual(['results'])
    expect(lensPanels(LEGACY)).toEqual([])
  })

  it("says each section's state on its title line", () => {
    expect(panelState(PLAIN, 'validation')).toBe('not validated')
    expect(panelState(VALIDATED, 'validation')).toBe('κ 0.62 at L13 (k 5) · weaker folds')
    expect(panelState(TUNED, 'validation')).toBe('κ 0.63 at L12 (k 6)')
    expect(panelState(lens('x', { validation: { folds: FOLDS, best: null, created_at: '' } }), 'validation'))
      .toBe('no label scores · weaker folds')
    expect(panelState(PLAIN, 'versions')).toBe('v1 draft · 1 version')
    expect(panelState(VALIDATED, 'versions')).toBe('v1 saved · 1 version')
    expect(panelState(TUNED, 'versions')).toBe('v2 draft · 2 versions')
    expect(panelState(TUNED, 'tuning')).toBe('test AMI 0.55 at L12 (k 6)')
    expect(panelState(lens('y', { tuning: { ...TUNED.tuning!, test: null } }), 'tuning')).toBe('test AMI ? at L12 (k 6)')
    expect(panelState(PLAIN, 'axes')).toBe('not run')
    expect(panelState(TUNED, 'axes')).toBe('run')
    expect(panelState(AXIS, 'results')).toBe('accuracy 0.912 at L9')
    expect(panelState(lens('z', { kind: 'mass_mean' }), 'results')).toBe('no held-out scores')
    expect(panelState(PLAIN, 'tune')).toBe('')
    expect(panelState(PLAIN, 'report')).toBe('')
  })
})

describe('opening and folding panels', () => {
  it('opens and folds a section, keeping the bench’s order', () => {
    expect(toggleOpen([], 'versions')).toEqual(['versions'])
    expect(toggleOpen(['versions'], 'validation')).toEqual(['validation', 'versions'])
    expect(toggleOpen(['validation', 'versions'], 'validation')).toEqual(['versions'])
    expect(toggleOpen(['versions'], 'versions', true)).toEqual(['versions']) // asked open, already open
    expect(toggleOpen(['versions'], 'axes', false)).toEqual(['versions']) // asked folded, already folded
  })

  it('shows one approach at a time in the new-lens panel', () => {
    expect(toggleOpen(['build', 'preview', 'compare'], 'massmean')).toEqual(['massmean', 'compare'])
    expect(toggleOpen(['massmean'], 'build')).toEqual(['build'])
    expect(newLensApproach(['build', 'validation'])).toBe('nodes')
    expect(newLensApproach(['massmean'])).toBe('axis')
    expect(newLensApproach(['validation'])).toBeNull()
  })

  it('keeps the preview with the form for nodes', () => {
    expect(toggleOpen([], 'preview')).toEqual(['build', 'preview'])
    expect(toggleOpen(['massmean'], 'preview')).toEqual(['build', 'preview'])
    expect(toggleOpen(['build', 'preview', 'tune'], 'build')).toEqual(['tune'])
    expect(toggleOpen(['build', 'preview'], 'preview')).toEqual(['build'])
  })
})
