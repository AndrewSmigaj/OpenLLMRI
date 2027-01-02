// The observatory's 3-D view (DESIGN.md E5): the items' trajectories through the lens's own space
// over the layers in view, with each node marked, what the selection lights and a read step's
// items. Its controls sit on its line: whether a point takes its node's colour or its own (the axis
// itself is set in the room's bar), how far the scene is spread (the layers apart, the clouds' size),
// the nodes' marks and the camera's reset; the rest is under "More". The line ends with a note (the
// layers in view, and the space they are drawn in) that shows whole, or only its start, or not at
// all, by the room the line has (APP-41); the hint and "More" hold all of it. A faint line says what
// nearness means in the view, so that a gap is not read as a measure (ROOM-34).
import { useRef } from 'react'
import type { ReadingSpace, SpaceColour } from '../../hooks/useReadingSpace'
import type { ExportFormat } from '../../utils/exportFigure'
import { reductionForm } from '../../utils/lensKinds'
import TrajectorySpace, { type TrajectoryExport } from '../charts/TrajectorySpace'
import ExportMenu from '../common/ExportMenu'
import { Button, Popover, Segmented, Slider, Toggle } from '../controls'
import { PanelLine } from '../rooms/panels'

interface SpacePanelProps {
  space: ReadingSpace
  layers: number[] // the layers in view
  axis: string // the colour axis's name
  shapeValues?: string[]
  lit: Set<string>
  selected?: ReadonlySet<string> // the nodes the selection is, ringed among the marks
  showRead: boolean // a step read through the lens is shown
  folded: boolean
  onFold?: (folded: boolean) => void
  filled: boolean
  onFill: () => void
  onPick: (probeId: string) => void
  onPickNode: (nodeId: string) => void
  onExport: (format: ExportFormat, handle: TrajectoryExport) => void
  nearness?: string // what this lens's space can be read for, when it is not UMAP's
}

const tenths = (value: number) => value.toFixed(1)
// What the view can and cannot be read for: UMAP keeps neighbourhoods, not distances, and the layers
// are set side by side by the Spacing setting. A lens on another reduction says its own (utils/lensKinds.ts).
export const NEARNESS = reductionForm('umap').nearness

export default function SpacePanel({ space, layers, axis, shapeValues, lit, selected, showRead, folded, onFold, filled, onFill, onPick,
                                     onPickNode, onExport, nearness = NEARNESS }: SpacePanelProps) {
  const handle = useRef<TrajectoryExport | null>(null)
  const { trajectory, sampleSize, settings, change } = space
  // the note on the panel's line: which layers are in view, and what space they are drawn in
  const inView = `layers ${layers[0]}–${layers[layers.length - 1]}`
  const note = `${inView} · ${space.frameNote}`
  return (
    <div className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name="3-D" folded={folded} onFold={onFold} filled={filled} onFill={onFill}
        actions={<ExportMenu formats={['png', 'csv', 'json']} onExport={format => { if (handle.current) onExport(format, handle.current) }} />}>
        <Segmented<SpaceColour> label="Colour by" value={space.colour} onChange={space.setColour}
          choices={[{ value: 'node', label: 'node', title: "Each point in its node's colour, as the charts draw the node" },
            { value: 'axis', label: 'item', title: `Each point in its own colour on the colour axis (${axis}), set in the bar above` }]} />
        <span className="shrink-0" title="The gap between layers, as a factor on the gap that keeps clouds apart">
          <Slider size="narrow" label="Spacing" value={settings.spacing} min={1} max={5} step={0.1} format={tenths}
            onValueChange={spacing => change({ spacing })} />
        </span>
        <span className="shrink-0" title="Each cloud's size, the same on all three axes, so its shape holds">
          <Slider size="narrow" label="Scale" value={settings.scale} min={0.5} max={3} step={0.1} format={tenths}
            onValueChange={scale => change({ scale })} />
        </span>
        <span className="shrink-0" title="Mark each cluster's node at the centre of its members; hover a mark for what the node holds">
          <Toggle label="Clusters" checked={settings.marks} onCheckedChange={marks => change({ marks })} />
        </span>
        <Button look="quiet" onClick={space.refit} title="Put the camera back where it starts">Fit</Button>
        <Popover label="More settings of the 3-D view" trigger={<Button>More ▾</Button>}>
          <div className="w-80 max-w-[90vw] space-y-2">
            {sampleSize > 0 && (
              <div title="How many items to draw; the lit ones always are">
                <Slider label="Trajectories" value={space.shown} min={Math.min(10, sampleSize)} max={sampleSize}
                  onValueChange={space.setShown} format={shown => `${shown} / ${sampleSize}`} />
              </div>
            )}
            <div>
              <Slider label="Points" value={settings.pointSize} min={1} max={10} step={0.5} format={tenths}
                onValueChange={pointSize => change({ pointSize })} />
            </div>
            <Toggle label="Lines" checked={settings.lines} onCheckedChange={lines => change({ lines })} />
            <p className="border-t border-line pt-1.5 text-[11px] text-ink-muted">{note}</p>
          </div>
        </Popover>
        {/* The note gives way whole (APP-41): a box one line high, whose parts wrap out of sight when the
            line has no room for them: the rest first, then the start. The empty first part, a line
            tall, lets the start wrap too, since the first thing on a line never wraps. */}
        <span className="flex h-4 min-w-0 flex-1 flex-wrap overflow-hidden text-[11px] leading-4 text-ink-faint" title={note}>
          <span aria-hidden className="h-4" />
          <span className="whitespace-nowrap">{inView}</span>
          <span className="whitespace-nowrap pl-1">· {space.frameNote}</span>
        </span>
      </PanelLine>
      {!folded && (
        <div className="relative min-h-0 flex-1">
          {trajectory.data && layers.length >= 1 ? (
            <TrajectorySpace data={trajectory.data} layers={layers} settings={settings} fit={space.fit}
              colourOf={space.colourOf} groupOf={space.groupOf} nodeOf={space.nodeOf} markOf={space.markOf}
              shapeOf={space.shapeOf} shapeValues={shapeValues} sampleSize={space.shown}
              lit={lit} selected={selected} showRead={showRead} onPick={onPick} onPickNode={onPickNode} onExportable={made => { handle.current = made }} />
          ) : (
            <p className="p-2 text-xs text-ink-muted">
              {trajectory.missing ? 'This schema was built before its 3-D points were kept.'
                : trajectory.error ?? 'Loading the 3-D view…'}
            </p>
          )}
          {trajectory.data && (
            <p className="pointer-events-none absolute bottom-1 right-2 text-[10px] text-ink-faint">{nearness}</p>
          )}
        </div>
      )}
    </div>
  )
}
