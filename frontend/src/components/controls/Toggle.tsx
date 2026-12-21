// The kit's toggle (ARCH-11): an on/off switch with its label, on Radix Switch, so it is a switch to
// the keyboard and to screen readers. It switches at once, whenever its owner answers
// (useOptimisticValue).
import { useId } from 'react'
import { Switch } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

interface ToggleProps {
  label: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  disabled?: boolean
}

export function Toggle({ label, checked, onCheckedChange, disabled }: ToggleProps) {
  const id = useId()
  const [shown, change] = useOptimisticValue(checked, onCheckedChange)
  return (
    <span className="inline-flex items-center gap-1.5">
      <Switch.Root id={id} checked={shown} onCheckedChange={change} disabled={disabled}
        className="relative h-4 w-7 shrink-0 rounded-full bg-line transition-colors data-[state=checked]:bg-accent
          focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:opacity-50">
        <Switch.Thumb className="block h-3 w-3 translate-x-0.5 rounded-full bg-white shadow transition-transform
          data-[state=checked]:translate-x-3.5" />
      </Switch.Root>
      <label htmlFor={id} className="text-xs text-ink-muted select-none">{label}</label>
    </span>
  )
}
