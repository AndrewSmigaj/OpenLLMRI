// What a node of a lens of designed values stands for (LENS-62, LENS-63). Such a lens's nodes are its
// values, in the lens's own order: node 2 at any layer holds the items the lens answers with its third
// value there, each item answered by the fit that did not see it. So a node holds what the lens gets
// right and what it takes for that value. Here, as pure functions asked of what the lens answers
// (LENS-61): the value a node stands for, and what the observatory says of a node, of a route and
// beside its cluster chart. Any other lens gets nothing from them, and is worded as before.
import type { LensAnswers } from '../types/lens'
import { parseNodeId, type Selection } from './selection'

type Fitted = LensAnswers['values'] | undefined

// The value a cluster node stands for ("L7C2": the lens's third value). Nothing for a lens that found
// its own groups, for an expert or an output node, and for a node past the lens's values
export function nodeValue(fitted: Fitted, id: string): string | undefined {
  const at = fitted ? parseNodeId(id) : null
  return at?.kind === 'cluster' ? fitted?.values[at.index] : undefined
}

const layerOf = (id: string) => parseNodeId(id)?.layer

// A hover's first line for a node ("L7C2") or a route ("L7C2>L8C0") of such a lens
export function valueName(fitted: Fitted, kind: 'node' | 'link', id: string): string | undefined {
  if (kind === 'node') {
    const value = nodeValue(fitted, id)
    return value === undefined ? undefined : `items answered ${value}, held out`
  }
  const [source, target] = id.split('>')
  const [from, to] = [nodeValue(fitted, source), nodeValue(fitted, target ?? '')]
  return from === undefined || to === undefined ? undefined
    : `answered ${from} at L${layerOf(source)}, ${to} at L${layerOf(target)}`
}

// A card's sentence for the selection, as markdown: what a node holds, or what a route's items were
// answered at its two ends. Nothing for an item, a pipeline, or a route into the output column
export function valueCardLine(fitted: Fitted, selection: Selection | null): string | undefined {
  if (selection?.kind === 'node') {
    const value = nodeValue(fitted, selection.id)
    return value === undefined ? undefined
      : `The items this lens answers **${value}** at layer ${layerOf(selection.id)}. Each item is answered by the fit that did not see it, `
        + `so the node holds what the lens gets right and what it takes for ${value}.`
  }
  if (selection?.kind === 'link') {
    const [from, to] = [nodeValue(fitted, selection.source), nodeValue(fitted, selection.target)]
    return from === undefined || to === undefined ? undefined
      : `The items this lens answers **${from}** at layer ${layerOf(selection.source)} and **${to}** at layer ${layerOf(selection.target)}.`
  }
  return undefined
}

// Beside the cluster chart's title: what a node is in this lens
export const valuesChartNote = (fitted: Fitted): string | undefined =>
  (fitted ? `each node is one value of ${fitted.axis}: the items answered with it, held out` : undefined)

// Where a report would be, for a lens fitted on the designed values: the backend refuses its cards
// for the same reason (reports describe what a lens found without the labels)
export const NO_REPORTS = 'No reports on this lens: reports describe what a lens found without the labels, and this one was fitted on '
  + 'them. Its scores are its results, in the lens workshop.'
