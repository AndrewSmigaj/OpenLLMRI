// The kit's popover (ARCH-11): content that opens beside its trigger and closes on Escape or a click
// outside, on Radix Popover. The trigger is the caller's own control (a Button, for instance). Its
// label names the popup and the trigger, so two "More" buttons on one screen are told apart by
// assistive technology; a label should start with the trigger's own words.
import type { ReactElement, ReactNode } from 'react'
import { Popover as Primitive } from 'radix-ui'

interface PopoverProps {
  trigger: ReactElement
  children: ReactNode
  align?: 'start' | 'center' | 'end'
  label?: string // names the popup and its trigger for screen readers
}

export function Popover({ trigger, children, align = 'start', label }: PopoverProps) {
  return (
    <Primitive.Root>
      <Primitive.Trigger asChild aria-label={label}>{trigger}</Primitive.Trigger>
      <Primitive.Portal>
        <Primitive.Content align={align} sideOffset={4} aria-label={label}
          className="z-50 rounded-control border border-line bg-panel p-2 text-xs text-ink shadow-lg focus:outline-none">
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}
