// The kit's slider (ARCH-11): one value, its label and its reading, on Radix Slider (arrow keys, Home,
// End, Page Up and Down). `onValueCommit` fires when the value is let go, for changes that cost a
// request; `onValueChange` follows the thumb. The thumb moves at once, whenever its owner answers
// (useOptimisticValue), so an owner that answers late never costs a step. `size` is its track's
// length: narrow where several sliders share a panel's line. `reading` draws something else where the
// value is read (NumberSlider's box to type in), given the value shown and the way to change it.
import { useId, type ReactNode } from 'react'
import { Slider as Primitive } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

export interface SliderProps {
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
  title?: string // a longer explanation of what the value does, as a tooltip on the label
  // `row`: the label, the track and the reading take three columns of the grid the slider sits in
  // (`grid-cols-[auto_auto_auto]` or wider), so a column of sliders lines up
  layout?: 'inline' | 'row'
  reading?: (shown: number, change: (next: number) => void) => ReactNode
}

const TRACK = { wide: 'w-32', narrow: 'w-16' }

export function Slider({ label, value, min, max, step = 1, onValueChange, onValueCommit, format = String, disabled,
                         size = 'wide', layout = 'inline', title, reading }: SliderProps) {
  const id = useId()
  const [shown, change] = useOptimisticValue(value, onValueChange)
  return (
    <span className={layout === 'row' ? 'col-span-3 grid grid-cols-subgrid items-center' : 'inline-flex items-center gap-2'}>
      <span id={id} title={title} className="whitespace-nowrap text-xs text-ink-muted select-none">{label}</span>
      <Primitive.Root value={[shown]} min={min} max={max} step={step} disabled={disabled}
        onValueChange={([next]) => change(next)} onValueCommit={([next]) => onValueCommit?.(next)}
        className={`relative flex h-4 ${TRACK[size]} touch-none select-none items-center data-[disabled]:opacity-50`}>
        <Primitive.Track className="relative h-1 grow rounded-full bg-line">
          <Primitive.Range className="absolute h-full rounded-full bg-accent" />
        </Primitive.Track>
        <Primitive.Thumb aria-labelledby={id} aria-valuetext={format(shown)} className="block h-3.5 w-3.5 rounded-full border border-accent bg-panel shadow
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus" />
      </Primitive.Root>
      {reading ? reading(shown, change)
        : <span className="min-w-8 text-right text-xs tabular-nums text-ink">{format(shown)}</span>}
    </span>
  )
}
