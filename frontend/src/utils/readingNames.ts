// What the observatory calls a selection and its reports, in headings, buttons and report titles.
import { isClusterPipe } from './network'
import type { Selection } from './selection'

export const nameOf = (selection: Selection | null) => selection?.kind === 'node' ? selection.id
  : selection?.kind === 'link' ? `${selection.source} → ${selection.target}`
  : selection?.kind === 'pipe' ? `${isClusterPipe(selection.id) ? 'cluster pipeline' : 'pipeline'} ${selection.id}` : ''

// A report card's title: the lens's, one of its two networks', or the selection's
export const reportTitle = (cardId: string, selectionName: string) =>
  cardId === 'lens' ? 'Report on this lens' : cardId === 'routes' ? 'Report on the expert network'
    : cardId === 'network' ? 'Report on the network of latent space' : `Report on ${selectionName}`

// 1st, 2nd, 3rd, 11th, 91st
export function ordinal(n: number): string {
  const tens = n % 100
  const end = tens >= 11 && tens <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
  return `${n}${end}`
}
