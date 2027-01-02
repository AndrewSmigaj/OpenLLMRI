// @vitest-environment jsdom
// The app's shell, with the terminal, the top bar and the institute's data replaced: what it sends
// the MUD when the character walks and when the reader chooses a page (ARCH-12, ROOM-9).
import '../test/dom'
import { useEffect, useLayoutEffect } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient } from '../api/client'
import { pageSignal } from '../api/pageScope'
import type { SendOOB } from '../hooks/useEvennia'
import { LAYOUT_REPLY } from '../test/instituteReplies'
import MUDApp from './MUDApp'

type OOB = (cmdname: string, args: unknown[], kwargs: Record<string, unknown>) => void

// The MUD's side of the terminal: `oob` is what the shell hears, `send` what it says
const mud = vi.hoisted(() => ({ oob: null as OOB | null, send: vi.fn() }))

vi.mock('../components/shell/TerminalDock', () => ({
  default: function Dock({ onOOB, sendRef }: { onOOB: OOB; sendRef: { current: SendOOB | null } }) {
    useEffect(() => {
      mud.oob = onOOB
      sendRef.current = mud.send
    })
    return null
  },
}))
vi.mock('../components/shell/TopBar', () => ({ default: () => null }))
vi.mock('react-resizable-panels', () => ({
  Group: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Panel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Separator: () => null,
  usePanelRef: () => ({ current: null }),
}))
vi.mock('../hooks/useAppEvents', () => ({ useAppEvents: () => ({ open: true }) }))
vi.mock('../hooks/useInstituteLayout', () => ({ useInstituteLayout: () => ({ report: LAYOUT_REPLY }) }))
vi.mock('../hooks/useInstituteRoster', () => ({ useInstituteRoster: () => ({}) }))
vi.mock('../hooks/useLabPresets', () => ({ useLabPresets: () => ({ presets: {} }) }))

// What happens the moment a page shows, before the shell's own rules for a changed page run: a
// message from the MUD that arrives just then
let onShown: ((pathname: string) => void) | null = null

function Where() {
  const { pathname } = useLocation()
  useLayoutEffect(() => { onShown?.(pathname) }, [pathname])
  return (
    <div>
      <p data-testid="where">{pathname}</p>
      <Link to="/rooms/library">the library's page</Link>
      <Link to={{ search: '?session=s1' }}>another view of this page</Link>
    </div>
  )
}

const names = Object.fromEntries(LAYOUT_REPLY.layout!.rooms.map(room => [room.id, room.name]))
const entered = (room: string) => mud.oob!('room_entered', [{ room, name: names[room], room_type: 'room', role: 'visitor' }], {})
const shown = (pathname: string) => waitFor(() => expect(screen.getByTestId('where').textContent).toBe(pathname))
const GO = (room: string) => ['institute', [], { cmd: 'go', room }]

// The shell on the entrance hall's page, with the character standing in the hall
async function inTheHall() {
  window.history.pushState(null, '', '/rooms/entrance_hall')
  render(<BrowserRouter><Routes><Route element={<MUDApp />}><Route path="*" element={<Where />} /></Route></Routes></BrowserRouter>)
  await waitFor(() => expect(mud.oob).not.toBeNull())
  act(() => entered('entrance_hall'))
  await shown('/rooms/entrance_hall')
  expect(mud.send).not.toHaveBeenCalled()
}

describe('the shell, as the character walks and the reader chooses', () => {
  beforeEach(() => { mud.oob = null; mud.send.mockClear(); onShown = null })
  afterEach(() => { onShown = null; vi.restoreAllMocks() })

  it("follows the character into a lab, and loads nothing from the MUD's message: the lab's page asks the backend itself", async () => {
    const lenses = vi.spyOn(apiClient, 'listLenses').mockResolvedValue([])
    await inTheHall()
    // as a MUD older than the retirement sent it, with the preset's fields: they are not read
    const lab = { room: 'polysemy_lab', name: names.polysemy_lab, room_type: 'micro_world', role: 'visitor',
      session_id: 'session_1434a9be', clustering_schema: 'an_old_schema', viz_preset: { primary_axis: 'label' } }
    act(() => mud.oob!('room_entered', [lab], {}))
    await shown('/rooms/polysemy_lab')
    expect(window.location.search).toBe('')
    expect(lenses).not.toHaveBeenCalled()
  })

  it("follows nothing, and loads nothing, from an address that is no room's", async () => {
    const lenses = vi.spyOn(apiClient, 'listLenses').mockResolvedValue([])
    await inTheHall()
    act(() => window.history.pushState(null, '', '/layers'))
    act(() => mud.oob!('room_entered', [{ room: 'polysemy_lab', name: names.polysemy_lab, room_type: 'micro_world', role: 'visitor',
      session_id: 'session_1434a9be' }], {}))
    await new Promise(done => setTimeout(done, 20))
    expect(lenses).not.toHaveBeenCalled()
    expect(`${window.location.pathname}${window.location.search}`).toBe('/layers')
  })

  it("ends the reads the page has out when the address's room changes, and not when only its view does [APP-42]", async () => {
    await inTheHall()
    const inTheHallsPage = pageSignal()
    await userEvent.click(screen.getByRole('link', { name: 'another view of this page' }))
    await waitFor(() => expect(window.location.search).toBe('?session=s1'))
    expect(pageSignal()).toBe(inTheHallsPage)
    expect(inTheHallsPage.aborted).toBe(false)
    await userEvent.click(screen.getByRole('link', { name: "the library's page" }))
    await shown('/rooms/library')
    expect(inTheHallsPage.aborted).toBe(true)
    expect(pageSignal().aborted).toBe(false) // the library's own reads are not ended with the hall's
  })

  it('does not send the character back when it walks on, into a room with no page, before the first page shows', async () => {
    await inTheHall()
    // two walks, both heard before the library's page shows
    act(() => { entered('library'); entered('lounge') })
    await shown('/rooms/library')
    expect(mud.send).not.toHaveBeenCalled()
  })

  it('does not send the character back when it walks on, into a room with a page, as the first page shows', async () => {
    await inTheHall()
    onShown = pathname => {
      if (pathname !== '/rooms/library') return
      onShown = null
      entered('observatory')
    }
    act(() => entered('library'))
    await shown('/rooms/observatory')
    expect(mud.send).not.toHaveBeenCalled()
  })

  it('sends the character to a page the reader chooses', async () => {
    await inTheHall()
    await userEvent.click(screen.getByRole('link', { name: "the library's page" }))
    await shown('/rooms/library')
    expect(mud.send.mock.calls).toEqual([GO('library')])
  })

  it('sends the character back to a page it once walked into, when the reader goes back to it', async () => {
    await inTheHall()
    act(() => entered('library'))
    await shown('/rooms/library')
    act(() => entered('entrance_hall'))
    await shown('/rooms/entrance_hall')
    expect(mud.send).not.toHaveBeenCalled()
    act(() => window.history.back())
    await shown('/rooms/library')
    expect(mud.send.mock.calls).toEqual([GO('library')])
  })
})
