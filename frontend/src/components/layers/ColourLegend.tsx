// The legend, always on: what every colour means. One axis gets a swatch per value; two axes in
// one colour get a square grid (hue across, lightness down); fade mode shows a faded swatch. The
// output column's colours follow: its own axis's, or its categories in the colour axis's colours.
// Given `onOnly`, each value of the colour axis is a button that shows that value alone (ROOM-32).
import type { ReactNode } from 'react'
import { answerColours, legendOf, type ColourSpec, type Legend } from '../../color/scheme'

const swatch = (color: string) => (
  <span className="inline-block w-3 h-3 rounded-sm border border-gray-300 flex-shrink-0" style={{ backgroundColor: color }} />
)

// What shows a value alone: its entry is pressed, and the others are dimmed until it is pressed again
interface Alone { only: string; onOnly: (value: string) => void }

function Entry({ label, alone, children }: { label: string; alone?: Alone; children: ReactNode }) {
  if (!alone) return <>{children}</>
  const pressed = alone.only === label
  return (
    <button type="button" aria-pressed={pressed} onClick={() => alone.onOnly(label)}
      title={pressed ? 'Show every value again' : `Show ${label} alone, the rest greyed`}
      className={`flex items-center gap-1 rounded-sm px-0.5 hover:bg-gray-100 ${pressed ? 'font-semibold ring-1 ring-gray-400' : ''} ${alone.only && !pressed ? 'opacity-45' : ''}`}>
      {children}
    </button>
  )
}

function LegendBlock({ title, legend, alone }: { title: string; legend: Legend; alone?: Alone }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-[11px] font-medium text-gray-600 whitespace-nowrap pt-px">{title}: {legend.axis}</span>
      {legend.grid ? (
        <table className="text-[10px] text-gray-600 border-separate" style={{ borderSpacing: 2 }}>
          <thead>
            <tr>
              <th className="font-normal text-gray-400 text-left pr-1">{legend.grid.second} ↓</th>
              {legend.entries.map(e => <th key={e.label} className="font-normal px-0.5"><Entry label={e.label} alone={alone}>{e.label}</Entry></th>)}
            </tr>
          </thead>
          <tbody>
            {legend.grid.rows.map((row, r) => (
              <tr key={row}>
                <td className="pr-1">{row}</td>
                {legend.grid!.cells[r].map((color, c) => (
                  <td key={c} className="text-center"><span className="inline-block w-5 h-3 rounded-sm border border-gray-300" style={{ backgroundColor: color }} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
          {legend.entries.map(e => (
            <span key={e.label} className="flex items-center gap-1 text-[11px] text-gray-600">
              <Entry label={e.label} alone={alone}>{swatch(e.color)}{e.label}</Entry>
            </span>
          ))}
        </div>
      )}
      {legend.fade && (
        <span className="flex items-center gap-1 text-[11px] text-gray-500 whitespace-nowrap">
          {swatch(legend.fade.color)} faded: {legend.fade.label}
        </span>
      )}
    </div>
  )
}

export default function ColourLegend({ input, output, stripes, answers, onOnly }: {
  input: ColourSpec; output: ColourSpec | null; stripes: boolean
  answers: string[] // the output column's categories
  onOnly?: (value: string) => void // a press on a value of the colour axis shows it alone, or all again
}) {
  const colours = answerColours(input, answers)
  const byCategory: Legend = { axis: 'category', entries: [...answers].sort().map(a => ({ label: a, color: colours[a] })) }
  return (
    <div className="flex flex-wrap items-start gap-x-6 gap-y-1">
      <LegendBlock title="Colour" legend={legendOf(input)} alone={onOnly && { only: input.only ?? '', onOnly }} />
      {stripes && <span className="text-[11px] text-gray-500">Stripes: each node's bands are its exact shares</span>}
      {output && <LegendBlock title="Output" legend={legendOf(output)} />}
      {!output && answers.length > 0 && <LegendBlock title="Output" legend={byCategory} />}
    </div>
  )
}
