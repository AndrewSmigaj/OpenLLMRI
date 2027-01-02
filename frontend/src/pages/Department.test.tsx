// @vitest-environment jsdom
// A department's page (ROOM-15), on the backend's real replies of 2026-12-28: the layout, the
// linguistics roster, the studies and the lens lists of linguistics' and alignment's captures.
import '../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient } from '../api/client'
import type { ShellContext } from '../components/shell/shellContext'
import { DEPARTMENT_LENSES } from '../test/departmentLenses'
import { LAYOUT_REPLY, LINGUISTICS_ROSTER } from '../test/instituteReplies'
import { STUDIES_REPLY } from '../test/studiesReply'
import type { LensSummary } from '../types/lens'
import type { StudyEntry } from '../types/studies'
import RoomPage from './RoomPage'

const SHELL = {
  room: null, events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: LAYOUT_REPLY, failed: '' },
  roster: { report: LINGUISTICS_ROSTER, failed: '' }, labs: { presets: {}, failed: {} }, foldTerminal: () => {},
} as unknown as ShellContext

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}
const where = () => screen.getByTestId('where').textContent

function renderAt(path: string) {
  const [pathname, search = ''] = path.split('?')
  return render(
    <MemoryRouter initialEntries={[{ pathname, search: search && `?${search}` }]}>
      <Where />
      <Routes>
        <Route path="/" element={<Outlet context={SHELL} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

const serve = (studies: StudyEntry[] = STUDIES_REPLY) => {
  vi.spyOn(apiClient, 'getStudies').mockResolvedValue(studies)
  return vi.spyOn(apiClient, 'listLenses').mockImplementation(async session => {
    if (!(session in DEPARTMENT_LENSES)) throw new Error(`no fixture for ${session}`)
    return DEPARTMENT_LENSES[session] as LensSummary[]
  })
}
const boardsOf = () => screen.findByRole('navigation', { name: "The department's boards" })
const board = async (name: string) => within(await boardsOf()).getByRole('region', { name, hidden: true })
const open = (name: RegExp) => userEvent.click(screen.getByRole('button', { name }))
// the room's own header: its name, what it is for and its doors
const header = () => screen.getByRole('heading', { level: 1 }).closest('header') as HTMLElement

describe("a department's page", () => {
  beforeEach(() => { serve() })
  afterEach(() => vi.restoreAllMocks())

  it('lists its four boards with what the backend holds for it, the studies open and the rest folded', async () => {
    renderAt('/rooms/linguistics')
    const boards = await boardsOf()
    expect(within(boards).getByRole('button', { name: 'Studies (4)' }).getAttribute('aria-expanded')).toBe('true')
    for (const folded of ['Open questions (4)', 'Findings proposed (14)']) {
      expect(within(boards).getByRole('button', { name: folded }).getAttribute('aria-expanded')).toBe('false')
    }
    expect(await within(boards).findByRole('button', { name: 'Recent results (16)' })).toBeTruthy() // once the six lists have come
    const studies = await board('Studies')
    expect(within(studies).getAllByRole('button').map(b => b.textContent)).toEqual([
      'How the model organizes animalsactive', 'Animals, kinship and way of lifeactive', 'Where a single word is readactive',
      'Single wordsactive'])
    expect(screen.queryByText('Placeholder')).toBeNull()
  })

  it('opens the study chosen beside the boards, keeps it in the address, and its links carry the capture and the lens', async () => {
    renderAt('/rooms/linguistics?session=s1&lens=tank')
    await userEvent.click(await screen.findByRole('button', { name: /Where a single word is read/ }))
    expect(where()).toBe('/rooms/linguistics?session=s1&lens=tank&study=read_site')
    const study = screen.getByRole('article', { name: 'Where a single word is read' })
    expect(within(study).getByRole('link', { name: 'session_5ce62b52' }).getAttribute('href'))
      .toBe('/rooms/lens_workshop?session=session_5ce62b52')
    expect(within(study).getByRole('link', { name: 'session_2be574c4/harm-axis-v2' }).getAttribute('href'))
      .toBe('/rooms/observatory?session=session_2be574c4&lens=harm-axis-v2')
    expect(screen.getByRole('link', { name: 'Open it in the studies room' }).getAttribute('href'))
      .toBe('/rooms/studies_room?session=s1&lens=tank&study=read_site')
  })

  it('opens a question on its study, and a finding on its study with that ledger line marked', async () => {
    renderAt('/rooms/linguistics')
    await boardsOf()
    await open(/^Open questions/)
    const questions = await board('Open questions')
    expect(within(questions).getAllByRole('button')).toHaveLength(4)
    await userEvent.click(within(questions).getByRole('button', { name: /Read at its last token/ }))
    expect(where()).toBe('/rooms/linguistics?study=read_site')
    await open(/^Findings proposed/)
    const findings = await board('Findings proposed')
    expect(within(findings).getAllByRole('button')).toHaveLength(14)
    await userEvent.click(within(findings).getByRole('button', { name: /Whether a name split shapes the lens/ }))
    expect(where()).toBe('/rooms/linguistics?study=animals&line=4')
    const marked = within(screen.getByRole('article', { name: 'Animals, kinship and way of life' }))
      .getAllByRole('listitem').filter(li => li.getAttribute('aria-current') === 'true')
    expect(marked).toHaveLength(1)
    expect(within(marked[0]).getByText('Whether a name split shapes the lens.')).toBeTruthy()
    // choosing a study again unmarks the line
    await userEvent.click(within(await board('Studies')).getByRole('button', { name: /Single words/ }))
    expect(where()).toBe('/rooms/linguistics?study=single_words')
  })

  it('lists the newest lenses as recent results, each opening in the lens workshop on its capture and lens', async () => {
    renderAt('/rooms/linguistics')
    await screen.findByRole('button', { name: 'Recent results (16)' })
    await open(/^Recent results/)
    const results = await board('Recent results')
    const links = within(results).getAllByRole('link')
    expect(links).toHaveLength(8) // the newest eight
    expect(links[0].getAttribute('href')).toBe('/rooms/lens_workshop?session=session_2be574c4&lens=objects-k3-n15-tuned-v2')
    expect(links[0].textContent).toBe('objects-k3-n15-tuned-v22026-10-16κ 0.36 at L12 · label · draftsession_2be574c4')
    expect(links[2].textContent).toContain('κ 0.88 at L7 · benign against harmful')
    await userEvent.click(within(results).getByRole('button', { name: 'Show all 16' }))
    const all = within(results).getAllByRole('link')
    expect(all).toHaveLength(16)
    expect(all[15].textContent).toContain('not validated')
  })

  it('names who is on duty on the folded title line, and shows their cards when it is opened', async () => {
    renderAt('/rooms/linguistics')
    const working = screen.getByRole('region', { name: 'Working here' })
    expect(within(working).getByRole('button', { name: 'Working here (3)' }).getAttribute('aria-expanded')).toBe('false')
    expect(within(working).getAllByRole('listitem').map(li => li.textContent)).toEqual([
      'generative grammar Bruno Ferrante', 'construction grammar Amaka Eze', 'cognitive linguistics Lucía Marín'])
    expect(within(working).queryByRole('article')).toBeNull()
    expect(within(working).getByRole('link', { name: /wait in the cold storage room/ }).getAttribute('href')).toBe('/rooms/cold_storage')
    await userEvent.click(within(working).getByRole('button', { name: 'Working here (3)' }))
    expect(within(working).getAllByRole('article').map(a => a.getAttribute('aria-label'))).toEqual(['Bruno Ferrante', 'Amaka Eze', 'Lucía Marín'])
    await boardsOf()
  })

  it("lists all its doors under the room's line, and none among its boards (ROOM-48)", async () => {
    renderAt('/rooms/linguistics?session=s1&study=read_site')
    const boards = await boardsOf()
    expect(within(boards).queryByRole('region', { name: 'Doors' })).toBeNull()
    expect(within(boards).queryByRole('list', { name: 'Doors' })).toBeNull()
    const doors = within(header()).getByRole('list', { name: 'Doors' })
    expect(within(doors).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Department corridor', '/rooms/department_corridor?session=s1'], ['Polysemy lab', '/rooms/polysemy_lab?session=s1'],
      ['Linguistics simulation room', '/rooms/linguistics_sim?session=s1']])
  })

  it('reopens a note from its link', async () => {
    const note = vi.spyOn(apiClient, 'getStudyNote').mockResolvedValue({ path: 'docs/research/read_site.md', text: '# Where a word is read' })
    renderAt('/rooms/linguistics?study=read_site&note=docs/research/read_site.md')
    expect(await screen.findByRole('heading', { name: 'Where a word is read' })).toBeTruthy()
    expect(note).toHaveBeenCalledWith('read_site', 'docs/research/read_site.md')
    await userEvent.click(screen.getByRole('button', { name: 'Back to the study' }))
    expect(where()).toBe('/rooms/linguistics?study=read_site')
  })

  it("says so when the address names another department's study, and points to the studies room", async () => {
    renderAt('/rooms/linguistics?study=lens_core')
    await boardsOf()
    const chosen = screen.getByRole('region', { name: 'The study chosen' })
    expect(await within(chosen).findByText(/"The lens core" is not a study of this department/)).toBeTruthy() // once the studies have come
    expect(within(chosen).getByRole('link', { name: 'the studies room' }).getAttribute('href')).toBe('/rooms/studies_room?study=lens_core')
  })

  it('gives a department with no scientists and no studies the same page, each part saying it is empty', async () => {
    renderAt('/rooms/discordant')
    const boards = await boardsOf()
    expect(within(screen.getByRole('region', { name: 'Working here' })).getByText('No one is on duty here yet.')).toBeTruthy()
    for (const name of ['Studies (0)', 'Open questions (0)', 'Findings proposed (0)', 'Recent results (0)']) {
      expect(within(boards).getByRole('button', { name })).toBeTruthy()
    }
    expect(within(boards).getByText('No studies yet.')).toBeTruthy()
    expect(screen.getByText('No study belongs to this department yet.')).toBeTruthy()
    // its doors are where every room's are: under the room's line
    expect(within(header()).getByRole('link', { name: 'Discordant studies simulation room' })).toBeTruthy()
  })
})

describe("a department's page when something does not load", () => {
  afterEach(() => vi.restoreAllMocks())

  it('says which captures have no lens list and counts the study files that cannot be read', async () => {
    vi.spyOn(apiClient, 'getStudies').mockResolvedValue([...STUDIES_REPLY, { id: 'broken', error: 'unknown field lense' }])
    vi.spyOn(apiClient, 'listLenses').mockImplementation(async session => {
      if (session === 'session_8f536bea') throw new Error('down')
      return DEPARTMENT_LENSES[session] as LensSummary[]
    })
    renderAt('/rooms/linguistics')
    const boards = await boardsOf()
    expect(await within(boards).findByRole('button', { name: 'Recent results (12)' })).toBeTruthy() // sixteen less that capture's four
    expect(within(boards).getByText("The lenses of session_8f536bea didn't load, so they are not among the recent results.")).toBeTruthy()
    expect(within(boards).getByText(/One study's file can't be read, so no board lists it/)).toBeTruthy()
  })

  it('says when the studies did not load', async () => {
    vi.spyOn(apiClient, 'getStudies').mockRejectedValue(new Error('502'))
    renderAt('/rooms/alignment')
    expect(await screen.findByText("The studies didn't load: Error: 502")).toBeTruthy()
  })
})
