// The kit's slider (ARCH-11): one value, its label and its reading, on Radix Slider (arrow keys, Home,
// End, Page Up and Down). `onValueCommit` fires when the value is let go, for changes that cost a
// request; `onValueChange` follows the thumb. The thumb moves at once, whenever its owner answers
// (useOptimisticValue), so an owner that answers late never costs a step. `size` is its track's
// length: narrow where several sliders share a panel's line.
import { useId } from 'react'
import { Slider as Primitive } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onValueChange: (value: number) => void
  onValueCommit?: (value: number) => void
  format?: (value: number) => string
  disabled?: boolean
  size?: 'wide' | 'narrow'
}

const TRACK = { wide: 'w-32', narrow: 'w-16' }

export function Slider({ label, value, min, max, step = 1, onValueChange, onValueCommit, format = String, disabled,
                         size = 'wide' }: SliderProps) {
  const id = useId()
  const [shown, change] = useOptimisticValue(value, onValueChange)
  return (
    <span className="inline-flex items-center gap-2">
      <span id={id} className="whitespace-nowrap text-xs text-ink-muted select-none">{label}</span>
      <Primitive.Root value={[shown]} min={min} max={max} step={step} disabled={disabled}
        onValueChange={([next]) => change(next)} onValueCommit={([next]) => onValueCommit?.(next)}
        className={`relative flex h-4 ${TRACK[size]} touch-none select-none items-center data-[disabled]:opacity-50`}>
        <Primitive.Track className="relative h-1 grow rounded-full bg-line">
          <Primitive.Range className="absolute h-full rounded-full bg-accent" />
        </Primitive.Track>
        <Primitive.Thumb aria-labelledby={id} className="block h-3.5 w-3.5 rounded-full border border-accent bg-panel shadow
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" />
      </Primitive.Root>
      <span className="min-w-8 text-right text-xs tabular-nums text-ink">{format(shown)}</span>
    </span>
  )
}
