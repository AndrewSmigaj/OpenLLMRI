// Comparing lenses of one capture (DESIGN.md E3): each lens's held-out score per layer at its
// version's k, read from its validation; a tuned lens's test score and its source lens's on the same
// test items, read from its search; the gaps where a layer's k lies outside what validation scores;
// and warnings where the lenses can't be compared fairly (other folds, filters or items). A search
// that drew several test portions gives its test lines their range over the draws (LENS-21). A lens
// of designed values has a line on the axis it was fitted on and none on any other: its line says
// it was fitted on the values, beside lenses that found their nodes without them.
import type { Folding, HeldOut, LensSearch, LensSummary } from '../types/lens'
import { foldsBrief } from './foldsLabel'

export type CompareMeasure = 'ami' | 'kappa' | 'accuracy'

// What the comparison reads of a validation: any lens's, whatever made its nodes (a lens with nodes'
// k profile, a lens of designed values' one k)
export interface ScoredValidation {
  folds: Folding
  axes: Record<string, string[]>
  layers: Record<string, Record<string, { heldout: Record<string, HeldOut> }>>
  provenance: { created_at: string }
}

export interface ComparedLens {
  lens: LensSummary
  validation: ScoredValidation | null
  search: LensSearch | null
}

export interface CompareLine {
  name: string
  lens: string
  kind: 'held out' | 'test' | 'source on test'
  values: (number | null)[] // one per layer of the comparison
  biased: boolean // the lens's settings were chosen on held-out scores of these items
  range?: { low: (number | null)[]; high: (number | null)[]; draws: number } // over a search's test draws
}

export interface LensComparison {
  layers: number[]
  lines: CompareLine[]
  gaps: { lens: string; layers: number[]; why: string }[]
  warnings: string[]
}

const foldsOf = (v: ScoredValidation) => foldsBrief(v.folds)

export function compareLenses(chosen: ComparedLens[], axis: string, measure: CompareMeasure): LensComparison {
  const validated = chosen.filter(c => c.validation)
  const layers = [...new Set(validated.flatMap(c => Object.keys(c.validation!.layers).map(Number)))].sort((a, b) => a - b)
  const lines: CompareLine[] = []
  const gaps: LensComparison['gaps'] = []
  const elsewhere: string[] = [] // lenses of designed values fitted on another axis
  for (const { lens, validation, search } of validated) {
    const fitted = lens.answers.values
    if (fitted && fitted.axis !== axis) { elsewhere.push(`${lens.name} (${fitted.axis})`); continue }
    const own = Object.keys(validation!.layers).map(Number).sort((a, b) => a - b)
    const ks = lens.k_per_layer ?? []
    const above: number[] = []
    const values = layers.map(layer => {
      const k = ks[own.indexOf(layer)]
      if (k === undefined) return null
      const entry = validation!.layers[String(layer)]?.[String(k)]
      if (!entry) { above.push(layer); return null }
      return entry.heldout[axis]?.[measure] ?? null
    })
    const biased = !!lens.selection_biased
    const how = fitted ? ' (fitted on the values)' : biased ? ' (settings chosen on held-out scores)' : ''
    lines.push({ name: `${lens.name}${how}`, lens: lens.name, kind: 'held out', values, biased })
    if (above.length) gaps.push({ lens: lens.name, layers: above, why: 'its k there is above 10; validation scores k from 2 to 10' })
    if (search && search.target_axis === axis) {
      const read = (scores: { [m in CompareMeasure]: number | null } | null | undefined) => scores?.[measure] ?? null
      const at = (values: (number | null)[]) => layers.map(layer => {
        const i = search.layers.indexOf(layer)
        return i < 0 ? null : values[i]
      })
      const spread = search.spread
      const draws = search.draws?.length ?? 1
      const range = (who: 'winner' | 'baseline') => (spread && draws > 1 ? {
        low: at(spread.map(row => row[who]?.[measure]?.min ?? null)),
        high: at(spread.map(row => row[who]?.[measure]?.max ?? null)), draws } : undefined)
      lines.push({ name: `${lens.name}, on its test portion`, lens: lens.name, kind: 'test',
        values: at(search.winners.map(w => read(w.test))), biased: false, range: range('winner') })
      lines.push({ name: `${search.source.name}, on the same test portion`, lens: lens.name, kind: 'source on test',
        values: at(search.baseline.layers.map(b => read(b.test))), biased: false, range: range('baseline') })
    }
  }

  const warnings: string[] = []
  const unvalidated = chosen.filter(c => !c.validation).map(c => c.lens.name)
  if (unvalidated.length) warnings.push(`not validated, so not shown: ${unvalidated.join(', ')}`)
  if (elsewhere.length) warnings.push(`scored on the axis it was fitted on only, so not shown on ${axis}: ${elsewhere.join(', ')}`)
  const folds = new Set(validated.map(c => foldsOf(c.validation!)))
  if (folds.size > 1) warnings.push(`held out differently: ${[...folds].join('; ')}`)
  const filters = new Set(validated.map(c => JSON.stringify(c.lens.filters ?? {})))
  if (filters.size > 1) warnings.push('the lenses use different filters')
  const items = new Set(validated.map(c => c.lens.n_items))
  if (items.size > 1) warnings.push(`different numbers of items: ${[...items].join(', ')}`)
  return { layers, lines, gaps, warnings }
}
