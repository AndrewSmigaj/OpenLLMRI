// One view of the items against another at one layer, for the selection (ROOM-34): clusters against
// experts, or with the attention row open any two of the three views (APP-37): the lens's clusters,
// the experts, and the nodes of the lens on attention's write. A row per node of the first view that
// the selection's items sit in, a column per node of the second they take, each cell the share of the
// row's items, and a first row with the same shares for every item of the lens, so a node that sends
// its items somewhere far more often than the lens does stands out. With nothing selected it counts
// every item. The layer starts at the selection's and is stepped by hand until the selection changes.
// A row's name selects its node, and a column's its node, each in its own chart.
import { useMemo, useState } from 'react'
import { CROSS_GAP, CROSS_PAIRS, CROSS_SIDES, crossName, crossShort, crossTable, samePair, type CrossPair, type CrossRow } from '../../utils/network'

type Assignments = Record<string, Record<string, number>>

interface CrossTableProps {
  items: string[] // the items counted: the selection's, or every item
  everyItem: string[] // the lens's own items (the kept ones, in a narrowed view)
  every?: string // what those are called: "every item" unless given
  population: string // what the counted items are, in words: "every item", "the 84 items of L12C0"
  pair?: CrossPair // the two views crossed: clusters against experts unless given
  onPair?: (pair: CrossPair) => void // given when the pair can be chosen (the attention row is open)
  rows: Assignments | undefined // each item's node per layer in the rows' view
  columns: Assignments | undefined // and in the columns' view
  rank: number // the expert chart's rank, said when a view is the experts
  layers: number[]
  startLayer: number // where the table opens: the selection's layer, or the first layer in view
  under: string // the selection: a layer stepped to by hand holds until it changes
  titleOf?: (id: string) => string | undefined // a row node's written name: its report's headline
  selected: string
  onSelect: (selection: string) => void
}

const pct = (share: number) => `${Math.round(100 * share)}%`

export default function CrossTable({ items, everyItem, every = 'every item', population, pair = CROSS_PAIRS[0], onPair, rows, columns, rank,
                                     layers, startLayer, under, titleOf, selected, onSelect }: CrossTableProps) {
  const [stepped, setStepped] = useState<{ under: string; layer: number } | null>(null)
  const layer = stepped?.under === under && layers.includes(stepped.layer) ? stepped.layer : startLayer
  const at = layers.indexOf(layer)
  const step = (by: number) => setStepped({ under, layer: layers[Math.min(layers.length - 1, Math.max(0, at + by))] })
  const table = useMemo(() => crossTable(items, layer, rows, columns, everyItem), [items, layer, rows, columns, everyItem])
  const pick = (selection: string) => onSelect(selected === selection ? '' : selection)
  const [down, across] = [CROSS_SIDES[pair.rows], CROSS_SIDES[pair.columns]]
  const name = crossName(pair)
  const ranked = pair.rows === 'experts' || pair.columns === 'experts'
  const stepButton = 'h-5 w-5 rounded border border-line text-ink-muted hover:bg-accent-soft disabled:opacity-40'
  const cells = (row: CrossRow, compare: boolean) => (
    <>
      {row.shares.map((share, i) => {
        const over = compare && share - table.every.shares[i] >= CROSS_GAP
        return <td key={table.columns[i]} className={`px-1.5 text-right ${over ? 'bg-accent-soft font-semibold text-ink' : 'text-ink-muted'}`}>{pct(share)}</td>
      })}
      <td className="px-1.5 text-right text-ink-faint">{pct(row.other)}</td>
      <td className="pl-2 text-right text-ink-muted">{row.items}</td>
    </>
  )
  return (
    <section className="space-y-1 text-[11px] text-ink" aria-label={name}>
      <div className="flex flex-wrap items-center gap-1.5">
        <h4 className="text-xs font-medium">{name}</h4>
        {onPair && (
          <span className="inline-flex gap-0.5" role="group" aria-label="The two views crossed">
            {CROSS_PAIRS.map(offered => {
              const on = samePair(offered, pair)
              return (
                <button key={crossShort(offered)} type="button" aria-pressed={on} aria-label={crossName(offered)} title={crossName(offered)}
                  onClick={() => onPair(offered)}
                  className={`h-5 rounded border px-1 tabular-nums ${on ? 'border-accent bg-accent text-on-accent' : 'border-line text-ink-muted hover:bg-accent-soft'}`}>
                  {crossShort(offered)}
                </button>
              )
            })}
          </span>
        )}
        <button type="button" className={stepButton} onClick={() => step(-1)} disabled={at <= 0} aria-label="The layer before">‹</button>
        <span className="tabular-nums" aria-live="polite">L{layer}</span>
        <button type="button" className={stepButton} onClick={() => step(1)} disabled={at < 0 || at >= layers.length - 1} aria-label="The next layer">›</button>
        <span className="text-ink-muted">
          {population}{ranked ? ` · rank ${rank}` : ''} · each cell the share of its row; marked where it is {Math.round(100 * CROSS_GAP)} points or more over {every}'s
        </span>
      </div>
      {table.counted === 0 ? (
        <p className="text-ink-muted">None of these items has {down.a} and {across.a} at L{layer}.</p>
      ) : (
        <table className="border-collapse tabular-nums">
          <thead>
            <tr>
              <th className="pr-3 text-left font-normal text-ink-muted">{down.one}</th>
              {table.columns.map(column => {
                const id = `L${layer}${across.letter}${column}`
                return (
                  <th key={column} className="px-1.5 text-right font-normal">
                    <button type="button" onClick={() => pick(id)} title={`Select ${id}`}
                      className={`rounded px-0.5 hover:bg-accent-soft ${selected === id ? 'bg-accent text-on-accent' : 'text-ink'}`}>{across.letter}{column}</button>
                  </th>
                )
              })}
              <th className="px-1.5 text-right font-normal text-ink-faint">others</th>
              <th className="pl-2 text-right font-normal text-ink-muted">items</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line-soft">
              <td className="pr-3 text-ink-muted">{every}</td>
              {cells(table.every, false)}
            </tr>
            {table.rows.map(row => {
              const id = `L${layer}${down.letter}${row.node}`
              const title = titleOf?.(id)
              return (
                <tr key={id} className={`border-t border-line-soft ${selected === id ? 'bg-accent-soft' : ''}`}>
                  <td className="max-w-56 truncate pr-3">
                    <button type="button" onClick={() => pick(id)} title={`Select ${id}`} className="rounded px-0.5 font-medium hover:bg-accent-soft">{down.letter}{row.node}</button>
                    {title && <span className="ml-1 text-ink-muted" title={title}>{title}</span>}
                  </td>
                  {cells(row, true)}
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </section>
  )
}
