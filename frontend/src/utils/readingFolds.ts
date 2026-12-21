// Folding the observatory's panels (ROOM-12). The address keeps what is folded: `fold` names the two
// charts, the tables and the side column, and `d3` (as in Layers) is the 3-D view's. The left stack
// (the charts over the 3-D view) always keeps one of the two open; the tables fold on their own, under
// the details in the side column. Pure, so it is unit-tested.
import { readFolds, type Fold, type ViewState } from '../hooks/useViewState'

export type ReadingPanel = Fold | 'charts' | 'd3' // 'charts' is both charts at once

type Folds = Pick<ViewState, 'fold' | 'd3'>
const CHARTS: Fold[] = ['clusters', 'experts']

export const chartsFolded = (view: Folds) => CHARTS.every(chart => view.fold.includes(chart))
export const stackFolded = (view: Folds) => chartsFolded(view) && !view.d3

// What is folded, as the room shows it: an address that folds the whole stack shows the charts
export const shownFolds = (view: Folds): Folds =>
  stackFolded(view) ? { fold: view.fold.filter(id => !CHARTS.includes(id)), d3: view.d3 } : { fold: view.fold, d3: view.d3 }

// The address's change when a panel folds or opens. Folding the stack's last open panel opens the
// other in its place: the 3-D view when the charts were what folded, else the charts.
export function foldPatch(view: Folds, panel: ReadingPanel, folded: boolean): Folds {
  const ids = panel === 'charts' ? CHARTS : panel === 'd3' ? [] : [panel]
  const next: Folds = {
    fold: readFolds(folded ? [...view.fold, ...ids] : view.fold.filter(id => !ids.includes(id))),
    d3: panel === 'd3' ? !folded : view.d3,
  }
  if (!folded || !stackFolded(next) || panel === 'lower' || panel === 'side') return next
  return panel === 'd3' ? { ...next, fold: next.fold.filter(id => !CHARTS.includes(id)) } : { ...next, d3: true }
}
