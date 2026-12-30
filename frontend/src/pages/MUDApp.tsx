// The app's frame: the top bar, a page (Layers, Build or one of the institute's rooms) and the MUD
// terminal's dock, which stays connected while the page changes. The MUD steers the view: an
// `app_command` from the MUD shows a view, and so do `show` commands on the backend's event stream
// (DESIGN.md E7), which also keeps jobs and lenses current; a view opens in a room or in Layers, by
// where the viewer is (utils/rooms.ts: showPath). The institute's layout, its roster and its labs'
// presets are read once here, for the rooms and the jump box.
// Rooms move both ways (ARCH-12): a room page follows the character as it walks in the MUD, a lab
// included, and choosing a room page moves the character there (utils/rooms.ts: followRoom, goFor).
// A page the shell opened itself, by following, is not a chosen one: the character may have walked
// on before that page shows.
// On Layers and Build, until they retire, walking into a lab loads the preset the MUD sends where
// the viewer is, with the terminal folded (utils/labPreset.ts: presetHere).
// A page can fold the terminal's dock, open it, and type a line into it (a simulation room's buttons).
import { useCallback, useEffect, useRef, useState } from 'react'
import { NavigationType, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import { apiClient } from '../api/client'
import type { ConnectionStatus, SendOOB } from '../hooks/useEvennia'
import { useAppEvents, type ShowView } from '../hooks/useAppEvents'
import { useInstituteLayout } from '../hooks/useInstituteLayout'
import { useInstituteRoster } from '../hooks/useInstituteRoster'
import { useLabPresets } from '../hooks/useLabPresets'
import { useViewState, viewQuery } from '../hooks/useViewState'
import type { RoomContext, RoomEnteredPayload } from '../types/evennia'
import type { InstituteLayout, LabPresets } from '../types/institute'
import type { LensSummary } from '../types/lens'
import { presetHere, presetPage, presetView } from '../utils/labPreset'
import { followRoom, goFor, openLocation, roomLocation, showPath, showView } from '../utils/rooms'
import TopBar from '../components/shell/TopBar'
import TerminalDock from '../components/shell/TerminalDock'
import type { TypeLine } from '../components/terminal/MUDTerminal'
import type { Arrival, ShellContext } from '../components/shell/shellContext'

const DOCK_LINE = 28 // pixels: the folded dock's one line

export default function MUDApp() {
  const [view, update] = useViewState()
  const [room, setRoom] = useState<RoomContext | null>(null)
  const roomRef = useRef<RoomContext | null>(null) // the same, read by the handlers below
  const sendRef = useRef<SendOOB | null>(null) // the MUD connection's sender
  const typeRef = useRef<TypeLine | null>(null) // the terminal's own way of typing a line
  const { pathname, state } = useLocation()
  const returned = useNavigationType() === NavigationType.Pop // back or forward in the browser's history
  const [mudStatus, setMudStatus] = useState<ConnectionStatus>('disconnected')
  const [folded, setFolded] = useState(false)
  const dock = usePanelRef()
  const navigation = useRef(0) // drops a room's late reply once another room is entered
  const navigate = useNavigate()

  const layoutRef = useRef<InstituteLayout | null>(null) // the institute, read by `show` below
  const labsRef = useRef<LabPresets>({}) // its labs' presets, the same
  // A `show` command: the view it names, from defaults, in the workspace it names; if it names none,
  // where the viewer is (utils/rooms.ts: showPath)
  const show = useCallback((view: ShowView) => {
    const { workspace, ...state } = view
    const shown = showView(state)
    const pathname = showPath(workspace, window.location.pathname, layoutRef.current, shown.session, labsRef.current)
    navigate({ pathname, search: `?${viewQuery(shown)}` })
  }, [navigate])
  const events = useAppEvents(show)
  const institute = useInstituteLayout(events.open)
  const roster = useInstituteRoster(events.open)
  const layout = institute.report?.layout ?? null
  const labs = useLabPresets(layout, events.open)
  useEffect(() => { layoutRef.current = layout }, [layout])
  useEffect(() => { labsRef.current = labs.presets }, [labs.presets])

  const enter = useCallback((next: RoomContext | null) => {
    roomRef.current = next
    setRoom(next)
  }, [])
  const goTo = useCallback((roomId: string) => sendRef.current?.('institute', [], { cmd: 'go', room: roomId }), [])

  // Choosing a room page moves the character there; a page the shell opened itself, following the
  // character, is not chosen. Only a change of page asks. How the page came to change is read as it
  // stands at that change, so it is not among the reasons for this to run again.
  useEffect(() => {
    const walked = (state as Arrival | null)?.walked === true
    const go = goFor(pathname, roomRef.current?.roomId ?? null, { walked, returned })
    if (go) goTo(go)
  }, [pathname, goTo]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleDock = useCallback(() => {
    if (dock.current?.isCollapsed()) dock.current.expand()
    else dock.current?.collapse()
  }, [dock])

  const handleOOB = useCallback((cmdname: string, args: unknown[], kwargs: Record<string, unknown>) => {
    if (cmdname === 'room_left') { enter(null); return }
    if (cmdname === 'app_command') {
      const command = (args[0] || kwargs || {}) as { verb?: string; view?: ShowView; room?: unknown; at?: unknown }
      if (command.verb === 'show' && command.view) show(command.view)
      // `open`: a room's page at a place in it (the library's section or piece, set from the MUD)
      const place = command.verb === 'open' ? openLocation(command, window.location.pathname, window.location.search, layout) : null
      if (place) navigate(place, { state: { walked: true } satisfies Arrival })
      return
    }
    if (cmdname !== 'room_entered') return
    const payload = (args[0] || kwargs || {}) as RoomEnteredPayload
    const gen = ++navigation.current
    enter({
      role: payload.role === 'researcher' ? 'researcher' : 'visitor',
      roomType: payload.room_type || 'room',
      roomId: payload.room ?? null,
      name: payload.name ?? '',
    })
    const session = payload.session_id
    if (!session || !presetHere(payload, window.location.pathname)) {
      const { go, open } = followRoom(payload, window.location.pathname, layout)
      if (go) goTo(go)
      if (open) navigate(roomLocation(open, window.location.search), { state: { walked: true } satisfies Arrival })
      return
    }
    const lens = payload.viz_preset?.clustering_schema ?? payload.clustering_schema ?? ''
    apiClient.listLenses(session).catch((): LensSummary[] => []).then(found => {
      if (gen !== navigation.current) return
      const legacy = found.find(l => l.name === lens)?.legacy ?? true
      const preset = presetView(session, lens, legacy, payload.viz_preset)
      navigate({ pathname: presetPage(window.location.pathname), search: `?${viewQuery(preset)}` })
      dock.current?.collapse()
    })
  }, [navigate, dock, show, enter, goTo, layout])

  const foldTerminal = useCallback(() => dock.current?.collapse(), [dock])
  const openTerminal = useCallback(() => { if (dock.current?.isCollapsed()) dock.current.expand() }, [dock])
  // A page's line: the dock opens so the line and the MUD's answer show, and the terminal types it
  const typeLine = useCallback((line: string) => {
    openTerminal()
    typeRef.current?.(line)
  }, [openTerminal])
  const context: ShellContext = { room, mudStatus, events, institute, roster, labs, foldTerminal, openTerminal, typeLine }
  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <TopBar view={view} update={update} room={room} mudStatus={mudStatus} events={events} layout={layout} />
      <Group orientation="vertical" className="flex-1 min-h-0">
        <Panel id="workspace" minSize="25">
          <Outlet context={context} />
        </Panel>
        <Separator className="h-1 bg-gray-300 hover:bg-blue-400" />
        <Panel id="dock" panelRef={dock} collapsible collapsedSize={DOCK_LINE} minSize={120} defaultSize="25"
          onResize={() => setFolded(dock.current?.isCollapsed() ?? false)}>
          <TerminalDock folded={folded} onToggle={toggleDock} status={mudStatus} room={room}
            onOOB={handleOOB} onStatus={setMudStatus} sendRef={sendRef} typeRef={typeRef} />
        </Panel>
      </Group>
    </div>
  )
}
