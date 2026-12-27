// The kit's slider whose number can be typed (ARCH-11, ROOM-38): the kit's slider with a box where
// its value is read. Dragging and the arrow keys move in the slider's steps. A typed number is taken
// on Enter or on leaving the box: kept inside the range and rounded to `precision` decimals (the
// step's own, unless given), so a value between the slider's steps can be set. A text that is not a
// number is dropped, and so is one given up with Escape.
import { useState } from 'react'
import { Slider, type SliderProps } from './Slider'

interface NumberSliderProps extends Omit<SliderProps, 'format' | 'reading'> {
  precision?: number // decimals a typed number keeps
}

const decimalsOf = (step: number) => (String(step).split('.')[1] ?? '').length

// What a typed text becomes: a number inside the range at the precision, or null when it is not a number
function typedNumber(text: string, min: number, max: number, precision: number): number | null {
  const typed = Number(text)
  if (text.trim() === '' || !Number.isFinite(typed)) return null
  return Number(Math.min(max, Math.max(min, typed)).toFixed(precision))
}

interface BoxProps { label: string; value: number; disabled?: boolean; wide: boolean; read: (text: string) => number | null
  onTake: (next: number) => void }

function NumberBox({ label, value, disabled, wide, read, onTake }: BoxProps) {
  const [draft, setDraft] = useState<string | null>(null) // null while the box shows the slider's value
  const take = () => {
    if (draft === null) return
    const next = read(draft)
    setDraft(null)
    if (next !== null && next !== value) onTake(next)
  }
  return (
    <input type="text" inputMode="decimal" aria-label={`${label}, typed`} disabled={disabled} value={draft ?? String(value)}
      onChange={event => setDraft(event.target.value)} onBlur={take} onFocus={event => event.target.select()}
      onKeyDown={event => { if (event.key === 'Enter') take(); else if (event.key === 'Escape') setDraft(null) }}
      className={`${wide ? 'w-12' : 'w-9'} rounded-control border border-line bg-panel px-1 py-0.5 text-right text-xs tabular-nums text-ink
        focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:opacity-50`} />
  )
}

export function NumberSlider({ precision, onValueCommit, ...slider }: NumberSliderProps) {
  const { label, min, max, step = 1, disabled } = slider
  const places = precision ?? decimalsOf(step)
  return (
    <Slider {...slider} onValueCommit={onValueCommit} reading={(shown, change) => (
      <NumberBox label={label} value={shown} disabled={disabled} wide={places > 0 || max >= 100}
        read={text => typedNumber(text, min, max, places)}
        onTake={next => { change(next); onValueCommit?.(next) }} />
    )} />
  )
}
