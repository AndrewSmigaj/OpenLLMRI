// @vitest-environment jsdom
// A room's doors as links (ROOM-48), on the backend's real layout (23 rooms, 22 doors).
import '../../test/dom'
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LAYOUT_REPLY } from '../../test/instituteReplies'
import { findRoom } from '../../utils/rooms'
import Doors, { DoorsLine } from './Doors'

const layout = LAYOUT_REPLY.layout!
const roomOf = (id: string) => findRoom(layout, id)!
function doorsAt(id: string, address = `/rooms/${id}`) {
  render(<MemoryRouter initialEntries={[address]}><Doors layout={layout} room={roomOf(id)} /></MemoryRouter>)
  return screen.getByRole('list', { name: 'Doors' })
}
const links = (list: HTMLElement) => within(list).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href')])

describe("a room's doors", () => {
  it('are links to the rooms on the other side, a room without a page among them', () => {
    expect(links(doorsAt('linguistics'))).toEqual([
      ['Department corridor', '/rooms/department_corridor'], ['Polysemy lab', '/rooms/polysemy_lab'],
      ['Linguistics simulation room', '/rooms/linguistics_sim']])
  })

  it("carry the capture and the lens chosen, and leave a page's own keys behind", () => {
    const list = doorsAt('linguistics', '/rooms/linguistics?session=s1&lens=tank&study=read_site&note=1')
    expect(links(list)[1]).toEqual(['Polysemy lab', '/rooms/polysemy_lab?session=s1&lens=tank'])
  })

  it("say what each room is for, in the link's hint", () => {
    const door = within(doorsAt('linguistics')).getByRole('link', { name: 'Polysemy lab' })
    expect(door.title).toBe(roomOf('polysemy_lab').summary)
  })

  it('name the way outside in words, at the entrance and nowhere else', () => {
    const hall = doorsAt('entrance_hall')
    expect(within(hall).getAllByRole('listitem')[0].textContent).toBe('outside (the front door)')
    expect(within(hall).queryByRole('link', { name: /outside/ })).toBeNull()
    expect(links(hall).map(([name]) => name)).toEqual(['Public simulation room 1', 'Public simulation room 2',
      'Public simulation room 3', 'Library', 'Lounge', 'Central corridor'])
  })

  it('stand after the word Doors on the line a page shows them on', () => {
    render(<MemoryRouter><DoorsLine layout={layout} room={roomOf('lounge')} /></MemoryRouter>)
    const list = screen.getByRole('list', { name: 'Doors' })
    expect(links(list)).toEqual([['Entrance hall', '/rooms/entrance_hall']])
    expect(list.previousElementSibling?.textContent).toBe('Doors')
  })
})
