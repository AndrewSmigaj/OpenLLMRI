// @vitest-environment jsdom
// The app's addresses (ARCH-5): it opens on the entrance hall, and the two old pages' addresses
// lead to the rooms that took over their jobs, with the view the address names kept. The shell and
// a room's page are replaced: each is tested apart.
import './test/dom'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import type { ShellContext } from './components/shell/shellContext'
import { LAYOUT_REPLY } from './test/instituteReplies'
import { PAGES } from './App'

vi.mock('./pages/MUDApp', () => ({ default: () => null }))
vi.mock('./pages/RoomPage', () => ({
  default: function Page() {
    const { pathname, search } = useLocation()
    return <p data-testid="page">{pathname}{search}</p>
  },
}))

const layout = LAYOUT_REPLY.layout!
const pageOf = (opens: string) => `/rooms/${layout.rooms.find(room => room.opens === opens)!.id}`
const LOADED = { report: LAYOUT_REPLY, failed: '' }
const LOADING = { report: null, failed: '' }

function at(address: string, institute: unknown = LOADED) {
  return render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/" element={<Outlet context={{ institute } as ShellContext} />}>{PAGES}</Route>
      </Routes>
    </MemoryRouter>,
  )
}
const page = () => screen.getByTestId('page').textContent

describe("the app's addresses", () => {
  it('opens on the entrance hall', () => {
    at('/')
    expect(page()).toBe('/rooms/entrance_hall')
  })

  it('leads an address nothing holds to the entrance hall', () => {
    at('/attic?session=s1')
    expect(page()).toBe('/rooms/entrance_hall?session=s1')
  })

  it("leads the old pages' addresses to the observatory and the lens workshop, with the view kept", () => {
    const view = '?session=session_1434a9be&lens=tank-k5-n15&layer=11&tab=routes&sel=L12C0'
    const layers = at(`/layers${view}`)
    expect(page()).toBe(`${pageOf('observatory')}${view}`)
    layers.unmount()
    at(`/build${view}`)
    expect(page()).toBe(`${pageOf('workshop')}${view}`)
  })

  it('waits at an old address while the layout loads, and says so', () => {
    at('/layers?session=s1', LOADING)
    expect(screen.queryByTestId('page')).toBeNull()
    expect(screen.getByText('Loading the institute…')).toBeTruthy()
  })

  it('leads an old address to the entrance hall when the layout did not load, or holds no such room', () => {
    const failed = at('/build?session=s1', { report: null, failed: 'the backend is closed' })
    expect(page()).toBe('/rooms/entrance_hall?session=s1')
    failed.unmount()
    const without = { ...layout, rooms: layout.rooms.filter(room => room.opens !== 'observatory') }
    at('/layers', { report: { ...LAYOUT_REPLY, layout: without }, failed: '' })
    expect(page()).toBe('/rooms/entrance_hall')
  })
})
