// The lens workshop's body (ROOM-4, ROOM-38): where a capture's lenses are made and judged. Left, the
// list of the capture's lenses by approach; right, the bench for the chosen one. The capture and the
// chosen lens are the top bar's, kept in the address with the open panels (`open`), so a link, a
// reload or a `show` command reopens the room as it was. The room opens with the terminal folded, as
// the observatory does; walked into through the terminal, it leaves the terminal as it is.
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/controls'
import RoomHint from '../components/rooms/RoomHint'
import { FoldStack, PanelLine, STRIP, SideStrip } from '../components/rooms/panels'
import { useShell, type Arrival } from '../components/shell/shellContext'
import LensBench from '../components/workshop/LensBench'
import LensList from '../components/workshop/LensList'
import { useCaptureLenses } from '../hooks/useCaptureLenses'
import { useViewState, viewQuery, type OpenPanel } from '../hooks/useViewState'
import type { LensSummary } from '../types/lens'
import type { GlancePick } from '../utils/layerGlance'
import { observatoryPath } from '../utils/rooms'
import { benchOpen, toggleOpen } from '../utils/workshopPanels'

const LIST = 'Lenses'

export default function Workshop() {
  const [view, update] = useViewState()
  const { room, foldTerminal, institute } = useShell()
  const navigate = useNavigate()
  const walked = (useLocation().state as Arrival | null)?.walked === true
  // once, when the room opens: the terminal opened by hand afterwards stays open
  useEffect(() => { if (!walked) foldTerminal() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const capture = useCaptureLenses(view.session)
  const [listFolded, setListFolded] = useState(false)
  const [rebuildFrom, setRebuildFrom] = useState<LensSummary | null>(null) // the lens the build form starts from
  const bench = useRef<HTMLDivElement | null>(null)
  useEffect(() => setRebuildFrom(null), [view.session])

  if (!view.session) return <RoomHint>Choose a capture in the top bar to see its lenses and make new ones.</RoomHint>
  const visitor = room?.role === 'visitor' // visitors only look
  const { lenses } = capture
  const chosen = lenses?.find(lens => lens.name === view.lens && !!lens.legacy === view.legacy) ?? null
  const open = benchOpen(view.open, lenses)
  const setOpen = (panel: OpenPanel, on: boolean) => update({ open: toggleOpen(open, panel, on) })
  const toTop = () => bench.current?.scrollTo?.({ top: 0, behavior: 'smooth' })
  const atTop = (panel: OpenPanel) => { setOpen(panel, true); toTop() }
  const choose = (lens: LensSummary) => update({ lens: lens.name, legacy: !!lens.legacy, sel: '', step: null })
  // The lens read in the observatory: from its first layer with nothing chosen, or at a node (a point clicked in its layers at a glance)
  const observe = (name: string, legacy: boolean, at: GlancePick = { layer: 0, sel: '' }) => navigate({
    pathname: observatoryPath(institute.report?.layout ?? null),
    search: `?${viewQuery({ ...view, lens: name, legacy, step: null, ...at })}`,
  })

  const list = (
    <div className="flex h-full min-h-0 flex-col bg-panel">
      <PanelLine name={LIST} onFold={setListFolded} />
      <div className="flex shrink-0 flex-wrap gap-1 border-b border-line-soft p-2">
        <Button onClick={() => atTop('build')} disabled={visitor} title="Make a lens on this capture: nodes per layer, one mass-mean axis, or a direction for each designed value">
          New lens
        </Button>
        <Button onClick={() => atTop('compare')} title="Held-out scores per layer for several lenses on one chart">Compare</Button>
      </div>
      <LensList lenses={lenses} chosen={chosen} onChoose={choose} disabled={visitor} />
    </div>
  )
  return (
    <FoldStack orientation="horizontal" className="h-full" panels={[
      { id: 'list', share: 22, minSize: 180, folded: listFolded, onFold: setListFolded, foldedSize: STRIP,
        children: listFolded ? <SideStrip name={LIST} note={view.lens} side="left" onOpen={() => setListFolded(false)} /> : list },
      { id: 'bench', share: 78, minSize: 520,
        children: <LensBench session={view.session} capture={capture} chosen={chosen} named={view.lens} open={open} onOpen={setOpen}
          view={view} update={update}
          visitor={visitor} rebuildFrom={rebuildFrom} scroller={bench}
          onRebuild={lens => { setRebuildFrom(lens); if (lens) atTop('build') }}
          onObserve={(lens, at) => observe(lens.name, !!lens.legacy, at)} onBuilt={name => { setRebuildFrom(null); observe(name, false) }}
          onFittedBuilt={name => { // the new lens goes on the bench with its results; the form stays for the next one
            capture.reload()
            update({ lens: name, legacy: false, sel: '', step: null, open: toggleOpen(open, 'results', true) })
          }}
          onTuned={name => {
            capture.reload()
            update({ lens: name, legacy: false, sel: '', step: null, open: toggleOpen(toggleOpen(open, 'tune', false), 'tuning', true) })
          }} /> },
    ]} />
  )
}
