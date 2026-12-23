// Brought by attention, on an expert's card (LENS-56): how many of the expert's items are there
// because of their own attention at that layer, beside the layer's share, how many of them would
// still keep the expert among their four (a change of order, not of company), what the brought items
// are by the colour axis, and the items set apart. The count is utils/brought.ts's; the words here
// say what it is a count of. Without a count (a lens with no record of it) the block says why.
import type { BroughtCount } from '../../utils/brought'
import { ordinal } from '../../utils/readingNames'

interface BroughtBlockProps {
  name: string // the expert, as the room names it: L2E5
  layer: number
  expert: number
  rank: number // 1 to 4, or 0 for all four ranks
  count: BroughtCount | null
  why?: string // with no count: why there is none
  axis: string // the colour axis the brought items are broken down by
  narrowed: boolean // the view holds chosen values only
}

const percent = (part: number, whole: number) => (whole > 0 ? `${Math.round(100 * part / whole)}%` : '0%')
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

const TITLE = 'Brought by attention'
const WHAT = 'At each layer the router reads the token after that layer\'s attention. The four experts are worked out again with the '
  + 'item\'s own attention at that layer replaced by its mean over the lens\'s items: an item is brought to an expert when the '
  + 'expert is its expert there and would not be without its own attention.'

export default function BroughtBlock({ name, layer, expert, rank, count, why, axis, narrowed }: BroughtBlockProps) {
  if (!count) {
    return why ? (
      <div className="space-y-0.5 text-[11px] text-ink" data-brought>
        <div className="font-semibold" title={WHAT}>{TITLE}</div>
        <p className="text-ink-muted" data-brought-why>{why}</p>
      </div>
    ) : null
  }
  const all = rank === 0
  const place = all ? 'among their four experts' : `their ${ordinal(rank)} expert`
  const values = Object.entries(count.values).sort((a, b) => b[1] - a[1])
  return (
    <div className="space-y-0.5 text-[11px] text-ink" data-brought>
      <div className="font-semibold" title={WHAT}>{TITLE}</div>
      {count.items === 0 ? <p className="text-ink-muted">No item in view has E{expert} {all ? 'among its four' : `as its ${ordinal(rank)} expert`} at L{layer}.</p> : (
        <>
          <p>
            <span className="font-semibold text-ink" data-brought-count>{count.brought} of {count.items}</span> ({percent(count.brought, count.items)})
            {' '}of {name}'s items are here because of their own attention at L{layer}: with it replaced by the lens's mean, E{expert} would
            not be {place}.
          </p>
          {!all && count.brought > 0 && (
            <p data-brought-still>
              {count.stillAmongFour} of those {count.brought} would still have E{expert} among their four: a change of order, not of company.
            </p>
          )}
          <p className="text-ink-muted" data-brought-layer>
            Across L{layer}, {percent(count.layerBrought, count.layerItems)} of {all
              ? 'the items\' places among their four are held by an expert that would not be there'
              : `the items are brought to ${place}`} ({count.layerBrought} of {count.layerItems}).
          </p>
          {values.length > 0 && (
            <p data-brought-values>
              <span className="text-ink-muted">The brought items by {axis}:</span>{' '}
              {values.map(([value, n]) => `${value} ${n}`).join(' · ')}
            </p>
          )}
          {count.apart > 0 && (
            <p className="text-ink-muted" data-brought-apart
              title="The routing worked out from the stored states is compared with the captured routing; where the two differ the item is not called brought">
              {items(count.apart)} set apart: worked out from the stored states, {count.apart === 1 ? 'its' : 'their'} routing here is not the captured one.
            </p>
          )}
          {narrowed && <p className="text-ink-muted">Counted for the items shown; the mean is the whole lens's.</p>}
        </>
      )}
    </div>
  )
}
