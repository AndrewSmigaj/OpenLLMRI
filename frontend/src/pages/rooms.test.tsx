// @vitest-environment jsdom
import '../test/dom'
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import type { InstituteLayout, InstituteRoom } from '../types/institute'
import type { ShellContext } from '../components/shell/shellContext'
import JumpBox from '../components/shell/JumpBox'
import RoomPage from './RoomPage'

const room = (id: string, name: string, area: InstituteRoom['area'], extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name, area, summary: `What the ${name.toLowerCase()} is for.`, opens: null, department: null, corridor: false,
  notes: [], stairs: null, preset: null, characters: [], ...extra,
})

// Two columns by three rows: a department with its lab at the back, a corridor, the entrance hall
// beside the observatory at the front, and the lounge in the MUD only
const LAYOUT: InstituteLayout = {
  version: 2, title: 'A small institute', about: 'For the tests.', grid: { columns: [6, 6, 6], rows: [4, 2, 4] },
  departments: [{ id: 'ling', name: 'Linguistics' }], entrance: 'entrance_hall',
  rooms: [
    room('ling', 'Linguistics', [0, 0, 1, 0], { opens: 'department', department: 'ling' }),
    room('polysemy_lab', 'Polysemy lab', [2, 0, 2, 0], { opens: 'lab', department: 'ling' }),
    room('corridor', 'Corridor', [0, 1, 2, 1], { corridor: true }),
    room('observatory', 'Observatory', [0, 2, 0, 2], { opens: 'observatory' }),
    room('entrance_hall', 'Entrance hall', [1, 2, 1, 2], { opens: 'entrance', stairs: 'The stairs up are closed.' }),
    room('lounge', 'Lounge', [2, 2, 2, 2]),
  ],
  doors: [['entrance_hall', 'observatory'], ['entrance_hall', 'lounge'], ['entrance_hall', 'corridor'],
    ['corridor', 'ling'], ['ling', 'polysemy_lab']],
}

const SHELL = {
  room: null, events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: { layout: LAYOUT, problems: [], error: null }, failed: '' },
} as ShellContext

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}

function renderAt(path: string, shell: ShellContext = SHELL) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <JumpBox layout={shell.institute.report?.layout ?? null} />
      <Where />
      <Routes>
        <Route path="/" element={<Outlet context={shell} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
          <Route path="layers" element={<p>Layers</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}
const where = () => screen.getByTestId('where').textContent

describe('room pages', () => {
  it("frames a room with its header and says what builds it, linking to today's view", () => {
    renderAt('/rooms/polysemy_lab?session=s1&lens=tank')
    expect(screen.getByRole('heading', { level: 1, name: 'Polysemy lab' })).toBeTruthy()
    expect(screen.getByText('Linguistics', { selector: 'span' })).toBeTruthy() // its department
    expect(screen.getByText('What the polysemy lab is for.')).toBeTruthy()
    expect(screen.getByText('Placeholder')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Open Layers' }).getAttribute('href')).toBe('/layers?session=s1&lens=tank')
  })

  it("answers for a room in the MUD only and for an id the layout doesn't hold", () => {
    renderAt('/rooms/lounge')
    expect(screen.getByText('The lounge is a place in the MUD, with no page in the app.')).toBeTruthy()
    expect(screen.getByRole('link', { name: /The map/ }).getAttribute('href')).toBe('/rooms/entrance_hall?pick=lounge')
  })

  it('says when the layout is still loading or failed', () => {
    renderAt('/rooms/observatory', { ...SHELL, institute: { report: null, failed: 'Error: 502' } })
    expect(screen.getByText("The institute's layout didn't load: Error: 502")).toBeTruthy()
  })
})

describe('the entrance hall', () => {
  it('shows the map; choosing a room keeps it in the address and shows its details', async () => {
    renderAt('/rooms/entrance_hall?session=s1')
    expect(screen.getByRole('heading', { level: 1, name: 'Entrance hall' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Observatory' }))
    expect(where()).toBe('/rooms/entrance_hall?session=s1&pick=observatory')
    expect(screen.getByRole('heading', { level: 2, name: 'Observatory' })).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Go in' }))
    expect(where()).toBe('/rooms/observatory?session=s1') // the map's own key stays behind
  })

  it('goes in with a double click, and only into rooms with a page', async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.dblClick(screen.getByRole('button', { name: 'Lounge' }))
    expect(where()).toBe('/rooms/entrance_hall?pick=lounge')
    expect(screen.queryByRole('button', { name: 'Go in' })).toBeNull()
    await userEvent.dblClick(screen.getByRole('button', { name: 'Linguistics' }))
    expect(where()).toBe('/rooms/ling')
  })

  it("shows a room's stairs with its notes", async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.click(screen.getByRole('button', { name: 'Entrance hall' }))
    expect(screen.getByText('The stairs up are closed.')).toBeTruthy()
  })

  it('chooses a room from the keyboard', async () => {
    renderAt('/rooms/entrance_hall')
    screen.getByRole('button', { name: 'Polysemy lab' }).focus()
    await userEvent.keyboard('{Enter}')
    expect(where()).toBe('/rooms/entrance_hall?pick=polysemy_lab')
  })
})

describe('the jump box', () => {
  it('goes to a room typed by name, keeping the lens view', async () => {
    renderAt('/rooms/entrance_hall?session=s1&pick=lounge')
    await userEvent.type(screen.getByRole('combobox', { name: 'Jump to a room' }), 'go obs{Enter}')
    expect(where()).toBe('/rooms/observatory?session=s1')
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('')
  })

  it('suggests rooms as you type, chosen with the arrow keys', async () => {
    renderAt('/layers')
    const box = screen.getByRole('combobox')
    await userEvent.type(box, 'l')
    expect(screen.getAllByRole('option').map(o => o.textContent)).toEqual(['Linguistics', 'Polysemy lab'])
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(box.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1].id)
    await userEvent.keyboard('{Enter}')
    expect(where()).toBe('/rooms/polysemy_lab')
  })

  it('answers for names it cannot open', async () => {
    renderAt('/layers')
    await userEvent.type(screen.getByRole('combobox'), 'lounge{Enter}')
    expect(screen.getByRole('status').textContent).toBe('The lounge is a place in the MUD, with no page in the app.')
    expect(where()).toBe('/layers')
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('is reached from anywhere with Ctrl+K', async () => {
    renderAt('/layers')
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(document.activeElement).toBe(screen.getByRole('combobox'))
  })
})
