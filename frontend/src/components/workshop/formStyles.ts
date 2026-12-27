// What the workshop's forms share: a labelled field, a typed box or a select, a small heading, a
// note and a problem line, on the design tokens so they take the room's accent.
export const FIELD = 'inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-ink-muted'
const BOX_SHAPE = `rounded-control border text-ink
  focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus disabled:opacity-50`
export const BOX = `${BOX_SHAPE} border-line bg-panel px-1.5 py-0.5 text-xs`
// A number box in a table's narrow cell: two digits wide, without the browser's own step arrows
// (they would hide the digits; the arrow keys still step the number). Plain, or marked when its
// number differs from the one it started with.
const CELL_BOX = `${BOX_SHAPE} w-8 px-0.5 py-0.5 text-center text-[11px] tabular-nums
  [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`
export const cellBox = (marked: boolean) => `${CELL_BOX} ${marked ? 'border-accent bg-accent-soft' : 'border-line bg-panel'}`
export const HEADING = 'text-[10px] font-semibold uppercase tracking-wide text-ink-faint'
export const NOTE = 'text-[11px] text-ink-muted'
export const PROBLEM = 'text-[11px] text-danger'
// A grid whose sliders (laid out as rows) line up: label, track, typed number. The label's column is
// fixed, so two such grids line up with each other when one wraps under the other.
export const SLIDERS = 'grid w-fit grid-cols-[5.5rem_auto_auto] content-start items-center gap-x-2 gap-y-1.5'
