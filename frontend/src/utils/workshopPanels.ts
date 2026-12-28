// The lens workshop's panels (ROOM-38): the approach a lens takes, which sections the bench shows for
// it, what each section's title line says while folded, and how the address's open panels change.
// Pure, so it is unit-tested.
import { OPEN_PANELS, type OpenPanel } from '../hooks/useViewState'
import type { LensSummary } from '../types/lens'
import { kindWords } from './lensKinds'

// The approaches a lens can take (LENS-60): nodes per layer (a reduction and a grouping), one
// mass-mean axis, or a legacy schema from before lenses. The list groups its lenses by these, and the
// new-lens panel shows one approach's form at a time.
export type Approach = 'nodes' | 'axis' | 'legacy'

export const approachOf = (lens: Pick<LensSummary, 'legacy' | 'answers'>): Approach =>
  lens.legacy ? 'legacy' : lens.answers.position ? 'axis' : 'nodes'

export const APPROACH_GROUPS: { approach: Approach; title: string }[] = [
  { approach: 'nodes', title: 'Lenses with nodes' },
  { approach: 'axis', title: 'Mass-mean axes' },
  { approach: 'legacy', title: 'Legacy schemas' },
]

// A capture's lenses in the list's groups, each group in the order the backend lists them; a group
// with no lens is left out
export function groupLenses(lenses: LensSummary[]): { approach: Approach; title: string; lenses: LensSummary[] }[] {
  return APPROACH_GROUPS
    .map(group => ({ ...group, lenses: lenses.filter(lens => approachOf(lens) === group.approach) }))
    .filter(group => group.lenses.length > 0)
}

// The panels at the top of the bench, which belong to no lens
export type TopPanel = Extract<OpenPanel, 'build' | 'massmean' | 'preview' | 'compare'>
// A lens's own sections
export type LensPanel = Exclude<OpenPanel, TopPanel>

export const PANEL_TITLES: Record<OpenPanel, string> = {
  build: 'New lens', massmean: 'New lens', preview: 'Preview one layer', compare: 'Compare lenses',
  results: 'Results', layers: 'Layers at a glance', validation: 'Validation', versions: 'k per layer and versions', tune: 'Tune',
  tuning: 'Tuning', axes: 'Axes', report: 'Report',
}

const NODE_PANELS: LensPanel[] = ['layers', 'validation', 'versions', 'tune', 'tuning', 'axes', 'report']

// The sections the bench shows for a lens, top to bottom. A lens with nodes has its layers at a
// glance (a small flat plot of each), its validation, its k per layer and versions, the tune form,
// the search that made it (a tuned lens only), the axes analysis and its report; a mass-mean lens
// has its results; a legacy schema has none.
export function lensPanels(lens: LensSummary): LensPanel[] {
  const approach = approachOf(lens)
  if (approach === 'legacy') return []
  if (approach === 'axis') return ['results']
  return NODE_PANELS.filter(panel => panel !== 'tuning' || !!lens.tuning)
}

const folds = (lens: LensSummary) => (lens.validation?.folds.weaker ? ' · weaker folds' : '')

// What a section's title line says about the lens while folded; '' when there is nothing to say
// before the section is opened (a report is read from its own request)
export function panelState(lens: LensSummary, panel: LensPanel): string {
  const best = lens.validation?.best
  switch (panel) {
    case 'validation':
      if (!lens.validation) return 'not validated'
      return best ? `κ ${best.kappa.toFixed(2)} at L${best.layer}${best.k ? ` (k ${best.k})` : ''}${folds(lens)}` : `no label scores${folds(lens)}`
    case 'results':
      if (!lens.validation) return 'no held-out scores'
      return best ? `accuracy ${best.accuracy.toFixed(3)} at L${best.layer}${folds(lens)}` : `no held-out scores${folds(lens)}`
    case 'versions': {
      const count = lens.versions?.length ?? 1
      return `${lens.current ?? 'v1'} ${lens.state ?? 'draft'} · ${count} version${count === 1 ? '' : 's'}`
    }
    case 'tuning': {
      const tuning = lens.tuning
      if (!tuning) return ''
      const ami = tuning.test?.ami
      return `test AMI ${ami === null || ami === undefined ? '?' : ami.toFixed(2)} at L${tuning.layer} (k ${tuning.k})`
    }
    case 'axes':
      return lens.axes ? 'run' : 'not run'
    case 'layers': {
      const count = lens.k_per_layer?.length
      return count ? `${count} flat plots` : ''
    }
    case 'tune':
    case 'report':
      return ''
  }
}

// The kind of a lens with nodes, for its place in the list: its reduction and its grouping. Other approaches have none.
export const listKind = (lens: LensSummary): string | null => (approachOf(lens) === 'nodes' ? kindWords(lens.settings) : null)

// A lens's line in the list: where it stands, in a few words
export function listLine(lens: LensSummary): string {
  const best = lens.validation?.best
  switch (approachOf(lens)) {
    case 'legacy':
      return `${lens.n_items ?? '?'} items`
    case 'axis': {
      const contrast = lens.contrast ? `${lens.contrast.label_a} − / ${lens.contrast.label_b} +` : 'one contrast'
      return `${contrast} · ${best ? `accuracy ${best.accuracy.toFixed(2)} at L${best.layer}` : 'no held-out scores'}`
    }
    case 'nodes': {
      const held = !lens.validation ? 'not validated' : best ? `κ ${best.kappa.toFixed(2)} at L${best.layer}` : 'no label scores'
      return `${lens.current ?? 'v1'} ${lens.state ?? 'draft'} · ${held}${lens.tuning ? ' · tuned' : ''}`
    }
  }
}

// The open panels after one is opened or folded. The new-lens panel shows one approach at a time, so
// opening it on one form takes the other's place; the preview belongs to the form for nodes, so it
// opens that form with it and folds when the form goes.
export function toggleOpen(open: readonly OpenPanel[], panel: OpenPanel, on?: boolean): OpenPanel[] {
  const want = on ?? !open.includes(panel)
  const next = new Set<OpenPanel>(open)
  if (want) {
    next.add(panel)
    if (panel === 'build' || panel === 'preview') { next.add('build'); next.delete('massmean') }
    if (panel === 'massmean') { next.delete('build'); next.delete('preview') }
  } else {
    next.delete(panel)
    if (panel === 'build') next.delete('preview')
  }
  return OPEN_PANELS.filter(id => next.has(id))
}

// The panels the bench shows open: the address's, and the new-lens panel on a capture that has no
// lenses yet, where there is nothing else to do
export const benchOpen = (open: readonly OpenPanel[], lenses: readonly LensSummary[] | null): OpenPanel[] =>
  (lenses !== null && lenses.length === 0 && newLensApproach(open) === null ? toggleOpen(open, 'build', true) : [...open])

// The approach the new-lens panel shows, or null while it is folded
export const newLensApproach = (open: readonly OpenPanel[]): Exclude<Approach, 'legacy'> | null =>
  open.includes('build') ? 'nodes' : open.includes('massmean') ? 'axis' : null
