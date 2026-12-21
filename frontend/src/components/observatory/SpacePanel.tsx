// The observatory's 3-D view (DESIGN.md E5): the items' trajectories through the lens's own space
// over the layers in view, with what the selection lights and a read step's items. Its controls sit
// on its line: how many trajectories are drawn, and what colours them.
import { useRef } from 'react'
import type { ReadingSpace, SpaceColour } from '../../hooks/useReadingSpace'
import type { ExportFormat } from '../../utils/exportFigure'
import SteppedTrajectoryPlot, { type TrajectoryExport } from '../charts/SteppedTrajectoryPlot'
import ExportMenu from '../common/ExportMenu'
import { Segmented, Slider } from '../controls'
import { PanelLine } from '../rooms/panels'

interface SpacePanelProps {
  space: ReadingSpace
  layers: number[] // the layers in view
  axis: string // the colour axis's name
  shapeValues?: string[]
  lit: Set<string>
  showRead: boolean // a step read through the lens is shown
  folded: boolean
  onFold?: (folded: boolean) => void
  filled: boolean
  onFill: () => void
  onPick: (probeId: string) => void
  onExport: (format: ExportFormat, handle: TrajectoryExport) => void
}

export default function SpacePanel({ space, layers, axis, shapeValues, lit, showRead, folded, onFold, filled, onFill, onPick,
                                     onExport }: SpacePanelProps) {
  const handle = useRef<TrajectoryExport | null>(null)
  const { trajectory, sampleSize } = space
  return (
    <div className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name="3-D" folded={folded} onFold={onFold} filled={filled} onFill={onFill}
        actions={<ExportMenu formats={['png', 'csv', 'json']} onExport={format => { if (handle.current) onExport(format, handle.current) }} />}>
        {sampleSize > 0 && (
          <span title="How many items to draw; the lit ones always are">
            <Slider label="Trajectories" value={space.shown} min={Math.min(10, sampleSize)} max={sampleSize}
              onValueChange={space.setShown} format={shown => `${shown} / ${sampleSize}`} />
          </span>
        )}
        <Segmented<SpaceColour> label="Colour by" value={space.colour} onChange={space.setColour}
          choices={[{ value: 'node', label: 'node' }, { value: 'axis', label: axis }]} />
        <span className="shrink-0 text-[11px] text-ink-faint">layers {layers[0]}–{layers[layers.length - 1]}</span>
        <span className="min-w-0 flex-1 truncate text-[11px] text-ink-faint" title={space.frameNote}>{space.frameNote}</span>
      </PanelLine>
      {!folded && (
        <div className="min-h-0 flex-1 px-2 pb-1">
          {trajectory.data && layers.length >= 1 ? (
            <SteppedTrajectoryPlot data={trajectory.data} layers={layers} colourOf={space.colourOf} groupOf={space.groupOf}
              nodeOf={space.nodeOf} shapeOf={space.shapeOf} shapeValues={shapeValues} sampleSize={space.shown}
              lit={lit} showRead={showRead} onPick={onPick} onExportable={made => { handle.current = made }} />
          ) : (
            <p className="p-2 text-xs text-ink-muted">
              {trajectory.missing ? 'This schema was built before its 3-D points were kept.'
                : trajectory.error ?? 'Loading the 3-D view…'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
