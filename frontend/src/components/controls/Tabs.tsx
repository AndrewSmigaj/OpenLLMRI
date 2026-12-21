// The kit's tabs (ARCH-11), on Radix Tabs (arrow keys move between tabs): `Tabs` holds the value,
// `TabList` the row of `Tab`s, and each `TabPanel` shows when its tab is chosen. When the owner holds
// the value, the chosen tab shows at once, whenever the owner answers (useOptimisticValue).
import type { ComponentProps } from 'react'
import { Tabs as Primitive } from 'radix-ui'
import { useOptimisticValue } from './useOptimisticValue'

export function Tabs({ value, onValueChange, ...props }: ComponentProps<typeof Primitive.Root>) {
  const [shown, change] = useOptimisticValue<string | undefined, string>(value, onValueChange)
  // without a value the tabs keep their own, and only tell the owner
  return <Primitive.Root value={value === undefined ? undefined : shown} onValueChange={value === undefined ? onValueChange : change} {...props} />
}

export function TabList({ className = '', ...props }: ComponentProps<typeof Primitive.List>) {
  return <Primitive.List className={`flex gap-1 border-b border-line ${className}`} {...props} />
}

export function Tab({ className = '', ...props }: ComponentProps<typeof Primitive.Trigger>) {
  return (
    <Primitive.Trigger className={`-mb-px whitespace-nowrap border-b-2 border-transparent px-2.5 py-1 text-xs text-ink-muted hover:text-ink
      data-[state=active]:border-accent data-[state=active]:font-medium data-[state=active]:text-ink
      focus-visible:outline-2 focus-visible:outline-focus ${className}`} {...props} />
  )
}

export function TabPanel({ className = '', ...props }: ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Content className={`focus-visible:outline-2 focus-visible:outline-focus ${className}`} {...props} />
}
