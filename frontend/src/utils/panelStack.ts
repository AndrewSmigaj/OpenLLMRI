// How a stack of folding panels shares its room (ROOM-12): a folded panel keeps its title line, and
// the open ones share the rest in proportion to their sizes. Pure, so it is unit-tested.
export interface StackShare {
  id: string
  folded: boolean
  foldedSize: number // pixels
  share: number // its size when open, relative to the other open panels'
}

// Each panel's size as a percentage of the stack, `along` pixels long. With every panel folded there
// is nothing to take the rest: the page keeps one open (the observatory's rule is in readingFolds.ts).
export function stackLayout(panels: StackShare[], along: number): Record<string, number> {
  if (along <= 0) return {}
  const line = (panel: StackShare) => 100 * panel.foldedSize / along
  const lines = panels.filter(p => p.folded).reduce((sum, p) => sum + line(p), 0)
  const shares = panels.filter(p => !p.folded).reduce((sum, p) => sum + p.share, 0)
  const rest = Math.max(0, 100 - lines)
  return Object.fromEntries(panels.map(p => [p.id, p.folded ? line(p) : shares > 0 ? rest * p.share / shares : 0]))
}

// Which panels a layout shows folded: those at their folded size, within a pixel or two
export function foldedIn(layout: Record<string, number>, panels: Pick<StackShare, 'id' | 'foldedSize'>[], along: number): Record<string, boolean> {
  return Object.fromEntries(panels.map(p => [p.id, (layout[p.id] ?? 0) / 100 * along <= p.foldedSize + 2]))
}
