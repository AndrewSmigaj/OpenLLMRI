// The kit's slider whose number can be typed (ARCH-11, ROOM-38): the kit's slider with a box where
// its value is read. Dragging and the arrow keys move in the slider's steps. A typed number is taken
// on Enter or on leaving the box: kept inside the range and rounded to `precision` decimals (the
// step's own, unless given), so a value between the slider's steps can be set. A text that is not a
// number is dropped, and so is one given up with Escape. With `stops`, the slider moves along those
// values (evenly spaced on the track, however unevenly they sit in the range), so a long range can
// give its useful end room; a typed number may still be any value in the range, and the thumb then
// rests at the nearest stop.
import { useState } from 'react'
import { Slider, type SliderProps } from './Slider'

interface NumberSliderProps extends Omit<SliderProps, 'format' | 'reading'> {
  precision?: number // decimals a typed number keeps
  stops?: readonly number[] // the values the slider moves along, ascending, inside the range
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

// The stop nearest a value (the lower of two equally near)
const nearestStop = (stops: readonly number[], value: number) =>
  stops.reduce((best, stop, i) => (Math.abs(stop - value) < Math.abs(stops[best] - value) ? i : best), 0)

export function NumberSlider({ precision, onValueCommit, stops, ...slider }: NumberSliderProps) {
  const { label, value, min, max, step = 1, disabled, onValueChange } = slider
  const places = precision ?? decimalsOf(step)
  const box = { label, disabled, wide: places > 0 || max >= 100, read: (text: string) => typedNumber(text, min, max, places) }
  if (!stops?.length) {
    return (
      <Slider {...slider} onValueCommit={onValueCommit} reading={(shown, change) => (
        <NumberBox {...box} value={shown} onTake={next => { change(next); onValueCommit?.(next) }} />
      )} />
    )
  }
  // The slider runs over the stops' places; the box reads the value itself, which may sit between two
  const at = nearestStop(stops, value)
  return (
    <Slider {...slider} value={at} min={0} max={stops.length - 1} step={1} format={place => String(stops[place])}
      onValueChange={place => onValueChange(stops[place])} onValueCommit={place => onValueCommit?.(stops[place])}
      reading={shown => (
        <NumberBox {...box} value={shown === at ? value : stops[shown]} onTake={next => { onValueChange(next); onValueCommit?.(next) }} />
      )} />
  )
}
