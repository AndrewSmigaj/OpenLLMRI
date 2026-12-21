// What a control shows while its owner catches up (ARCH-11). Rooms keep most values in the page's
// address, and the router redraws the page in a transition: for a moment the owner's value is still
// the old one, and a second press would be read against it (a choice that can't be taken back, a
// slider's step lost, a switch that doesn't switch back). So a control shows a change at once
// (React's optimistic state) and hands it to the owner in a transition; once the owner has redrawn,
// the control shows the owner's value again, whatever that is.
import { startTransition, useOptimistic } from 'react'

// `Shown` is what the control can show (a choice, or none); `Next` is what it can change to.
export function useOptimisticValue<Shown, Next extends Shown = Shown>(
  value: Shown, onChange?: (next: Next) => void,
): [Shown, (next: Next) => void] {
  const [shown, show] = useOptimistic(value)
  const change = (next: Next) => startTransition(() => {
    show(next)
    onChange?.(next)
  })
  return [shown, change]
}
