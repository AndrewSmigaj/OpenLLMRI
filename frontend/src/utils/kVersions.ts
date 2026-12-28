// The rules of setting a built lens's k, layer by layer, with no drawing in them: each layer's
// suggestions (the elbow, the silhouette, the tree's clear levels when the lens's grouping has a
// tree, and once validated the k that classified held-out data best), taking a whole row of them,
// setting one layer, and what a save carries. A changed k is cut from what the build kept as a new
// draft version, with no refit, up to the largest k the lens answers.
import type { KSuggestion, LensAnswers } from '../types/lens'
import { LIMITS } from './lensForm'

export type KMethod = 'elbow' | 'silhouette' | 'levels'

// Mirrors the backend's rule: the finest clear level, else the silhouette's k
export const kByMethod = (s: KSuggestion, method: KMethod): number =>
  (method === 'levels' ? (s.levels.length ? Math.max(...s.levels) : s.silhouette) : method === 'elbow' ? s.elbow : s.silhouette)

export interface SuggestionRow {
  id: string // the method's name, as the table shows it
  title: string // what taking the row does
  shown: string[] // what the row shows at each layer
  picks: (number | undefined)[] // the k it gives each layer, where it has one
}

export const HELD_OUT_BEST = 'held-out best'

// The k a new version can take: 1 up to the form's limit, or to what the lens's grouping kept when that is less
const K_MAX: number = LIMITS.k.max
export const versionK = (answers: LensAnswers['versions']): { min: number; max: number } =>
  ({ min: 1, max: Math.min(K_MAX, answers?.k_max ?? K_MAX) })

// The table's rows: the in-sample suggestions (the tree's levels only for a lens whose grouping has
// a tree), then the held-out best once the lens is validated
export function suggestionRows(layers: number[], suggestions: Record<string, KSuggestion>,
                               heldOut: Record<string, number> | null, levels = true): SuggestionRow[] {
  const at = (layer: number): KSuggestion | undefined => suggestions[String(layer)]
  const row = (method: KMethod, show: (s: KSuggestion) => string): SuggestionRow => ({
    id: method, title: `Take every layer's ${method} suggestion`,
    shown: layers.map(l => { const s = at(l); return s ? show(s) : '' }),
    picks: layers.map(l => { const s = at(l); return s ? kByMethod(s, method) : undefined }),
  })
  const rows = [row('elbow', s => String(s.elbow)), row('silhouette', s => String(s.silhouette)),
    ...(levels ? [row('levels', s => s.levels.join(' ') || '–')] : [])]
  if (heldOut) {
    rows.push({
      id: HELD_OUT_BEST, title: "Take every layer's k with the best held-out AMI (chosen on the held-out data, so selection-biased)",
      shown: layers.map(l => String(heldOut[String(l)] ?? '')), picks: layers.map(l => heldOut[String(l)]),
    })
  }
  return rows
}

// Every layer's k from a row, keeping the layer's own where the row has none
export const takeRow = (ks: number[], row: SuggestionRow): number[] => ks.map((k, i) => row.picks[i] ?? k)

// One layer's k set (1 at least, and no more than the lens answers)
export const setLayerK = (ks: number[], layerIndex: number, k: number, max = K_MAX): number[] =>
  ks.map((old, i) => (i === layerIndex ? Math.min(max, Math.max(1, Math.round(k) || 1)) : old))

// The layers whose k differs from the version's
export const changedLayers = (ks: number[], version: number[] | null | undefined): number[] =>
  ks.flatMap((k, i) => (k !== version?.[i] ? [i] : []))

// A save's keywords, as typed with commas between
export const keywordsOf = (text: string): string[] => text.split(',').map(word => word.trim()).filter(Boolean)
