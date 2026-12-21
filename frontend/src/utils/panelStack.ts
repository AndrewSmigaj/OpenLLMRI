// How a stack of folding panels shares its room (ROOM-12): a folded panel keeps its title line, and
// the open ones share the rest in proportion to their sizes. Pure, so it is unit-tested.
export interface StackShare {
  id: string
  folded: boolean
  foldedSize: number // pixels
  share: number // its size when open, relative to the other open panels'
  least?: number // pixels: the size an open panel is given at least, while the stack has the room
}

// Each panel's size as a percentage of the stack, `along` pixels long. With every panel folded there
// is nothing to take the rest: the page keeps one open (the observatory's rule is in readingFolds.ts).
export function stackLayout(panels: StackShare[], along: number): Record<string, number> {
  if (along <= 0) return {}
  const line = (panel: StackShare) => 100 * panel.foldedSize / along
  const lines = panels.filter(p => p.folded).reduce((sum, p) => sum + line(p), 0)
  const rest = Math.max(0, 100 - lines)
  const open = panels.filter(p => !p.folded)
  // The open panels share the rest by their sizes. One whose share would fall under what it is given
  // at least takes that, and the others share what is left; without the room for it, plain shares
  const least = (panel: StackShare) => 100 * (panel.least ?? 0) / along
  let kept = new Map<string, number>()
  const taken = () => [...kept.values()].reduce((sum, size) => sum + size, 0)
  const sharing = () => open.filter(p => !kept.has(p.id))
  for (let round = 0; round < open.length; round++) {
    const shares = sharing().reduce((sum, p) => sum + p.share, 0)
    const short = sharing().filter(p => shares > 0 && (rest - taken()) * p.share / shares < least(p) - 1e-9)
    if (!short.length) break
    for (const panel of short) kept.set(panel.id, least(panel))
  }
  if (taken() > rest || (kept.size === open.length && open.length > 0)) kept = new Map()
  const shares = sharing().reduce((sum, p) => sum + p.share, 0)
  const size = (panel: StackShare) => kept.get(panel.id) ?? (shares > 0 ? (rest - taken()) * panel.share / shares : 0)
  return Object.fromEntries(panels.map(p => [p.id, p.folded ? line(p) : size(p)]))
}

// Which panels a layout shows folded: those at their folded size, within a pixel or two
export function foldedIn(layout: Record<string, number>, panels: Pick<StackShare, 'id' | 'foldedSize'>[], along: number): Record<string, boolean> {
  return Object.fromEntries(panels.map(p => [p.id, (layout[p.id] ?? 0) / 100 * along <= p.foldedSize + 2]))
}
