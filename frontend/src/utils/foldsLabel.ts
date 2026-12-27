// How a validation's folds are named. The families are named by the field that holds them: the
// backend's `kind` says "scene families" whatever that field is (an animals capture's are orders,
// an objects capture's are domains), so it is used only for stratified folds, which have no field.
import type { Folding } from '../types/lens'

// How many folds, and how many families' folds they were merged from when the lens caps them
export const foldsCount = (folds: Folding): string =>
  `${folds.n_folds} folds${folds.merged_from ? ` (merged from ${folds.merged_from})` : ''}`

// In a few words, for a badge or a comparison's warning
export const foldsBrief = (folds: Folding): string =>
  `${foldsCount(folds)}, ${folds.weaker ? 'stratified' : `whole families by "${folds.field ?? 'scene'}"`}`

// Folds of whole families grouped across labels, used when a family holds more than one label
const grouped = (folds: Folding) => folds.balance !== undefined || folds.kind.includes('grouped')

// In full, for the line over a validation's charts
export function foldsLabel(folds: Folding): string {
  if (folds.weaker) return `${folds.kind}, ${foldsCount(folds)} (weaker: no families held out)`
  return `whole families by "${folds.field ?? 'scene'}"${grouped(folds) ? ', grouped across labels (a family holds more than one label)' : ''}, `
    + foldsCount(folds)
}
