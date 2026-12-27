// Panels for the rooms that are workbenches (ROOM-12, APP-10): the observatory first, then the lens
// workshop and the simulation rooms. A panel has a title line; it folds to that line, fills the room
// and comes back, and resizes when its divider is dragged. What is folded belongs to the page (its
// address): a stack lays its panels out from that, the folded ones at their title lines and the open
// ones sharing the rest (utils/panelStack.ts), and tells the page when a panel is dragged shut or open.
import { Fragment, useEffect, useRef, type ReactNode } from 'react'
import { Group, Panel, Separator, useGroupRef } from 'react-resizable-panels'
import { useElementSize } from '../../hooks/useElementSize'
import { foldedIn, stackLayout } from '../../utils/panelStack'

export const LINE = 26 // pixels: a panel's title line, all that a folded panel shows
export const STRIP = 26 // pixels: a folded side panel's width

interface PanelLineProps {
  name: string // what the panel is, for the buttons' labels ("Fold 3-D")
  foldName?: string // what its fold button folds, when that is more than the panel (its whole column)
  folded?: boolean
  onFold?: (folded: boolean) => void // left out: the panel doesn't fold
  filled?: boolean
  onFill?: () => void // left out: the panel doesn't fill the room
  label?: ReactNode // shown beside the fold mark in place of the name, folded or not (the tables' tabs)
  children?: ReactNode // the panel's own controls, hidden while it is folded
  actions?: ReactNode // on the right: an export menu
}

export function PanelLine({ name, foldName = name, folded = false, onFold, filled = false, onFill, label, children, actions }: PanelLineProps) {
  return (
    <div className="flex shrink-0 items-center gap-2 overflow-hidden border-b border-line-soft bg-panel-quiet px-1.5"
      style={{ height: LINE }}>
      {onFold ? (
        <button type="button" onClick={() => onFold(!folded)} aria-expanded={!folded}
          aria-label={`${folded ? 'Open' : 'Fold'} ${foldName}`} title={`${folded ? 'Open' : 'Fold'} ${foldName}`}
          className="flex shrink-0 items-center gap-1 rounded-control text-xs font-semibold text-ink
            focus-visible:outline-2 focus-visible:outline-focus">
          <span aria-hidden className={`inline-block text-ink-faint transition-transform ${folded ? '' : 'rotate-90'}`}>▸</span>
          {label === undefined && name}
        </button>
      ) : label === undefined && <span className="shrink-0 text-xs font-semibold text-ink">{name}</span>}
      {label}
      {!folded && children}
      {!folded && (
        // pushed to the right, unless the panel's own controls take the room between
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
          {onFill && (
            <button type="button" onClick={onFill} aria-label={filled ? 'Back to the layout' : `Fill the room with ${name}`}
              title={filled ? 'Back to the layout' : 'Fill the room'}
              className="px-1 text-[13px] leading-none text-ink-faint hover:text-ink
                focus-visible:outline-2 focus-visible:outline-focus">{filled ? '⤡' : '⤢'}</button>
          )}
        </span>
      )}
    </div>
  )
}

export interface StackPanel {
  id: string
  share: number // its size when open, relative to the stack's other panels, until a divider is dragged
  minSize: number // pixels, open: dragged smaller than this, a folding panel snaps shut
  least?: number // pixels, open: what the panel is given at least when the stack is laid out, while there is room
  folded?: boolean
  onFold?: (folded: boolean) => void // left out: the panel doesn't fold
  foldedSize?: number // pixels, folded: the title line, or a side panel's strip
  children: ReactNode // its title line, then its body
}

interface FoldStackProps {
  orientation: 'horizontal' | 'vertical'
  panels: StackPanel[]
  className?: string
  layoutKey?: string // the stack is laid out again when this changes (a panel now needs another height at least)
}

const DIVIDER = 4 // pixels
const dividers = {
  vertical: 'h-1 bg-line hover:bg-focus data-[separator=active]:bg-focus',
  horizontal: 'w-1 bg-line hover:bg-focus data-[separator=active]:bg-focus',
}

// A resizable stack of panels, some of which fold
export function FoldStack({ orientation, panels, className, layoutKey }: FoldStackProps) {
  const group = useGroupRef()
  const element = useRef<HTMLDivElement | null>(null)
  const box = useElementSize(element)
  const along = (orientation === 'vertical' ? box.height : box.width) - DIVIDER * (panels.length - 1)
  const dragged = useRef<Record<string, number>>({}) // each open panel's share, as the dividers left it
  const shares = () => panels.map(p => ({ id: p.id, folded: !!p.folded, foldedSize: p.foldedSize ?? LINE,
    share: dragged.current[p.id] ?? p.share, least: p.least }))
  const folds = panels.map(p => (p.folded ? p.id : '')).join(' ')

  // The page's state leads: lay the stack out again when a panel folds or opens, the room resizes, or
  // the page says so
  useEffect(() => {
    if (along > 0) group.current?.setLayout(stackLayout(shares(), along))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `folds` stands for the panels' fold states
  }, [folds, along, group, layoutKey])

  return (
    <Group orientation={orientation} groupRef={group} elementRef={element} className={className}
      onLayoutChanged={(layout, meta) => {
        if (!meta.isUserInteraction || along <= 0) return
        // dragged: keep the open panels' sizes, and tell the page of a panel dragged shut or open
        const shut = foldedIn(layout, shares(), along)
        panels.forEach(panel => {
          const now = !!panel.onFold && shut[panel.id]
          if (!now) dragged.current[panel.id] = layout[panel.id]
          if (panel.onFold && now !== !!panel.folded) panel.onFold(now)
        })
      }}>
      {panels.map((panel, i) => (
        <Fragment key={panel.id}>
          {i > 0 && <Separator className={dividers[orientation]} />}
          <Panel id={panel.id} minSize={panel.minSize} collapsible={!!panel.onFold} collapsedSize={panel.foldedSize ?? LINE}
            defaultSize={panel.folded ? panel.foldedSize ?? LINE : String(panel.share)}>
            {panel.children}
          </Panel>
        </Fragment>
      ))}
    </Group>
  )
}

// What a folded side panel shows: its name down a narrow strip, which opens it. `side` is the side of
// the room it is on: a panel on the left opens to the right.
export function SideStrip({ name, note, onOpen, side = 'right' }: { name: string; note?: string; onOpen: () => void; side?: 'left' | 'right' }) {
  return (
    <button type="button" onClick={onOpen} aria-expanded={false} aria-label={`Open ${name}`} title={`Open ${name}`}
      className="flex h-full w-full flex-col items-center gap-2 bg-panel-quiet pt-1.5 text-xs text-ink hover:bg-line-soft
        focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus">
      <span aria-hidden className="text-ink-faint">{side === 'left' ? '▸' : '◂'}</span>
      <span className="font-semibold [writing-mode:vertical-rl]">{name}</span>
      {note && <span className="truncate text-ink-muted [writing-mode:vertical-rl]">{note}</span>}
    </button>
  )
}
