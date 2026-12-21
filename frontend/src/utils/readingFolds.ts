// Folding the observatory's panels (ROOM-12). The address keeps what is folded: `fold` names the two
// charts, the tables and the details panel, and `d3` (as in Layers) is the 3-D view's. The left stack
// (the charts, the 3-D view, the tables) always keeps one panel open. Pure, so it is unit-tested.
import { readFolds, type Fold, type ViewState } from '../hooks/useViewState'

export type ReadingPanel = Fold | 'charts' | 'd3' // 'charts' is both charts at once

type Folds = Pick<ViewState, 'fold' | 'd3'>
const CHARTS: Fold[] = ['clusters', 'experts']

export const chartsFolded = (view: Folds) => CHARTS.every(chart => view.fold.includes(chart))
export const stackFolded = (view: Folds) => chartsFolded(view) && !view.d3 && view.fold.includes('lower')

// What is folded, as the room shows it: an address that folds the whole stack shows the charts
export const shownFolds = (view: Folds): Folds =>
  stackFolded(view) ? { fold: view.fold.filter(id => !CHARTS.includes(id)), d3: view.d3 } : { fold: view.fold, d3: view.d3 }

// The address's change when a panel folds or opens. Folding the stack's last open panel opens the
// charts in its place, or the tables when the charts were what folded.
export function foldPatch(view: Folds, panel: ReadingPanel, folded: boolean): Folds {
  const ids = panel === 'charts' ? CHARTS : panel === 'd3' ? [] : [panel]
  const next: Folds = {
    fold: readFolds(folded ? [...view.fold, ...ids] : view.fold.filter(id => !ids.includes(id))),
    d3: panel === 'd3' ? !folded : view.d3,
  }
  if (!folded || !stackFolded(next)) return next
  const chart = panel === 'charts' || panel === 'clusters' || panel === 'experts'
  return { ...next, fold: next.fold.filter(id => (chart ? id !== 'lower' : !CHARTS.includes(id))) }
}
