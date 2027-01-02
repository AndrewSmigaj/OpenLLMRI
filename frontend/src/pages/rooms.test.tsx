// @vitest-environment jsdom
import '../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import type { InstituteLayout, InstituteRoom, RosterReport, Scientist } from '../types/institute'
import type { Study } from '../types/studies'
import { apiClient, frameClient } from '../api/client'
import type { ShellContext } from '../components/shell/shellContext'
import JumpBox from '../components/shell/JumpBox'
import type { LensSummary } from '../types/lens'
import RoomPage from './RoomPage'
import { answering } from '../test/lenses'
import { LAB_LENSES, LAB_REPLY } from '../test/instituteReplies'

// The lens's own view needs a canvas and the whole lens API; its panels are tested apart, and the
// whole of it in the browser
vi.mock('../components/observatory/ReadingView', () => ({
  default: ({ view, visitor }: { view: { lens: string }; visitor: boolean }) => <p>Reading {view.lens}{visitor ? ', only looking' : ''}</p>,
}))

const room = (id: string, name: string, area: InstituteRoom['area'], extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name, area, summary: `What the ${name.toLowerCase()} is for.`, opens: null, department: null, corridor: false,
  description: '', notes: [], stairs: null, preset: null, ...extra,
})

// Three columns by three rows: a department, the cold storage room and the department's lab at the
// back, a corridor, the entrance hall beside the observatory at the front, and the lounge in the MUD
// only
const LAYOUT: InstituteLayout = {
  version: 2, title: 'A small institute', about: 'For the tests.', grid: { columns: [6, 6, 6, 6], rows: [4, 2, 4] },
  departments: [{ id: 'ling', name: 'Linguistics' }], entrance: 'entrance_hall',
  rooms: [
    room('ling', 'Linguistics', [0, 0, 0, 0], { opens: 'department', department: 'ling' }),
    room('cold', 'Cold storage room', [1, 0, 1, 0], { opens: 'cold_storage' }),
    room('polysemy_lab', 'Polysemy lab', [2, 0, 2, 0], { opens: 'lab', department: 'ling' }),
    room('corridor', 'Corridor', [0, 1, 2, 1], { corridor: true }),
    room('observatory', 'Observatory', [0, 2, 0, 2], { opens: 'observatory' }),
    room('entrance_hall', 'Entrance hall', [1, 2, 1, 2], { opens: 'entrance', stairs: 'The stairs up are closed.' }),
    room('lounge', 'Lounge', [2, 2, 2, 2]),
    room('studies_room', 'Studies room', [3, 0, 3, 2], { opens: 'studies' }),
  ],
  doors: [['entrance_hall', 'observatory'], ['entrance_hall', 'lounge'], ['entrance_hall', 'corridor'],
    ['corridor', 'ling'], ['corridor', 'cold'], ['ling', 'polysemy_lab']],
}

const card = (id: string, name: string, label: string, extra: Partial<Scientist> = {}): Scientist => ({
  id, name, label, label_status: 'accepted', asks: `What does ${label} ask?`, believes: `${label} believes.`,
  evidence: 'e', doubts: 'd', reads_our_work: 'r', reaches_for: ['a tool'],
  draws_on: [{ title: `A ${label} paper`, authors: 'Someone et al.', year: 2024, link: 'https://arxiv.org/abs/0' }],
  disagrees_with: [], status: 'draft', ...extra,
})

// Two on duty in Linguistics, one waiting, one view only listed; a guest; the greeter in the hall
const ROSTER: RosterReport = {
  roster: {
    departments: [{ department: 'ling', on_duty: ['gen', 'con'], scientists: [
      card('gen', 'Bruno Ferrante', 'generative grammar', { disagrees_with: ['con'] }),
      card('con', 'Amaka Eze', 'construction grammar'),
      card('dist', 'Henrik Solberg', 'distributional semantics', { label_status: 'ours' }),
      { ...card('typ', '', 'linguistic typology'), name: null, status: 'listed' },
    ] }],
    guests: [{ id: 'plato', name: 'Plato', lived: 'c. 428 to 348 BC', label: 'theory of Forms', label_status: 'accepted',
      asks: 'Do its concepts reach the Forms?', believes: 'Forms.', why_here: 'Shadows.', suggested_by: 'andrew',
      draws_on: [{ title: 'Republic', authors: '', year: 'c. 375 BC', link: '' }], status: 'draft' }],
    greeter: { id: 'greeter', name: null, room: 'entrance_hall', form: 'Fine scaffolding, lit from inside.',
      does: 'Meets everyone.', status: 'draft' },
  },
  where: { greeter: 'entrance_hall', gen: 'ling', con: 'ling', dist: 'cold', plato: 'cold' },
  problems: [], error: null,
}

const SHELL = {
  room: null, events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: { layout: LAYOUT, problems: [], error: null }, failed: '' },
  roster: { report: ROSTER, failed: '' }, labs: { presets: {}, failed: {} }, foldTerminal: () => {},
  mudStatus: 'disconnected', openTerminal: () => {}, typeLine: () => {},
} as ShellContext
// The same institute with one room given a description (ROOM-41): the paragraph on what the place is
// like, which the layout holds beside the room's one sentence
const ABOUT = 'A long room kept dim so the display in the middle can be read. The only door is behind.'
function described(id: string, rooms: InstituteRoom[] = LAYOUT.rooms): ShellContext {
  const layout = { ...LAYOUT, rooms: rooms.map(r => (r.id === id ? { ...r, description: ABOUT } : r)) }
  return { ...SHELL, institute: { report: { layout, problems: [], error: null }, failed: '' } }
}
// Whether one piece of text stands above another on the page
const above = (first: HTMLElement, second: HTMLElement) =>
  Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING)
// The same with the polysemy lab's real preset loaded
const WITH_LAB: ShellContext = { ...SHELL, labs: { presets: { polysemy_lab: LAB_REPLY }, failed: {} } }

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}

function renderAt(path: string, shell: ShellContext = SHELL, state?: unknown) {
  const [pathname, search = ''] = path.split('?')
  return render(
    <MemoryRouter initialEntries={[{ pathname, search: search && `?${search}`, state }]}>
      <JumpBox layout={shell.institute.report?.layout ?? null} />
      <Where />
      <Routes>
        <Route path="/" element={<Outlet context={shell} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}
const where = () => screen.getByTestId('where').textContent

describe('room pages', () => {
  it("frames a room that isn't built yet with its header, and says what builds it", () => {
    // the lounge's place given to a meeting room of the department: a kind of room still to build
    const rooms = LAYOUT.rooms.map(r => (r.id === 'lounge'
      ? room('ling_meeting', 'Meeting room', r.area, { opens: 'meeting', department: 'ling' }) : r))
    renderAt('/rooms/ling_meeting?session=s1&lens=tank',
      { ...SHELL, institute: { report: { layout: { ...LAYOUT, rooms }, problems: [], error: null }, failed: '' } })
    expect(screen.getByRole('heading', { level: 1, name: 'Meeting room' })).toBeTruthy()
    expect(screen.getByText('Linguistics', { selector: 'span' })).toBeTruthy() // its department
    expect(screen.getByText('What the meeting room is for.')).toBeTruthy()
    expect(screen.getByText('Placeholder')).toBeTruthy()
    expect(screen.getByText("This room isn't built yet: it comes with the AI scientists' meetings (slice 11).")).toBeTruthy()
  })

  it("answers for a room in the MUD only and for an id the layout doesn't hold", () => {
    renderAt('/rooms/lounge')
    expect(screen.getByText('The lounge is a place in the MUD, with no page in the app.')).toBeTruthy()
    expect(screen.getByRole('link', { name: /The map/ }).getAttribute('href')).toBe('/rooms/entrance_hall?pick=lounge')
  })

  it("shows a room with no screen of its own its description, above what the page says today", () => {
    // a place in the MUD only
    const lounge = renderAt('/rooms/lounge', described('lounge'))
    const line = screen.getByText('The lounge is a place in the MUD, with no page in the app.')
    expect(above(screen.getByText(ABOUT), line)).toBe(true)
    expect(screen.getByRole('link', { name: /The map/ }).getAttribute('href')).toBe('/rooms/entrance_hall?pick=lounge')
    lounge.unmount()
    // a way through
    const corridor = renderAt('/rooms/corridor', described('corridor'))
    expect(above(screen.getByText(ABOUT), screen.getByText('The corridor is a way through in the MUD, with no page in the app.'))).toBe(true)
    corridor.unmount()
    // a room still to build: above its placeholder
    const rooms = LAYOUT.rooms.map(r => (r.id === 'lounge' ? room('ling_meeting', 'Meeting room', r.area, { opens: 'meeting' }) : r))
    renderAt('/rooms/ling_meeting', described('ling_meeting', rooms))
    expect(above(screen.getByText(ABOUT), screen.getByText('Placeholder'))).toBe(true)
    expect(screen.getByText('What the meeting room is for.')).toBeTruthy() // its one sentence stays in the header
  })

  it('shows what it shows today for a room without a description, and leaves a working room\'s screen as it is', () => {
    // no description: the line and the way back, and no paragraph more
    const lounge = renderAt('/rooms/lounge')
    const answer = screen.getByText('The lounge is a place in the MUD, with no page in the app.').parentElement!
    expect([...answer.querySelectorAll('p')].map(p => p.textContent)).toEqual([
      'The lounge is a place in the MUD, with no page in the app.', 'The map, in the entrance hall'])
    lounge.unmount()
    // a room with a screen of its own keeps its one sentence: the terminal prints the description
    renderAt('/rooms/cold', described('cold'))
    expect(screen.getByText('What the cold storage room is for.')).toBeTruthy()
    expect(screen.queryByText(ABOUT)).toBeNull()
  })

  it("lists a room's doors as links under its line, with the capture and the lens carried along (ROOM-48)", () => {
    renderAt('/rooms/cold?session=s1&lens=tank')
    const header = screen.getByRole('heading', { level: 1, name: 'Cold storage room' }).closest('header') as HTMLElement
    const doors = within(header).getByRole('list', { name: 'Doors' })
    expect(above(within(header).getByText('What the cold storage room is for.'), doors)).toBe(true)
    expect(within(doors).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href')]))
      .toEqual([['Corridor', '/rooms/corridor?session=s1&lens=tank']])
  })

  it('lists the doors of a room without a screen after its line, each a way on (ROOM-48)', async () => {
    renderAt('/rooms/corridor?session=s1', described('corridor'))
    const line = screen.getByText('The corridor is a way through in the MUD, with no page in the app.')
    const doors = screen.getByRole('list', { name: 'Doors' })
    expect(above(line, doors)).toBe(true)
    expect(above(doors, screen.getByRole('link', { name: /The map/ }))).toBe(true)
    expect(within(doors).getAllByRole('link').map(a => a.textContent)).toEqual(['Entrance hall', 'Linguistics', 'Cold storage room'])
    await userEvent.click(within(doors).getByRole('link', { name: 'Linguistics' }))
    expect(where()).toBe('/rooms/ling?session=s1')
  })

  it('keeps the doors of a room whose panels take the whole page out of the page (ROOM-48)', () => {
    renderAt('/rooms/observatory')
    expect(screen.queryByRole('list', { name: 'Doors' })).toBeNull() // they are in the bar, on the room's name
  })

  it('says when the layout is still loading or failed', () => {
    renderAt('/rooms/observatory', { ...SHELL, institute: { report: null, failed: 'Error: 502' } })
    expect(screen.getByText("The institute's layout didn't load: Error: 502")).toBeTruthy()
  })
})

describe('the observatory', () => {
  it('opens with the terminal folded, unless the character walked in through the terminal', () => {
    const foldTerminal = vi.fn()
    renderAt('/rooms/observatory', { ...SHELL, foldTerminal }).unmount()
    expect(foldTerminal).toHaveBeenCalledTimes(1)
    renderAt('/rooms/observatory', { ...SHELL, foldTerminal }, { walked: true }).unmount()
    expect(foldTerminal).toHaveBeenCalledTimes(1)
    vi.spyOn(apiClient, 'getStudies').mockResolvedValue([])
    renderAt('/rooms/ling', { ...SHELL, foldTerminal }) // another room leaves the terminal as it is
    expect(foldTerminal).toHaveBeenCalledTimes(1)
  })

  afterEach(() => vi.restoreAllMocks())

  it('asks for a capture, then a lens, and then reads the lens', () => {
    const { unmount } = renderAt('/rooms/observatory')
    expect(screen.getByRole('heading', { level: 1, name: 'Observatory' })).toBeTruthy()
    expect(screen.getByText('Choose a capture in the top bar.')).toBeTruthy()
    expect(screen.queryByText('Placeholder')).toBeNull()
    unmount()
    renderAt('/rooms/observatory?session=s1').unmount()
    renderAt('/rooms/observatory?session=s1')
    expect(screen.getByText(/Choose a lens in the top bar/)).toBeTruthy()
  })

  it('reads the lens in the address once the capture\'s lenses are listed, and visitors only look', async () => {
    const lens = (name: string, extra: Partial<LensSummary> = {}) => answering({ name, kind: 'umap', legacy: false, ...extra }) as LensSummary
    vi.spyOn(apiClient, 'listLenses').mockResolvedValue([lens('tank'), lens('harm', { kind: 'mass_mean' })])
    const first = renderAt('/rooms/observatory?session=s1&lens=tank')
    expect(screen.queryByText('Reading tank')).toBeNull() // not before it knows the lens has nodes to read
    expect(await screen.findByText('Reading tank')).toBeTruthy()
    first.unmount()
    renderAt('/rooms/observatory?session=s1&lens=tank', { ...SHELL, room: { role: 'visitor', roomType: 'room', roomId: 'observatory', name: 'Observatory' } })
    expect(await screen.findByText('Reading tank, only looking')).toBeTruthy()
  })

  it('reads a legacy schema at once, and reads a lens when the list does not come', async () => {
    const list = vi.spyOn(apiClient, 'listLenses').mockRejectedValue(new Error('down'))
    const first = renderAt('/rooms/observatory?session=s1&lens=old_k6&legacy=1')
    expect(screen.getByText('Reading old_k6')).toBeTruthy()
    first.unmount()
    renderAt('/rooms/observatory?session=s1&lens=tank')
    expect(await screen.findByText('Reading tank')).toBeTruthy() // the reading view says what it can't load
    expect(list).toHaveBeenCalledWith('s1')
  })

  it('opens a lens of the chosen capture from the jump box, and lists them', async () => {
    const lens = (name: string, extra: Partial<LensSummary> = {}) => answering({ name, kind: 'umap', legacy: false, ...extra }) as LensSummary
    // the jump box is the frame's, so it asks through the frame's own client
    const list = vi.spyOn(frameClient, 'listLenses').mockResolvedValue([lens('tank-k5-n15'), lens('old_k6', { legacy: true })])
    renderAt('/rooms/entrance_hall?session=s1&zoom=12&sel=L3C1')
    const box = screen.getByRole('combobox', { name: 'Jump to a room' })
    await userEvent.type(box, 'lens{Enter}')
    expect(await screen.findByText("This capture's lenses: tank-k5-n15, old_k6 (legacy).", { selector: 'p:not([role])' })).toBeTruthy()
    await userEvent.clear(box)
    await userEvent.type(box, 'lens show old{Enter}')
    expect(await screen.findByText('Reading old_k6')).toBeTruthy()
    expect(where()).toBe('/rooms/observatory?session=s1&lens=old_k6&legacy=1&zoom=12') // the selection belonged to the other lens
    expect(list).toHaveBeenCalledWith('s1')
  })

  it('says a lens needs a capture first', async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.type(screen.getByRole('combobox'), 'lens show tank{Enter}')
    expect(screen.getByRole('status').textContent).toContain('Choose a capture in the top bar first')
    expect(where()).toBe('/rooms/entrance_hall')
  })
})

describe('the polysemy lab', () => {
  afterEach(() => vi.restoreAllMocks())
  const listed = () => vi.spyOn(apiClient, 'listLenses').mockResolvedValue(LAB_LENSES.map(lens => answering(lens)))
  const OWN = '/rooms/polysemy_lab?session=session_1434a9be&lens=tank-k5-n15'

  it("opens the lab's capture and the lens its preset names, in the room's own frame", async () => {
    const list = listed()
    renderAt('/rooms/polysemy_lab', WITH_LAB)
    expect(await screen.findByText('Reading tank-k5-n15')).toBeTruthy()
    expect(where()).toBe(OWN) // the preset's colour axis, gradient and window are the defaults, so the address stays short
    expect(list).toHaveBeenCalledWith('session_1434a9be')
    expect(screen.getByRole('heading', { level: 1, name: 'Polysemy lab' })).toBeTruthy()
    expect(screen.queryByText('Placeholder')).toBeNull()
  })

  it("replaces a view of another capture with its own, and keeps a view of its own capture", async () => {
    listed()
    const first = renderAt('/rooms/polysemy_lab?session=s1&lens=tank&zoom=12&color=register', WITH_LAB)
    expect(await screen.findByText('Reading tank-k5-n15')).toBeTruthy()
    expect(where()).toBe(OWN) // a lab holds its capture: nothing of the other view stays
    first.unmount()
    const kept = '/rooms/polysemy_lab?session=session_1434a9be&lens=tank_polysemy_k6_n20&legacy=1&layer=11&color=register'
    renderAt(kept, WITH_LAB)
    expect(screen.getByText('Reading tank_polysemy_k6_n20')).toBeTruthy() // at once: nothing to ask
    expect(where()).toBe(kept)
  })

  it("opens a preset that names a legacy schema as one, and a capture alone on the lab's own lens", async () => {
    listed()
    const old: ShellContext = { ...SHELL, labs: { presets: { polysemy_lab: { ...LAB_REPLY, lens: 'tank_polysemy_k6_n20' } }, failed: {} } }
    const first = renderAt('/rooms/polysemy_lab', old)
    expect(await screen.findByText('Reading tank_polysemy_k6_n20')).toBeTruthy()
    expect(where()).toBe('/rooms/polysemy_lab?session=session_1434a9be&lens=tank_polysemy_k6_n20&legacy=1')
    first.unmount()
    renderAt('/rooms/polysemy_lab?session=session_1434a9be', WITH_LAB) // from the workshop, with no lens chosen
    expect(await screen.findByText('Reading tank-k5-n15')).toBeTruthy()
    expect(where()).toBe(OWN)
  })

  it("says its view is loading, and why it didn't load", () => {
    const list = listed()
    const first = renderAt('/rooms/polysemy_lab?session=s1&lens=tank')
    expect(screen.getByText("Loading the lab's view…")).toBeTruthy()
    expect(where()).toBe('/rooms/polysemy_lab?session=s1&lens=tank') // the address waits for the preset
    first.unmount()
    renderAt('/rooms/polysemy_lab', { ...SHELL, labs: { presets: {}, failed: { polysemy_lab: 'Error: 502' } } })
    expect(screen.getByText(/The lab's view didn't load: Error: 502\./)).toBeTruthy()
    expect(screen.getByRole('link', { name: 'the observatory' }).getAttribute('href')).toBe('/rooms/observatory')
    expect(list).not.toHaveBeenCalled()
  })

  it('opens with the terminal folded, unless the character walked in through the terminal', async () => {
    listed()
    const foldTerminal = vi.fn()
    const first = renderAt('/rooms/polysemy_lab', { ...WITH_LAB, foldTerminal })
    expect(await screen.findByText('Reading tank-k5-n15')).toBeTruthy()
    expect(foldTerminal).toHaveBeenCalledTimes(1) // once, though the address changed under it
    first.unmount()
    renderAt('/rooms/polysemy_lab', { ...WITH_LAB, foldTerminal }, { walked: true })
    expect(await screen.findByText('Reading tank-k5-n15')).toBeTruthy()
    expect(foldTerminal).toHaveBeenCalledTimes(1)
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

  it("lists a chosen room's doors as links in the box, beside the hall's own under its line (ROOM-48)", async () => {
    renderAt('/rooms/entrance_hall?session=s1&pick=corridor')
    const [own, chosen] = screen.getAllByRole('list', { name: 'Doors' })
    expect(within(own).getAllByRole('listitem').map(li => li.textContent)).toEqual(['outside (the front door)', 'Observatory', 'Lounge', 'Corridor'])
    expect(chosen.previousElementSibling?.textContent).toBe('Doors to')
    expect(within(chosen).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Entrance hall', '/rooms/entrance_hall?session=s1'], ['Linguistics', '/rooms/ling?session=s1'], ['Cold storage room', '/rooms/cold?session=s1']])
    await userEvent.click(within(chosen).getByRole('link', { name: 'Cold storage room' }))
    expect(where()).toBe('/rooms/cold?session=s1')
  })

  it('says what the MUD is in one line, between the paragraph on the building and the map (ROOM-47)', () => {
    renderAt('/rooms/entrance_hall')
    const line = screen.getByText(/^The institute is also a text world, a MUD\./)
    expect(line.textContent).toBe('The institute is also a text world, a MUD. The terminal below walks these same rooms: '
      + 'type connect guest to look around.')
    expect(within(line).getByText('connect guest').tagName).toBe('CODE') // set apart, as something to type
    expect(above(screen.getByText('For the tests.'), line)).toBe(true)
    expect(above(line, screen.getByRole('group', { name: 'Floor plan of the institute' }))).toBe(true)
    // the walks find the terminal's own line by these two words: no page text may hold them
    expect(line.textContent).not.toContain('MUD terminal')
  })

  it('brings a room chosen by the address into view, since the building may not fit its pane (ROOM-46)', async () => {
    // jsdom does not scroll: stand in for it, and note which element was asked to come into view
    const asked: (string | null)[] = []
    const proto = Element.prototype as { scrollIntoView?: unknown }
    const before = proto.scrollIntoView
    proto.scrollIntoView = function (this: Element) { asked.push(this.getAttribute('aria-label')) }
    try {
      renderAt('/rooms/entrance_hall?pick=lounge')
      expect(asked).toEqual(['Lounge'])
      await userEvent.click(screen.getByRole('button', { name: 'Observatory' }))
      expect(asked).toEqual(['Lounge', 'Observatory'])
    } finally {
      proto.scrollIntoView = before
    }
  })

  it('goes in with a double click, and only into rooms with a page', async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.dblClick(screen.getByRole('button', { name: 'Lounge' }))
    expect(where()).toBe('/rooms/entrance_hall?pick=lounge')
    expect(screen.queryByRole('button', { name: 'Go in' })).toBeNull()
    await userEvent.dblClick(screen.getByRole('button', { name: 'Linguistics' }))
    expect(where()).toBe('/rooms/ling')
  })

  it("shows the chosen room's description under its one sentence, and only when it has one", async () => {
    renderAt('/rooms/entrance_hall', described('observatory'))
    await userEvent.click(screen.getByRole('button', { name: 'Observatory' }))
    const sentence = screen.getByText('What the observatory is for.')
    expect(above(sentence, screen.getByText(ABOUT))).toBe(true)
    expect(above(screen.getByText(ABOUT), screen.getByText('Opens the observatory in the app.'))).toBe(true)
    // the lounge has none here: its sentence is followed at once by where it opens
    await userEvent.click(screen.getByRole('button', { name: 'Lounge' }))
    expect(screen.queryByText(ABOUT)).toBeNull()
    expect(screen.getByText('What the lounge is for.').nextElementSibling?.textContent)
      .toBe('In the MUD only: it opens no room in the app.')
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

describe("a room's page, when its room is left for another of the same kind", () => {
  afterEach(() => vi.restoreAllMocks())

  it('is taken down, and the next room asks for its own: nothing one room asked is held over [APP-42]', async () => {
    // a second department beside the first: both open the same kind of page
    const rooms = LAYOUT.rooms.map(r => (r.id === 'lounge' ? room('align', 'Alignment', r.area, { opens: 'department', department: 'align' }) : r))
    const layout = { ...LAYOUT, departments: [...LAYOUT.departments, { id: 'align', name: 'Alignment' }], rooms }
    const studies = vi.spyOn(apiClient, 'getStudies').mockResolvedValue([])
    renderAt('/rooms/ling', { ...SHELL, institute: { report: { layout, problems: [], error: null }, failed: '' } })
    expect(await screen.findByRole('heading', { name: 'Linguistics' })).toBeTruthy()
    expect(studies).toHaveBeenCalledTimes(1)
    await userEvent.type(screen.getByRole('combobox', { name: 'Jump to a room' }), 'go align{Enter}')
    expect(await screen.findByRole('heading', { name: 'Alignment' })).toBeTruthy()
    expect(where()).toBe('/rooms/align')
    expect(studies).toHaveBeenCalledTimes(2)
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
    renderAt('/rooms/entrance_hall')
    const box = screen.getByRole('combobox')
    await userEvent.type(box, 'l')
    expect(screen.getAllByRole('option').map(o => o.textContent)).toEqual(['Linguistics', 'Polysemy lab'])
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(box.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1].id)
    await userEvent.keyboard('{Enter}')
    expect(where()).toBe('/rooms/polysemy_lab')
  })

  it('answers for names it cannot open', async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.type(screen.getByRole('combobox'), 'lounge{Enter}')
    expect(screen.getByRole('status').textContent).toBe('The lounge is a place in the MUD, with no page in the app.')
    expect(where()).toBe('/rooms/entrance_hall')
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('status').textContent).toBe('')
  })

  it('is reached from anywhere with Ctrl+K', async () => {
    renderAt('/rooms/entrance_hall')
    await userEvent.keyboard('{Control>}k{/Control}')
    expect(document.activeElement).toBe(screen.getByRole('combobox'))
  })
})

describe("the institute's people", () => {
  it('shows a department its scientists on duty, with their cards, and where the rest wait', async () => {
    vi.spyOn(apiClient, 'getStudies').mockResolvedValue([])
    renderAt('/rooms/ling')
    const working = screen.getByRole('region', { name: 'Working here' })
    await userEvent.click(within(working).getByRole('button', { name: 'Working here (2)' })) // folded on arriving (Department.test.tsx)
    expect(within(working).getByRole('article', { name: 'Bruno Ferrante' })).toBeTruthy()
    expect(within(working).getByRole('article', { name: 'Amaka Eze' })).toBeTruthy()
    expect(within(working).queryByRole('article', { name: 'Henrik Solberg' })).toBeNull()
    expect(within(working).getByText('Amaka Eze (construction grammar)')).toBeTruthy() // disagrees with, by name
    expect(within(working).getByRole('link', { name: /wait in the cold storage room/ }).getAttribute('href')).toBe('/rooms/cold')
    expect(await screen.findByRole('navigation', { name: "The department's boards" })).toBeTruthy()
    vi.restoreAllMocks()
  })

  it('keeps everyone else in the cold storage room, by department and then the guests, with a search', async () => {
    renderAt('/rooms/cold')
    const ling = screen.getByRole('region', { name: 'Linguistics' })
    expect(within(ling).getByRole('article', { name: 'Henrik Solberg' })).toBeTruthy()
    expect(within(ling).getByText('our label')).toBeTruthy()
    expect(screen.queryByRole('article', { name: 'linguistic typology' })).toBeNull() // only listed: nobody yet
    // the count and where the others are; waking is said once, by the room's own line above the page
    expect(screen.getByText("2 here. Each department's scientists on duty stand in its own room.")).toBeTruthy()
    expect(screen.queryByText(/waking/i)).toBeNull()
    expect(within(screen.getByRole('region', { name: 'Guests' })).getByRole('article', { name: 'Plato' })).toBeTruthy()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search the cards' }), 'forms')
    expect(screen.queryByRole('region', { name: 'Linguistics' })).toBeNull()
    expect(screen.getByRole('article', { name: 'Plato' })).toBeTruthy()
  })

  it("shows the greeter in the hall, and who is in a room chosen on the map", async () => {
    renderAt('/rooms/entrance_hall')
    const hall = screen.getByRole('region', { name: 'In the hall' })
    expect(within(hall).getByRole('article', { name: 'The greeter' })).toBeTruthy()
    expect(within(hall).getByText('name still open')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Linguistics' }))
    expect(screen.getByText('Bruno Ferrante (generative grammar)')).toBeTruthy()
  })
})

const study = (id: string, title: string, department: string | null, extra: Partial<Study> = {}): Study => ({
  id, title, question: `What does ${title.toLowerCase()} ask?`, status: 'active', started: '2026-10-09', department,
  sets: [], captures: [], lenses: [], findings: [], showcase: null, ledger: [], problems: [], ...extra,
})

const STUDIES = [
  study('animals', 'Animals, kinship and way of life', 'ling', {
    sets: ['animals_kinship_v1'], captures: ['session_6e485e10'], lenses: ['session_6e485e10/animals-k8-n15@v1'],
    findings: ['docs/research/animals.md'],
    ledger: [{ idea: 'Neighbourhoods follow the taxonomy.', experiment: 'Ten nearest neighbours.', finding: 'They do.',
      status: 'proposed', evidence: ['docs/research/animals.md'] }],
  }),
  study('friend_foe', 'Friend or foe', null, { status: 'proposed', problems: ['no set gone'] }),
]

describe('the studies room', () => {
  afterEach(() => vi.restoreAllMocks())
  const serve = () => {
    vi.spyOn(apiClient, 'getStudies').mockResolvedValue(STUDIES)
    vi.spyOn(apiClient, 'getStudyNote').mockResolvedValue({ path: 'docs/research/animals.md', text: '# Animals\n\n| a | b |\n|---|---|\n| 1 | 2 |' })
  }

  it('lists the studies by department; choosing one keeps it in the address and shows what it holds', async () => {
    serve()
    renderAt('/rooms/studies_room')
    const list = await screen.findByRole('navigation', { name: 'The studies' })
    expect(within(within(list).getByRole('region', { name: 'Linguistics' })).getByText('Animals, kinship and way of life')).toBeTruthy()
    expect(within(list).getByRole('region', { name: 'No department' })).toBeTruthy()
    await userEvent.click(within(list).getByText('Animals, kinship and way of life'))
    expect(where()).toBe('/rooms/studies_room?study=animals')
    const opened = screen.getByRole('article', { name: 'Animals, kinship and way of life' })
    expect(within(opened).getByText('What does animals, kinship and way of life ask?')).toBeTruthy()
    expect(within(opened).getByRole('link', { name: 'session_6e485e10/animals-k8-n15@v1' }).getAttribute('href'))
      .toBe('/rooms/observatory?session=session_6e485e10&lens=animals-k8-n15')
    expect(within(opened).getByRole('link', { name: 'session_6e485e10' }).getAttribute('href')).toBe('/build?session=session_6e485e10')
    expect(within(opened).getByText('Neighbourhoods follow the taxonomy.')).toBeTruthy()
  })

  it('reads a note in the room, tables included, and goes back to the study', async () => {
    serve()
    renderAt('/rooms/studies_room?study=animals')
    const opened = await screen.findByRole('article', { name: 'Animals, kinship and way of life' })
    await userEvent.click(within(within(opened).getByRole('region', { name: 'Findings' })).getByRole('button', { name: 'Read' }))
    expect(where()).toBe('/rooms/studies_room?study=animals&note=docs%2Fresearch%2Fanimals.md')
    expect(await screen.findByRole('heading', { name: 'Animals' })).toBeTruthy()
    expect(screen.getByRole('table')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Back to the study' }))
    expect(where()).toBe('/rooms/studies_room?study=animals')
  })

  it('narrows the list by status and search, and shows what does not resolve', async () => {
    serve()
    renderAt('/rooms/studies_room?study=friend_foe')
    expect(await screen.findByText('no set gone')).toBeTruthy()
    const list = screen.getByRole('navigation', { name: 'The studies' })
    await userEvent.click(within(list).getByRole('button', { name: 'proposed' }))
    expect(within(list).queryByText('Animals, kinship and way of life')).toBeNull()
    await userEvent.click(within(list).getByRole('button', { name: 'all' }))
    await userEvent.type(within(list).getByRole('searchbox', { name: 'Search the studies' }), 'kinship')
    expect(within(list).queryByText('Friend or foe')).toBeNull()
  })

  it('opens a study typed in the jump box', async () => {
    serve()
    renderAt('/rooms/entrance_hall')
    await userEvent.type(screen.getByRole('combobox', { name: 'Jump to a room' }), 'study kinship{Enter}')
    expect(await screen.findByRole('article', { name: 'Animals, kinship and way of life' })).toBeTruthy()
    // the typed name becomes the study's id, once the study has opened
    await waitFor(() => expect(where()).toBe('/rooms/studies_room?study=animals'))
  })
})
