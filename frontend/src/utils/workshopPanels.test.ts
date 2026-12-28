import { describe, expect, it } from 'vitest'
import type { LensSummary } from '../types/lens'
import { approachOf, benchOpen, formOf, groupLenses, lensPanels, listKind, listLine, newLensApproach, panelState, toggleOpen } from './workshopPanels'
import { NODES_NO_TREE, POSITION, VALUES, answering } from '../test/lenses'
import { VALUES_LENS, VALUES_LENS_MASS_MEAN } from '../test/designedValues'

const lens = (name: string, extra: Partial<LensSummary> = {}): LensSummary => answering({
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

  it('asks a lens what it answers, not what made its space', () => {
    expect(approachOf(lens('tank-pca', { kind: 'pca' }))).toBe('nodes')
    expect(approachOf(lens('later', { kind: 'some-later-reduction', answers: NODES_NO_TREE }))).toBe('nodes')
    expect(approachOf(lens('later-axis', { kind: 'some-later-axis', answers: POSITION }))).toBe('axis')
    expect(approachOf(lens('later-values', { kind: 'some-later-fit', answers: VALUES }))).toBe('values')
    expect(approachOf(VALUES_LENS)).toBe('values') // a real lens of designed values, as the backend lists it
    expect(groupLenses([lens('tank-pca', { kind: 'pca' }), PLAIN]).map(g => [g.approach, g.lenses.length])).toEqual([['nodes', 2]])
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

  it('gives the lenses of designed values a group of their own, after the mass-mean axes', () => {
    const groups = groupLenses([VALUES_LENS, LEGACY, AXIS, VALUES_LENS_MASS_MEAN, PLAIN])
    expect(groups.map(g => [g.title, g.lenses.map(l => l.name)])).toEqual([
      ['Lenses with nodes', ['tank-k5']],
      ['Mass-mean axes', ['harm-axis']],
      ['Lenses of designed values', ['walk-values-logistic', 'walk-values-mass-mean']],
      ['Legacy schemas', ['tank_polysemy_k6_n15']],
    ])
  })

  it("says a lens of designed values' method as its kind, and its axis and best held-out score as its line", () => {
    expect([VALUES_LENS, VALUES_LENS_MASS_MEAN].map(listKind)).toEqual(['logistic regression', 'mass-mean'])
    expect(listLine(VALUES_LENS)).toBe('label: 5 values · κ 0.79 at L4')
    expect(listLine(VALUES_LENS_MASS_MEAN)).toBe('label: 5 values · κ 0.79 at L15')
    expect(listLine({ ...VALUES_LENS, validation: null })).toBe('label: 5 values · no held-out scores')
  })
})

describe("a lens's line in the list", () => {
  it('says where a lens with nodes stands: its version, its best held-out score, whether it was tuned', () => {
    expect(listLine(PLAIN)).toBe('v1 draft · not validated')
    expect(listLine(VALIDATED)).toBe('v1 saved · κ 0.62 at L13')
    expect(listLine(TUNED)).toBe('v2 draft · κ 0.63 at L12 · tuned')
    const unlabelled = lens('plain', { validation: { folds: FOLDS, best: null, created_at: '' } })
    expect(listLine(unlabelled)).toBe('v1 draft · no label scores')
  })

  it("names the kind of a lens with nodes apart from its line: its reduction and its grouping", () => {
    const pca = lens('tank-pca', { kind: 'pca', settings: { reduction: 'pca', components: 50, grouping: 'kmeans' } })
    expect([listKind(pca), listLine(pca)]).toEqual(['PCA, K-means', 'v1 draft · not validated'])
    expect(listKind(lens('tank-spectral', { settings: { reduction: 'umap', grouping: 'spectral', grouping_neighbors: 15 } }))).toBe('UMAP, Spectral')
    expect(listKind(PLAIN)).toBe('UMAP, Ward') // built before reductions and groupings were named
    expect([listKind(AXIS), listKind(LEGACY)]).toEqual([null, null])
  })

  it("says a mass-mean lens's contrast and best accuracy, and a legacy schema's size", () => {
    expect(listLine(AXIS)).toBe('safe − / harmful + · accuracy 0.91 at L9')
    expect(listLine(lens('bare-axis', { kind: 'mass_mean' }))).toBe('one contrast · no held-out scores')
    expect(listLine(LEGACY)).toBe('499 items')
    expect(listLine(lens('old', { legacy: true, n_items: undefined }))).toBe('? items')
  })
})

describe("the bench's sections", () => {
  it('shows a lens with nodes its sections, with the search only when it was tuned', () => {
    expect(lensPanels(PLAIN)).toEqual(['layers', 'validation', 'versions', 'tune', 'axes', 'report'])
    expect(lensPanels(TUNED)).toEqual(['layers', 'validation', 'versions', 'tune', 'tuning', 'axes', 'report'])
  })

  it('shows a mass-mean lens its results, and a legacy schema nothing', () => {
    expect(lensPanels(AXIS)).toEqual(['results'])
    expect(lensPanels(LEGACY)).toEqual([])
  })

  it('shows a lens of designed values its results only: it has no k to choose, nothing to validate again or tune, and no cards', () => {
    expect(lensPanels(VALUES_LENS)).toEqual(['results'])
    expect(panelState(VALUES_LENS, 'results')).toBe('κ 0.79 at L4 · weaker folds')
    expect(panelState({ ...VALUES_LENS, validation: null }, 'results')).toBe('no held-out scores')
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
    expect(panelState(lens('w', { k_per_layer: [5, 5, 6] }), 'layers')).toBe('3 flat plots')
    expect(panelState(lens('w', { k_per_layer: null }), 'layers')).toBe('')
    expect(panelState(PLAIN, 'tune')).toBe('')
    expect(panelState(PLAIN, 'report')).toBe('')
  })
})

describe('opening and folding panels', () => {
  it('opens and folds a section, keeping the bench’s order', () => {
    expect(toggleOpen([], 'versions')).toEqual(['versions'])
    expect(toggleOpen(['versions'], 'validation')).toEqual(['validation', 'versions'])
    expect(toggleOpen(['validation', 'versions'], 'layers')).toEqual(['layers', 'validation', 'versions']) // first among a lens's sections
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

  it('makes the form for designed values the third approach, one of the three in view at a time', () => {
    expect(toggleOpen(['build', 'preview', 'compare'], 'values')).toEqual(['values', 'compare'])
    expect(toggleOpen(['massmean', 'results'], 'values')).toEqual(['values', 'results'])
    expect(toggleOpen(['values'], 'massmean')).toEqual(['massmean'])
    expect(toggleOpen(['values'], 'build')).toEqual(['build'])
    expect(toggleOpen(['values'], 'preview')).toEqual(['build', 'preview'])
    expect(toggleOpen(['values', 'compare'], 'values')).toEqual(['compare'])
    expect(newLensApproach(['values', 'results'])).toBe('values')
    expect((['nodes', 'axis', 'values'] as const).map(formOf)).toEqual(['build', 'massmean', 'values'])
    expect(benchOpen(['values'], [])).toEqual(['values']) // chosen on a capture with no lenses yet
  })

  it('opens the build form on a capture with no lenses, and leaves the address alone otherwise', () => {
    expect(benchOpen([], [])).toEqual(['build'])
    expect(benchOpen(['compare'], [])).toEqual(['build', 'compare'])
    expect(benchOpen(['massmean'], [])).toEqual(['massmean']) // the other approach was chosen
    expect(benchOpen([], null)).toEqual([]) // still loading
    expect(benchOpen(['validation'], [PLAIN])).toEqual(['validation'])
  })

  it('keeps the preview with the form for nodes', () => {
    expect(toggleOpen([], 'preview')).toEqual(['build', 'preview'])
    expect(toggleOpen(['massmean'], 'preview')).toEqual(['build', 'preview'])
    expect(toggleOpen(['build', 'preview', 'tune'], 'build')).toEqual(['tune'])
    expect(toggleOpen(['build', 'preview'], 'preview')).toEqual(['build'])
  })
})
