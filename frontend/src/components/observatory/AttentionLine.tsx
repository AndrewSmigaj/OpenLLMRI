// The attention row's title line (APP-37), under the expert chart: the lens on attention's write
// that holds the same items as the lens in view, folded until opened. With several such lenses the
// line lists them, the newest first; with none it says so and offers to build one, with the lens in
// view's items, hold-out design, seed, lens-wide settings, grouping and k per layer, and shows the build
// as it goes. Visitors look: the offer is off for them. A lens the row cannot copy (a lens of
// designed values, a lens with no k per layer) keeps the button off, with the reason.
import type { ReactNode } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { LensFlowsState } from '../../hooks/useLensFlows'
import type { LensSummary } from '../../types/lens'
import { attentionBuild, attentionBuildRefusal } from '../../utils/attentionRow'
import { Button } from '../controls'

export const ATTENTION = 'Attention' // the row, as its fold names it

// The row as the chart panel reads it
export interface AttentionRowView {
  viewed: LensSummary // the lens in view
  pairs: LensSummary[] // the lenses on attention's write holding its items, the newest first
  lens: LensSummary | null // the one the row shows; null while the row is folded
  state: LensFlowsState | null // its flows, named as the row names its nodes
  quiet: boolean // a step is read through the lens: its items have no place in the row, so nothing is lit
}

interface AttentionLineProps {
  row: AttentionRowView
  height: number
  width: number // the part of the charts in sight
  visitor: boolean
  onShow: (lens: string) => void // the lens to show in the row; '' folds it
  onBuilt: (lens: string) => void // a lens the line built is ready
  children?: ReactNode // the open row's own controls (its export)
}

const WHAT = 'What attention writes for these items at each layer (the layer\'s output, less the layer before, less the experts\' write), '
  + 'grouped as a lens of its own. Its nodes are named with an A: L3A2.'

export default function AttentionLine({ row, height, width, visitor, onShow, onBuilt, children }: AttentionLineProps) {
  const { viewed, pairs, lens, quiet } = row
  const open = !!lens
  const shown = lens ?? pairs[0] // folded, the line names the newest
  const build = pairs.length ? null : attentionBuild(viewed, 'app')
  const runner = useJobRunner(() => { if (build) onBuilt(build.name) })
  const busy = runner.running || runner.starting
  const progress = runner.job?.progress

  return (
    <div className="sticky left-0 z-10 flex items-center gap-2 overflow-hidden bg-panel px-1.5" data-attention-line
      style={{ height, width: width || undefined }}>
      <button type="button" disabled={!shown} onClick={() => onShow(open ? '' : shown.name)} aria-expanded={open}
        aria-label={`${open ? 'Fold' : 'Open'} ${ATTENTION}`} title={`${open ? 'Fold' : 'Open'} ${ATTENTION}: ${WHAT}`}
        className="flex shrink-0 items-center gap-1 rounded-control text-xs font-semibold text-ink
          focus-visible:outline-2 focus-visible:outline-focus disabled:text-ink-muted">
        <span aria-hidden className={`inline-block text-ink-faint transition-transform ${open ? 'rotate-90' : ''}`}>▸</span>
        {ATTENTION}
      </button>
      {shown && (pairs.length > 1 ? (
        <select aria-label="The lens on attention's write" value={shown.name} onChange={event => onShow(event.target.value)}
          className="h-5 min-w-0 rounded-control border border-line bg-panel px-1 text-[11px] text-ink">
          {pairs.map(pair => <option key={pair.name} value={pair.name}>{pair.name}</option>)}
        </select>
      ) : (
        <span className="min-w-0 truncate text-[11px] text-ink" title={WHAT} data-attention-lens>{shown.name}</span>
      ))}
      {shown && !open && <span className="min-w-0 truncate text-[11px] text-ink-muted">what attention writes for the same items</span>}
      {open && quiet && (
        <span className="min-w-0 truncate text-[11px] text-ink-muted" role="note"
          title="A step read through the lens is placed in the lens in view only; the row's lens has not read it">
          the step read through the lens is not placed here
        </span>
      )}
      {!shown && (
        <>
          <span className="min-w-0 truncate text-[11px] text-ink-muted" role="note">
            {busy ? `building ${build?.name ?? 'a lens'}${progress?.total ? `: ${progress.stage} ${progress.done}/${progress.total}` : '…'}`
              : 'no lens on attention\'s write holds these items'}
          </span>
          {!busy && (
            <Button disabled={visitor || !build} onClick={() => { if (build) void runner.start(() => apiClient.buildLens(build)) }}
              title={visitor ? 'Visitors look: building a lens is for researchers'
                : build ? `Builds ${build.name} on attention's write: this lens's items, hold-out design, seed, lens-wide settings, grouping and k per layer. About a minute`
                  : attentionBuildRefusal(viewed) ?? 'Nothing to build from this lens'}>
              Build one
            </Button>
          )}
          {runner.error && <span className="min-w-0 truncate text-[11px] text-danger" role="alert">{runner.error}</span>}
          {runner.job?.state === 'failed' && <span className="min-w-0 truncate text-[11px] text-danger" role="alert">the build failed: {runner.job.error}</span>}
        </>
      )}
      {open && children}
    </div>
  )
}
