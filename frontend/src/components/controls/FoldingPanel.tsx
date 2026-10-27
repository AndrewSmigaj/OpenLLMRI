// The kit's folding panel (ARCH-11, ROOM-12): a titled panel that folds to its title line, on Radix
// Collapsible. Basic controls sit in panels that start open; `actions` (an export menu, a button) stay
// on the title line.
import type { ReactNode } from 'react'
import { Collapsible } from 'radix-ui'

interface FoldingPanelProps {
  title: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  actions?: ReactNode
  className?: string
}

export function FoldingPanel({ title, children, defaultOpen = true, open, onOpenChange, actions, className = '' }: FoldingPanelProps) {
  return (
    <Collapsible.Root defaultOpen={defaultOpen} open={open} onOpenChange={onOpenChange}
      className={`rounded-control border border-line bg-panel ${className}`}>
      <div className="flex items-center gap-2 px-2 py-1">
        <Collapsible.Trigger className="group flex flex-1 items-center gap-1.5 text-left text-xs font-semibold text-ink
          focus-visible:outline-2 focus-visible:outline-focus">
          <span aria-hidden className="text-ink-faint transition-transform group-data-[state=open]:rotate-90">▸</span>
          {title}
        </Collapsible.Trigger>
        {actions}
      </div>
      <Collapsible.Content className="border-t border-line-soft p-2">{children}</Collapsible.Content>
    </Collapsible.Root>
  )
}
