// @vitest-environment jsdom
// The room's name in the bar along the top (ROOM-13), and the doors it opens for the rooms whose
// pages keep no header (ROOM-48). On the backend's real layout. Whether the bar fits its window is
// the walk's to check (docs/testing/walks/institute.js).
import '../../test/dom'
import { describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { DEFAULT_VIEW } from '../../hooks/useViewState'
import type { RoomContext } from '../../types/evennia'
import { LAYOUT_REPLY } from '../../test/instituteReplies'
import TopBar from './TopBar'

// the pickers ask the backend for captures and lenses: tested apart (LensPickers.test.tsx)
vi.mock('./LensPickers', () => ({
  default: ({ locked }: { locked: boolean }) => <p data-testid="pickers">{locked ? 'capture held' : 'capture free'}</p>,
}))

const layout = LAYOUT_REPLY.layout!
function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}
const where = () => screen.getByTestId('where').textContent
function barAt(address: string, room: RoomContext | null = null) {
  return render(
    <MemoryRouter initialEntries={[address]}>
      <TopBar view={DEFAULT_VIEW} update={() => undefined} room={room} mudStatus="disconnected"
        events={{ jobs: {}, lensRevision: 0, open: true }} layout={layout} />
      <Where />
    </MemoryRouter>,
  )
}
const named = (name: string) => screen.getByTitle(new RegExp(`^${name}: `))

describe("the bar's links and pickers", () => {
  it('has one way into the institute, with the view kept, and none to the old pages', () => {
    barAt('/rooms/linguistics?session=s1&pick=lounge')
    const links = within(screen.getByRole('navigation')).getAllByRole('link')
    expect(links.map(a => [a.textContent, a.getAttribute('href')])).toEqual([['Institute', '/rooms/entrance_hall?session=s1']])
  })

  it("holds the capture on a lab's page, and on no other page wherever the character stands (ROOM-14)", () => {
    const standing = (roomId: string, roomType: string): RoomContext => ({ role: 'visitor', roomType, roomId, name: roomId })
    const lab = barAt('/rooms/polysemy_lab') // the MUD closed: the page still holds it
    expect(screen.getByTestId('pickers').textContent).toBe('capture held')
    lab.unmount()
    barAt('/rooms/observatory', standing('polysemy_lab', 'micro_world')) // the page moves the character on at once
    expect(screen.getByTestId('pickers').textContent).toBe('capture free')
  })
})

describe("the room's name in the bar", () => {
  it.each(['Observatory', 'Lens workshop', 'Polysemy lab'])('opens the doors of the %s, whose page keeps no header', async name => {
    const id = layout.rooms.find(r => r.name === name)!.id
    barAt(`/rooms/${id}?session=s1&lens=tank`)
    expect(named(name).textContent).toBe(name) // the mark beside the name is drawn, not typed
    await userEvent.click(within(named(name)).getByRole('button', { name: `${name}: its doors` }))
    const doors = within(screen.getByRole('list', { name: 'Doors' })).getAllByRole('link')
    const expected = layout.doors.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
    expect(doors.map(a => a.getAttribute('href'))).toEqual(expected.map(door => `/rooms/${door}?session=s1&lens=tank`))
  })

  it('closes its doors when one is taken, and the next room has its own', async () => {
    barAt('/rooms/polysemy_lab')
    await userEvent.click(within(named('Polysemy lab')).getByRole('button'))
    await userEvent.click(screen.getByRole('link', { name: 'Linguistics' }))
    expect(where()).toBe('/rooms/linguistics')
    expect(screen.queryByRole('list', { name: 'Doors' })).toBeNull()
  })

  it('is only a name for a room whose page lists its own doors', () => {
    barAt('/rooms/linguistics')
    expect(named('Linguistics').textContent).toBe('Linguistics')
    expect(within(named('Linguistics')).queryByRole('button')).toBeNull()
  })
})
