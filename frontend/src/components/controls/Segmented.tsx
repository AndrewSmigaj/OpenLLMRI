// The kit's segmented control (ARCH-11): one choice among a few, side by side, on Radix ToggleGroup
// (the arrow keys move between the choices, and screen readers hear a group of radio buttons). The
// chosen one takes the room's accent. A choice already made can't be unmade by pressing it again.
// The choice shows at once, whenever its owner answers (useOptimisticValue).
import { useId } from 'react'
import { ToggleGroup } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

export interface Choice<T extends string | number> {
  value: T
  label: string
  title?: string // a longer explanation, as a tooltip
  name?: string // what screen readers hear, when the label alone is too short ("6" -> "6 layers")
}

interface SegmentedProps<T extends string | number> {
  label: string // what is being chosen; shown before the choices unless `hideLabel`
  value: T | null // null when none of the choices is the current one
  choices: Choice<T>[]
  onChange: (value: T) => void
  hideLabel?: boolean
  disabled?: boolean
}

export function Segmented<T extends string | number>({ label, value, choices, onChange, hideLabel, disabled }: SegmentedProps<T>) {
  const id = useId()
  const [shown, change] = useOptimisticValue<T | null, T>(value, onChange)
  return (
    <span className="inline-flex items-center gap-1">
      <span id={id} className={hideLabel ? 'sr-only' : 'whitespace-nowrap text-[11px] text-ink-muted select-none'}>{label}</span>
      <ToggleGroup.Root type="single" aria-labelledby={id} disabled={disabled} value={shown === null ? '' : String(shown)}
        onValueChange={next => {
          const chosen = choices.find(c => String(c.value) === next)
          if (chosen) change(chosen.value)
        }}
        className="inline-flex overflow-hidden rounded-control border border-line bg-panel data-[disabled]:opacity-50">
        {choices.map(choice => (
          <ToggleGroup.Item key={String(choice.value)} value={String(choice.value)} title={choice.title} aria-label={choice.name}
            className="min-w-5 border-l border-line px-1.5 py-0.5 text-[11px] leading-4 text-ink-muted first:border-l-0 hover:bg-line-soft
              data-[state=on]:bg-accent data-[state=on]:text-on-accent
              focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
            {choice.label}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </span>
  )
}
