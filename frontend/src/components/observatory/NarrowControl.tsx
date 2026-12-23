// The observatory's control for narrowing the view to chosen values of the designed axes (APP-38):
// the charts, the 3-D view and the tables then hold only the items that have them, and the lens stays
// the one fitted on all its items. Its line says how many items are shown and by what choice; opened,
// it lists every designed axis with its values as buttons, each with how many of the lens's items
// have it. Several values of an axis may be chosen, and several axes: an item is kept when, on every
// axis with a choice, its value is one of those chosen. An axis with many values gets a box that
// filters its buttons. Where the legend's press greys the rest (ROOM-32), this leaves it out.
import { useState } from 'react'
import type { AxisCounts } from '../../types/lens'
import { describeKeep, isNarrowed, toggleKept, withoutAxis, type Keep } from '../../utils/narrowing'
import { Button, Popover } from '../controls'

const LONG = 12 // values: past this an axis gets a box that filters its buttons

interface NarrowControlProps {
  axes: Record<string, string[]> // the designed axes with their values, in the lens's order
  counts: AxisCounts | null // how many of the lens's items have each value; null until the items are loaded
  keep: Keep
  shown: number | null // the items the view holds
  total: number | null // the lens's items
  onKeep: (keep: Keep) => void
  disabled: boolean // visitors look
}

interface AxisChoicesProps {
  axis: string
  values: string[]
  counts: Record<string, number>
  chosen: string[]
  onToggle: (value: string) => void
  onAny: () => void
}

function AxisChoices({ axis, values, counts, chosen, onToggle, onAny }: AxisChoicesProps) {
  const [find, setFind] = useState('')
  const long = values.length > LONG
  const wanted = find.trim().toLowerCase()
  // a chosen value stays in sight whatever the box holds
  const listed = long && wanted ? values.filter(value => chosen.includes(value) || value.toLowerCase().includes(wanted)) : values
  return (
    <fieldset className="min-w-0 space-y-1">
      <legend className="flex w-full items-center gap-2 text-[11px]">
        <span className="font-medium text-ink">{axis}</span>
        <span className="text-ink-faint">
          {chosen.length ? `${chosen.length} of ${values.length} values chosen` : `any of ${values.length} values`}
        </span>
        {chosen.length > 0 && (
          <button type="button" onClick={onAny} className="text-accent hover:underline" title={`Keep every value of ${axis} again`}>any</button>
        )}
        {long && (
          <input type="search" value={find} onChange={event => setFind(event.target.value)} aria-label={`Find a value of ${axis}`}
            placeholder="find a value…" className="ml-auto w-36 rounded-control border border-line bg-panel px-1.5 py-0.5 text-[11px] text-ink" />
        )}
      </legend>
      <div className={`flex flex-wrap gap-1 ${long ? 'max-h-24 overflow-auto' : ''}`}>
        {listed.map(value => {
          const on = chosen.includes(value)
          return (
            <button key={value} type="button" aria-pressed={on} onClick={() => onToggle(value)}
              className={`rounded px-1.5 py-0.5 text-[11px] ${on ? 'bg-accent text-on-accent' : 'bg-line-soft text-ink hover:bg-line'}`}>
              {value} <span className="tabular-nums opacity-70">{counts[value] ?? 0}</span>
            </button>
          )
        })}
        {listed.length === 0 && <span className="text-[11px] text-ink-faint">No value holds “{find.trim()}”.</span>}
      </div>
    </fieldset>
  )
}

export default function NarrowControl({ axes, counts, keep, shown, total, onKeep, disabled }: NarrowControlProps) {
  const narrowed = isNarrowed(keep)
  const choice = describeKeep(keep)
  const size = total === null ? '' : narrowed ? `${shown ?? '…'} of ${total}` : `all ${total}`
  return (
    <span className="flex min-w-0 items-center gap-0.5" data-narrowed={narrowed || undefined}>
      <Popover label="Items: the items the view holds"
        trigger={(
          <Button disabled={disabled || !counts} className={narrowed ? 'border-accent' : ''}
            title={narrowed ? `The view holds the items with ${choice}` : 'Narrow the view to the items with chosen values; the lens stays the one fitted on all its items'}>
            <span className="max-w-[300px] truncate">Items: {size}{narrowed ? ` · ${choice}` : ''}</span> ▾
          </Button>
        )}>
        <div className="w-[460px] max-w-[90vw] space-y-2">
          <p className="text-[11px] text-ink-muted">
            The view holds only the items with the values chosen here: the charts, the 3-D view and the tables count them alone.
            The lens stays the one fitted on all {total ?? ''} items.
          </p>
          <div className="max-h-[55vh] space-y-2 overflow-auto pr-1">
            {Object.entries(axes).map(([axis, values]) => (
              <AxisChoices key={axis} axis={axis} values={values} counts={counts?.[axis] ?? {}} chosen={keep[axis] ?? []}
                onToggle={value => onKeep(toggleKept(keep, axis, value))}
                onAny={() => onKeep(withoutAxis(keep, axis))} />
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-line pt-1.5 text-[11px] text-ink-muted">
            <span aria-live="polite">{shown ?? '…'} of {total ?? '…'} items shown</span>
            <Button onClick={() => onKeep({})} disabled={!narrowed}>Show every item</Button>
          </div>
        </div>
      </Popover>
      {narrowed && !disabled && (
        <Button look="quiet" onClick={() => onKeep({})} aria-label="Show every item" title="Show every item again">×</Button>
      )}
    </span>
  )
}
