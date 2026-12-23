// The observatory's bar: how the charts are coloured, which items the view holds, what every colour
// means (the legend is always on, APP-13), and which step the selection lights. In view: the colour
// axis, the gradient and stripes; the items the view is narrowed to (APP-38); a press on a value in
// the legend shows it alone (ROOM-32), and while one is shown alone a press beside the legend leaves
// the rest out instead. Under "More": a second axis in the same colour (as lightness, or fading one of
// its values toward grey), the 3-D view's shape axis, and the output column's own colours.
import type { ReactNode } from 'react'
import { GRADIENT_SCHEMES, type GradientScheme } from '../../color/scheme'
import type { AxisControlsState } from '../../hooks/useAxisControls'
import type { ReadingData } from '../../hooks/useReadingData'
import type { StepReading } from '../../hooks/useStepReading'
import { ordinal } from '../../utils/readingNames'
import { Button, Popover, Segmented, Toggle } from '../controls'
import ColourLegend from '../layers/ColourLegend'
import NarrowControl from './NarrowControl'

const select = 'rounded-control border border-line bg-panel px-1.5 py-0.5 text-[11px] text-ink disabled:opacity-50'
const name = 'w-[78px] shrink-0 text-right text-[11px] text-ink-muted'

function Row({ label, children }: { label: string; children: ReactNode }) {
  return <div className="flex items-center gap-2"><span className={name}>{label}</span>{children}</div>
}

function GradientSelect({ label, value, onChange, disabled }: { label: string; value: GradientScheme; onChange: (g: GradientScheme) => void; disabled?: boolean }) {
  return (
    <select aria-label={label} value={value} onChange={e => onChange(e.target.value as GradientScheme)} disabled={disabled} className={select}
      title="The two colours of a two-valued axis (more values take a categorical palette)">
      {Object.entries(GRADIENT_SCHEMES).map(([key, scheme]) => <option key={key} value={key}>{scheme.name}</option>)}
    </select>
  )
}

function MoreColours({ axes }: { axes: AxisControlsState }) {
  const { allAxes, outputAxes, secondAxis } = axes
  const secondValues = secondAxis?.values ?? []
  return (
    <div className="w-[440px] max-w-[90vw] space-y-1.5">
      <Row label="Second axis">
        <select aria-label="Second axis" value={secondAxis?.id ?? 'none'} onChange={e => axes.setSecondAxisId(e.target.value)} className={select}>
          <option value="none">None</option>
          {allAxes.filter(a => a.id !== axes.colorAxis?.id).map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Row>
      {secondAxis && (
        <Row label="shown as">
          <Segmented label="The second axis is shown as" hideLabel value={axes.fadeValue ? 'fading' : 'lightness'}
            onChange={as => axes.setFadeValue(as === 'fading' ? secondValues[0] ?? '' : '')}
            choices={[
              { value: 'lightness', label: 'lightness', title: 'Hue shows the colour axis, lightness the second axis (a square legend)' },
              { value: 'fading', label: 'fading', title: 'Items with this value fade toward grey (the old ambiguity blend)' },
            ]} />
          {axes.fadeValue && (
            <select aria-label="The value that fades" value={axes.fadeValue} onChange={e => axes.setFadeValue(e.target.value)} className={select}>
              {secondValues.map(v => <option key={v} value={v}>{v}</option>)}
            </select>
          )}
        </Row>
      )}
      <Row label="Shape (3-D)">
        <select aria-label="Shape axis of the 3-D view" value={axes.shapeAxisId} onChange={e => axes.setShapeAxisId(e.target.value)} className={select}>
          <option value="none">None</option>
          {allAxes.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Row>
      <div className={`space-y-1.5 border-t border-line pt-1.5 ${outputAxes.length ? '' : 'pointer-events-none opacity-40'}`}>
        <div className="text-[10px] font-medium uppercase tracking-wide text-ink-faint">Output column</div>
        <Row label="Colour axis">
          <select aria-label="Output column's colour axis" value={axes.outputChoice.axis} onChange={e => axes.setOutputColorAxisId(e.target.value)}
            disabled={!outputAxes.length} className={select}>
            <option value="">Match input</option>
            {outputAxes.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
          <GradientSelect label="Output column's gradient" value={axes.outputChoice.gradient} onChange={axes.setOutputGradient}
            disabled={!outputAxes.length} />
        </Row>
        <Row label="Second axis">
          <select aria-label="Output column's second axis" value={axes.outputChoice.axis2} onChange={e => axes.setOutputColorAxis2Id(e.target.value)}
            disabled={!outputAxes.length || !axes.outputChoice.axis} className={select}>
            <option value="none">None</option>
            {outputAxes.filter(a => a.id !== axes.outputChoice.axis).map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
          </select>
          <span className="text-[10px] text-ink-faint">as lightness</span>
        </Row>
      </div>
    </div>
  )
}

interface StepsProps {
  label: string // 'Tick' for an agent run, 'Step' for a sentence run
  steps: number[]
  step: number | null
  onStep: (step: number | null) => void
  reading: StepReading
  disabled: boolean // visitors look, they don't start jobs
}

// Which step the selection lights (DESIGN.md E5): every step, or one. A step the lens doesn't cover
// is read through it once (a background job), and how far out its items sit is said beside it
function Steps({ label, steps, step, onStep, reading, disabled }: StepsProps) {
  const { covered, listed, runner, error } = reading
  const job = runner.job
  const progress = job?.progress?.total ? ` ${job.progress.stage} ${job.progress.done}/${job.progress.total}` : ''
  const lower = label.toLowerCase()
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
      <Segmented label={label} value={step === null ? 'all' : String(step)} onChange={next => onStep(next === 'all' ? null : Number(next))}
        choices={[{ value: 'all', label: 'all', title: `Every ${lower}`, name: `Every ${lower}` },
          ...steps.map(s => ({ value: String(s), label: String(s), name: `${label} ${s}` }))]} />
      {step !== null && !covered && !listed && !runner.running && (
        <Button onClick={reading.read} disabled={disabled || runner.starting}
          title={`The lens wasn't built on ${lower} ${step}: place its items in the lens's space, layer by layer`}>
          Read {lower} {step} through this lens
        </Button>
      )}
      {runner.running && <span>reading{progress}…</span>}
      {listed && (
        <span className={listed.far_out ? 'text-amber-700' : ''}
          title="How far out the read items sit, in the residual stream: their median among the lens's own items' distances to their neighbours, at the farthest layer. Beyond the 75th percentile, the lens is reading outside the context it was built from.">
          read through the lens{listed.far_out ? ', far out' : ''}
          {listed.far_out && listed.max_median_percentile !== null && ` (median at the ${ordinal(Math.round(listed.max_median_percentile))} percentile)`}
        </span>
      )}
      {(error || runner.error) && <span className="text-danger">{error || runner.error}</span>}
    </span>
  )
}

interface ViewBarProps {
  axes: AxisControlsState
  narrowing: ReadingData['narrowing'] // the items the view holds
  answers: string[] // the output column's categories, for the legend
  steps: Omit<StepsProps, 'disabled'> | null // null: the capture has one step, or none
  visitor: boolean
}

export default function ViewBar({ axes, narrowing, answers, steps, visitor }: ViewBarProps) {
  const colourAxis = axes.input.axis
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-line bg-panel px-2 py-1">
      <span className="flex items-center gap-1.5">
        <label className="flex items-center gap-1.5 text-[11px] text-ink-muted">
          Colour
          <select value={axes.colorAxis?.id ?? ''} onChange={e => axes.setColorAxisId(e.target.value)} disabled={visitor} className={select}>
            {axes.allAxes.length === 0 && <option value="">No axes</option>}
            {axes.allAxes.map(axis => <option key={axis.id} value={axis.id}>{axis.label}</option>)}
          </select>
        </label>
        <GradientSelect label="Gradient" value={axes.gradient} onChange={axes.setGradient} disabled={visitor} />
        <span title="Nodes show their exact shares as bands">
          <Toggle label="Stripes" checked={axes.stripes} onCheckedChange={axes.setStripes} disabled={visitor} />
        </span>
        <Popover label="More colour settings" trigger={<Button disabled={visitor}>More ▾</Button>}>
          <MoreColours axes={axes} />
        </Popover>
      </span>
      <NarrowControl axes={axes.axisValues} counts={narrowing.counts} keep={narrowing.keep} shown={narrowing.count} total={narrowing.total}
        onKeep={keep => narrowing.set(keep)} disabled={visitor} />
      {/* the legend takes the rest of the line, or a line of its own when little is left beside the controls */}
      <div className="flex min-w-[24rem] flex-1 flex-wrap items-start gap-x-2 gap-y-1">
        <ColourLegend input={axes.input} output={axes.output} stripes={axes.stripes} answers={answers}
          onOnly={visitor ? undefined : axes.setOnly} />
        {axes.only && !visitor && (
          <Button look="quiet" onClick={() => narrowing.set({ ...narrowing.keep, [colourAxis]: [axes.only] }, { only: '' })}
            title={`Narrow the view to ${axes.only}: the other items are left out of the charts, the 3-D view and the tables, where now they are greyed`}>
            leave the rest out
          </Button>
        )}
      </div>
      {steps && <Steps {...steps} disabled={visitor} />}
    </div>
  )
}
