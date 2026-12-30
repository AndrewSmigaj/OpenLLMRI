// @vitest-environment jsdom
// The library's page (ROOM-5, ROOM-39, ROOM-40), on the backend's real replies of 2026-12-29: the
// institute's layout, the studies, and the library's list and two of its pieces.
import '../test/dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient } from '../api/client'
import JumpBox from '../components/shell/JumpBox'
import type { ShellContext } from '../components/shell/shellContext'
import { LAYOUT_REPLY } from '../test/instituteReplies'
import { LIBRARY_REPLY, PREPRINT_REPLY, SOURCE_TEXT_HEAD_REPLY, ZOOM_IN_REPLY } from '../test/libraryReplies'
import { STUDIES_REPLY } from '../test/studiesReply'
import type { Library, Piece, PieceSheet, PieceText } from '../types/library'
import RoomPage from './RoomPage'

const SHELL = {
  room: null, mudStatus: 'disconnected', events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: LAYOUT_REPLY, failed: '' }, roster: { report: null, failed: '' }, labs: { presets: {}, failed: {} },
  foldTerminal: () => {}, openTerminal: () => {}, typeLine: () => {},
} as unknown as ShellContext

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}
const where = () => screen.getByTestId('where').textContent

function renderAt(path: string) {
  const [pathname, search = ''] = path.split('?')
  render(
    <MemoryRouter initialEntries={[{ pathname, search: search && `?${search}` }]}>
      <JumpBox layout={LAYOUT_REPLY.layout} />
      <Where />
      <Routes>
        <Route path="/" element={<Outlet context={SHELL} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

const ZOOM = 'Zoom In: An Introduction to Circuits'
const PREPRINT = 'Unresolved: Semantic Metastability in a Language Model Under Context Shift'
const TRAJECTORY = 'How Neural Networks Organize Concepts: Introducing Concept Trajectory Analysis for Deep Learning Interpretability'
const SHEETS: Record<string, PieceSheet> = { 'zoom-in-circuits': ZOOM_IN_REPLY, 'unresolved-context-shift': PREPRINT_REPLY }

// The backend stood in for: the list, the two pieces copied whole, and no text unless a test gives one
function serve(library: Library = LIBRARY_REPLY, text?: PieceText) {
  vi.spyOn(apiClient, 'getLibrary').mockResolvedValue(library)
  vi.spyOn(apiClient, 'getStudies').mockResolvedValue(STUDIES_REPLY)
  const piece = vi.spyOn(apiClient, 'getPiece').mockImplementation(async id => {
    if (SHEETS[id]) return SHEETS[id]
    throw new Error(`HTTP error! status: 404`)
  })
  const asked = vi.spyOn(apiClient, 'getPieceText').mockImplementation(async () => {
    if (text) return text
    throw new Error('HTTP error! status: 404')
  })
  return { piece, text: asked }
}

const sectionsNav = () => screen.findByRole('navigation', { name: "The library's sections" })
const shelf = () => screen.getByRole('region', { name: "The library's shelf" })
const titles = () => within(shelf()).getAllByRole('listitem').map(li => li.querySelector('button')?.textContent)

afterEach(() => vi.restoreAllMocks())

describe('the library with nothing chosen', () => {
  it('lays out the map: what was written here, then each field with its areas and their counts', async () => {
    serve()
    renderAt('/rooms/library')
    const nav = await sectionsNav()
    expect(screen.queryByText('Placeholder')).toBeNull()
    const lines = within(nav).getAllByRole('button').map(b => b.textContent)
    expect(lines).toEqual(['Everything12', 'Written here2', 'Circuits6', 'Superposition and features4', 'Causal interventions4',
      'Representations and their geometry3', 'How mechanisms form3', 'Words and their meanings2', 'Safety-relevant behaviour, seen inside3'])
    expect(within(nav).getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual(['Mechanistic interpretability', 'Linguistics', 'Alignment'])

    const written = within(shelf()).getByRole('region', { name: 'Written here' })
    expect(within(written).getAllByRole('listitem').map(li => li.querySelector('button')?.textContent)).toEqual([PREPRINT, TRAJECTORY])
    const field = within(shelf()).getByRole('region', { name: 'Mechanistic interpretability' })
    expect(within(field).getByText(LIBRARY_REPLY.fields[0].summary)).toBeTruthy()
    const tile = within(field).getByRole('button', { name: /^Circuits/ })
    expect(tile.textContent).toBe('Circuits6 pieces')
    expect(within(field).getByText(LIBRARY_REPLY.fields[0].areas[0].summary)).toBeTruthy()

    await userEvent.click(tile)
    expect(where()).toBe('/rooms/library?section=circuits')
  })

  it("says when the library didn't load", async () => {
    vi.spyOn(apiClient, 'getLibrary').mockRejectedValue(new Error('HTTP error! status: 500'))
    renderAt('/rooms/library')
    expect(await screen.findByText("The library didn't load: Error: HTTP error! status: 500")).toBeTruthy()
  })
})

describe('a section and a search', () => {
  it("shows a section's pieces newest first, keeps it in the address beside the lens view, and marks its line", async () => {
    serve()
    renderAt('/rooms/library?session=s1&lens=tank')
    const nav = await sectionsNav()
    await userEvent.click(within(nav).getByRole('button', { name: /^Circuits/ }))
    expect(where()).toBe('/rooms/library?session=s1&lens=tank&section=circuits')
    expect(within(nav).getByRole('button', { name: /^Circuits/ }).getAttribute('aria-current')).toBe('true')
    expect(within(shelf()).getByRole('heading', { level: 2, name: 'Circuits' })).toBeTruthy()
    expect(within(shelf()).getByText('Mechanistic interpretability')).toBeTruthy() // its field, above its name
    expect(titles()).toEqual([
      'On the Biology of a Large Language Model',
      'Progress measures for grokking via mechanistic interpretability',
      'Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small',
      'In-context Learning and Induction Heads',
      'A Mathematical Framework for Transformer Circuits',
      ZOOM,
    ])
    const last = within(shelf()).getAllByRole('listitem')[5]
    expect(within(last).getByText('Chris Olah, Nick Cammarata, Ludwig Schubert and 3 others · article · 10 March 2020')).toBeTruthy()
    expect(within(last).getByText('Circuits')).toBeTruthy() // the areas it is laid out under

    await userEvent.click(within(nav).getByRole('button', { name: /^Written here/ }))
    expect(where()).toBe('/rooms/library?session=s1&lens=tank&section=written-here')
    expect(titles()).toEqual([PREPRINT, TRAJECTORY])
    expect(within(within(shelf()).getAllByRole('listitem')[0]).getByText('written here')).toBeTruthy()
  })

  it('lists what the words typed fit, from every section, and says when nothing fits', async () => {
    serve()
    renderAt('/rooms/library?section=circuits')
    const box = within(await sectionsNav()).getByRole('searchbox', { name: 'Search the library' })
    await userEvent.type(box, 'olah 2024')
    expect(where()).toBe('/rooms/library?section=circuits&q=olah+2024')
    expect(within(shelf()).getByRole('heading', { level: 2 }).textContent).toBe('1 piece fits "olah 2024"')
    expect(titles()).toEqual(['Scaling Monosemanticity: Extracting Interpretable Features from Claude 3 Sonnet']) // not in Circuits
    await userEvent.clear(box)
    expect(where()).toBe('/rooms/library?section=circuits') // the section shows again
    expect(titles()).toHaveLength(6)
    await userEvent.type(box, 'tank')
    expect(within(shelf()).getByRole('heading', { level: 2 }).textContent).toBe('No piece fits "tank"')
    expect(within(shelf()).queryAllByRole('listitem')).toEqual([])
  })

  it('answers for a section the map does not have', async () => {
    serve()
    renderAt('/rooms/library?section=alchemy')
    expect(await screen.findByText('The library has no section called "alchemy".')).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: "The library's map" }))
    expect(where()).toBe('/rooms/library')
  })
})

describe('a piece opened', () => {
  it('shows a piece written elsewhere as its card, its digest and its links, with no reader', async () => {
    const { piece, text } = serve()
    renderAt('/rooms/library?section=circuits')
    await sectionsNav()
    await userEvent.click(within(shelf()).getByRole('button', { name: ZOOM }))
    expect(where()).toBe('/rooms/library?section=circuits&piece=zoom-in-circuits')
    const opened = screen.getByRole('article', { name: ZOOM })
    expect(within(opened).getByText(ZOOM_IN_REPLY.authors.join(', '))).toBeTruthy() // every author on the card
    expect(within(opened).getByText('10 March 2020')).toBeTruthy()
    expect(within(opened).getByText(ZOOM_IN_REPLY.status)).toBeTruthy()
    expect(within(opened).getByText(ZOOM_IN_REPLY.note)).toBeTruthy()

    // its digest, drawn from markdown, with who wrote it and from what
    const digest = within(opened).getByRole('region', { name: 'Digest' })
    expect(piece).toHaveBeenCalledWith('zoom-in-circuits')
    expect(await within(digest).findByRole('heading', { name: 'What it shows' })).toBeTruthy()
    expect(within(digest).getAllByRole('heading', { level: 2 }).map(h => h.textContent)).toEqual([
      'What it shows', 'How', 'Terms it gave the field', 'Limits it names', 'Why it is on this shelf'])
    expect(digest.textContent).toContain(`Written by ${ZOOM_IN_REPLY.digest.by} on 29 December 2026, from ${ZOOM_IN_REPLY.digest.basis}.`)

    // its links, and no reader: the text is not asked for
    const source = within(opened).getByRole('region', { name: 'At its source' })
    expect(within(source).getAllByRole('link').map(a => [a.textContent, a.getAttribute('href'), a.getAttribute('target')]))
      .toEqual(ZOOM_IN_REPLY.links.map(l => [l.name, l.url, '_blank']))
    expect(within(opened).getByText('The library holds a digest and links: the piece itself is at its source.')).toBeTruthy()
    expect(document.querySelector('iframe')).toBeNull()
    expect(within(opened).queryByRole('button', { name: /^Read the/ })).toBeNull()
    expect(text).not.toHaveBeenCalled()

    // back to where it was opened from; an area on its card opens that section
    await userEvent.click(within(opened).getByRole('button', { name: 'Back to Circuits' }))
    expect(where()).toBe('/rooms/library?section=circuits')
    await userEvent.click(within(shelf()).getByRole('button', { name: 'On the Biology of a Large Language Model' }))
    const biology = screen.getByRole('article', { name: 'On the Biology of a Large Language Model' })
    await userEvent.click(within(within(biology).getByRole('region', { name: 'On the map' })).getByRole('button', { name: 'Causal interventions' }))
    expect(where()).toBe('/rooms/library?section=causal_interventions')
  })

  it("shows a paper written here in the browser's reader beside a link to the same file, with its study and what to know first", async () => {
    const { text } = serve()
    renderAt('/rooms/library?piece=unresolved-context-shift')
    const opened = await screen.findByRole('article', { name: PREPRINT })
    const file = 'http://localhost:8000/api/library/unresolved-context-shift/file'
    const frame = within(opened).getByTitle(`${PREPRINT} (PDF)`)
    expect([frame.tagName, frame.getAttribute('src')]).toEqual(['IFRAME', `${file}#view=FitH&navpanes=0`])
    expect(within(opened).getByRole('button', { name: 'Read the paper, below its digest' })).toBeTruthy()
    const link = within(opened).getByRole('link', { name: 'Open the paper in a tab of its own' })
    expect([link.getAttribute('href'), link.getAttribute('target')]).toEqual([file, '_blank'])
    expect(within(opened).getByText('The library holds the paper and its source text.')).toBeTruthy()
    expect(within(opened).getByText('written here')).toBeTruthy()
    expect(within(opened).getByRole('note').textContent).toBe(`Before reading: ${PREPRINT_REPLY.caution}`)
    expect(text).not.toHaveBeenCalled() // the browser reads the PDF; the text route is for agents

    // its study opens in the studies room, and the study's panel leads back
    const study = within(within(opened).getByRole('region', { name: 'Written from the study' })).getByRole('link', { name: 'context_shift' })
    expect(study.getAttribute('href')).toBe('/rooms/studies_room?study=context_shift')
    expect(within(opened).getByRole('button', { name: "Back to the library's map" })).toBeTruthy()
    await userEvent.click(study)
    const panel = await screen.findByRole('region', { name: 'In the library' })
    const back = within(panel).getByRole('link', { name: PREPRINT })
    expect(back.getAttribute('href')).toBe('/rooms/library?piece=unresolved-context-shift')
    expect(panel.textContent).toContain('paper · 8 September 2026')
    await userEvent.click(back)
    expect(await screen.findByRole('article', { name: PREPRINT })).toBeTruthy()
  })

  it('names no piece on the panel of a study that none was written from', async () => {
    serve()
    renderAt('/rooms/studies_room?study=animals')
    expect(await screen.findByRole('region', { name: 'Findings' })).toBeTruthy()
    await waitFor(() => expect(apiClient.getLibrary).toHaveBeenCalled())
    expect(screen.queryByRole('region', { name: 'In the library' })).toBeNull()
  })

  it('draws a piece kept as markdown in the page, tables included', async () => {
    // No piece on the first shelf is kept as markdown, so this one is made from the real preprint's
    // card (its file a markdown file, no source) and the real text reply's shape, with a table in it
    const article: Piece = { ...(LIBRARY_REPLY.pieces.find(p => p.id === 'unresolved-context-shift') as Piece),
      id: 'a-note', title: 'A note kept as markdown', kind: 'article', file: 'docs/research/a_note.md', source: [] }
    const reply: PieceText = { ...SOURCE_TEXT_HEAD_REPLY, id: 'a-note', origin: 'file', paths: ['docs/research/a_note.md'],
      text: '# The note itself\n\n| layer | score |\n|---|---|\n| 12 | 0.52 |\n' }
    const { text } = serve({ ...LIBRARY_REPLY, pieces: [article, ...LIBRARY_REPLY.pieces] }, reply)
    renderAt('/rooms/library?piece=a-note')
    const opened = await screen.findByRole('article', { name: 'A note kept as markdown' })
    const itself = within(opened).getByRole('region', { name: 'The piece' })
    expect(within(itself).getByText('The library holds the piece itself.')).toBeTruthy()
    expect(await within(itself).findByRole('heading', { name: 'The note itself' })).toBeTruthy()
    expect(within(within(itself).getByRole('table')).getAllByRole('cell').map(c => c.textContent)).toEqual(['12', '0.52'])
    expect(text).toHaveBeenCalledWith('a-note')
    expect(document.querySelector('iframe')).toBeNull()
    // its digest didn't come (the backend has no such piece): the card stays and says so
    expect(await within(opened).findByText(/^The digest didn't load:/)).toBeTruthy()
  })

  it("lists a piece whose file can't be read under everything, with why, and says so when it is opened", async () => {
    serve({ ...LIBRARY_REPLY, pieces: [...LIBRARY_REPLY.pieces, { id: 'typo', error: 'unknown field tittle' }] })
    renderAt('/rooms/library?section=everything')
    const nav = await sectionsNav()
    expect(within(nav).getByRole('button', { name: /^Everything/ }).textContent).toBe('Everything13')
    const rows = within(shelf()).getAllByRole('listitem')
    expect(rows).toHaveLength(13)
    expect(rows[12].textContent).toBe("typoIts file can't be read: unknown field tittle")
    renderAt('/rooms/library?piece=typo')
    expect(await screen.findByText("The file of typo can't be read: unknown field tittle")).toBeTruthy()
  })
})

describe('a piece named by typed words', () => {
  it("opens from the jump box's library line, and the address then names the piece", async () => {
    serve()
    renderAt('/rooms/entrance_hall?session=s1')
    await userEvent.type(screen.getByRole('combobox', { name: 'Jump to a room' }), 'library zoom{Enter}')
    expect(await screen.findByRole('article', { name: ZOOM })).toBeTruthy()
    await waitFor(() => expect(where()).toBe('/rooms/library?session=s1&piece=zoom-in-circuits'))
  })

  it('shows what fits when the words fit two pieces or none', async () => {
    serve()
    renderAt('/rooms/entrance_hall')
    const box = screen.getByRole('combobox', { name: 'Jump to a room' })
    await userEvent.type(box, 'library monosemanticity{Enter}')
    await waitFor(() => expect(where()).toBe('/rooms/library?q=monosemanticity'))
    expect(within(shelf()).getByRole('heading', { level: 2 }).textContent).toBe('2 pieces fit "monosemanticity"')
    await userEvent.type(box, 'library xyzzy{Enter}')
    await waitFor(() => expect(where()).toBe('/rooms/library?q=xyzzy'))
    expect(within(shelf()).getByRole('heading', { level: 2 }).textContent).toBe('No piece fits "xyzzy"')
  })
})
