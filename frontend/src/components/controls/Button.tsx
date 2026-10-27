// The kit's button (ARCH-11). `main` takes the room's accent, `plain` is the everyday one, `quiet`
// sits in toolbars. `asChild` lends the look to a link (Radix Slot), so a link that moves you is a
// link to assistive technology and a button to the eye.
import type { ComponentProps } from 'react'
import { Slot } from 'radix-ui'

type Look = 'main' | 'plain' | 'quiet'
type Size = 'xs' | 'sm'

interface ButtonProps extends ComponentProps<'button'> {
  look?: Look
  size?: Size
  asChild?: boolean
}

const LOOKS: Record<Look, string> = {
  main: 'bg-accent text-on-accent border-accent hover:brightness-110',
  plain: 'bg-panel text-ink border-line hover:bg-panel-quiet',
  quiet: 'bg-transparent text-ink-muted border-transparent hover:bg-line-soft hover:text-ink',
}
const SIZES: Record<Size, string> = { xs: 'px-2 py-0.5 text-xs', sm: 'px-3 py-1 text-sm' }

export function Button({ look = 'plain', size = 'xs', asChild = false, className = '', type, ...props }: ButtonProps) {
  const style = `inline-flex items-center gap-1 rounded-control border font-medium whitespace-nowrap
    focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
    disabled:pointer-events-none disabled:opacity-50 ${LOOKS[look]} ${SIZES[size]} ${className}`
  if (asChild) return <Slot.Root className={style} {...props} />
  return <button type={type ?? 'button'} className={style} {...props} />
}
