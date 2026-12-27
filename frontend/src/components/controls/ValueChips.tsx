// The kit's values that switch on and off (ARCH-11, ROOM-38): a row of values, each a button that is
// pressed or not, on Radix ToggleGroup (the arrow keys move along the row, Space and Enter switch one;
// screen readers hear a group of pressed and unpressed buttons). `add` puts a box after the row for a
// value the row doesn't hold: it is taken on Enter or on leaving the box, and a text its owner can't
// take stays in the box, marked. The owner hears the values that are on, in the row's order with a
// new one last, and keeps them in whatever order it likes. A switch shows at once, whenever the owner
// answers (useOptimisticValue).
import { useId, useState } from 'react'
import { ToggleGroup } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

interface AddBox<T> {
  label: string // what the box is, for screen readers ("Add a neighbours value")
  parse: (text: string) => T | null // the value a text stands for, or null when it can't be taken
  placeholder?: string
}

interface ValueChipsProps<T extends string | number> {
  label: string // what the values are; shown before the row unless `hideLabel`
  choices: T[] // every value in the row, in order
  value: T[] // those switched on
  onChange: (next: T[]) => void
  format?: (value: T) => string
  add?: AddBox<T>
  hideLabel?: boolean
  disabled?: boolean
}

export function ValueChips<T extends string | number>({ label, choices, value, onChange, format = String, add, hideLabel,
                                                        disabled }: ValueChipsProps<T>) {
  const id = useId()
  const [shown, change] = useOptimisticValue(value, onChange)
  const [text, setText] = useState('')
  const [refused, setRefused] = useState(false)
  const take = () => {
    if (!add || text.trim() === '') return
    const next = add.parse(text.trim())
    if (next === null) { setRefused(true); return }
    setText('')
    if (!shown.includes(next)) change([...shown, next])
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span id={id} className={hideLabel ? 'sr-only' : 'whitespace-nowrap text-xs text-ink-muted select-none'}>{label}</span>
      <ToggleGroup.Root type="multiple" role="group" aria-labelledby={id} disabled={disabled} value={shown.map(String)}
        onValueChange={next => change(choices.filter(choice => next.includes(String(choice))))}
        className="inline-flex flex-wrap items-center gap-1 data-[disabled]:opacity-50">
        {choices.map(choice => (
          <ToggleGroup.Item key={String(choice)} value={String(choice)}
            className="min-w-6 rounded-control border border-line bg-panel px-1.5 py-0.5 text-[11px] leading-4 tabular-nums text-ink-muted
              hover:bg-line-soft data-[state=on]:border-accent data-[state=on]:bg-accent-soft data-[state=on]:text-ink
              focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus">
            {format(choice)}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
      {add && (
        <input type="text" aria-label={add.label} aria-invalid={refused || undefined} placeholder={add.placeholder ?? 'add'}
          disabled={disabled} value={text} onChange={event => { setText(event.target.value); setRefused(false) }} onBlur={take}
          onKeyDown={event => { if (event.key === 'Enter') take(); else if (event.key === 'Escape') { setText(''); setRefused(false) } }}
          className="w-12 rounded-control border border-line bg-panel px-1 py-0.5 text-[11px] leading-4 tabular-nums text-ink
            placeholder:text-ink-faint aria-[invalid=true]:border-danger aria-[invalid=true]:text-danger
            focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:opacity-50" />
      )}
    </span>
  )
}
