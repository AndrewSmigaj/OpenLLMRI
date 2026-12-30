// The library's rules (ROOM-5, ROOM-39, ROOM-40), against the backend's real replies of 2026-12-29
// (test/libraryReplies.ts). The numbers expected here were counted by hand from the twelve files in
// data/library/pieces/ and from the map in data/library/library.yaml.
import { describe, expect, it } from 'vitest'
import { LIBRARY_REPLY, PREPRINT_REPLY, SEARCHES, ZOOM_IN_REPLY } from '../test/libraryReplies'
import type { Library, Piece, PieceEntry } from '../types/library'
import {
  EVERYTHING, WRITTEN_HERE, areaOf, authorsLine, dateText, findPiece, findSection, kindName, narrow, offers, ordered,
  piecesOf, piecesOfStudy, readPlace, readable, sections, shown, writePlace,
} from './library'

const ids = (pieces: PieceEntry[]) => pieces.map(p => p.id)
const piece = (id: string): Piece => readable(LIBRARY_REPLY.pieces).find(p => p.id === id)!
const BROKEN = { id: 'typo', error: 'the piece has no head (YAML between two lines of ---)' }
const WITH_BROKEN: Library = { ...LIBRARY_REPLY, pieces: [...LIBRARY_REPLY.pieces, BROKEN] }
const section = (id: string) => findSection(LIBRARY_REPLY, id)!

describe('the sections', () => {
  it('counts everything, what was written here, and each area', () => {
    const found = sections(LIBRARY_REPLY)
    expect(found.everything).toBe(12)
    expect(found.here).toBe(2)
    expect(found.fields.map(f => [f.id, f.count])).toEqual([['mechanistic_interpretability', 12], ['linguistics', 2], ['alignment', 3]])
    expect(found.fields.flatMap(f => f.areas.map(a => [a.id, a.count]))).toEqual([
      ['circuits', 6], ['superposition_features', 4], ['causal_interventions', 4], ['representation_geometry', 3],
      ['training_dynamics', 3], ['word_meaning', 2], ['safety_behaviour', 3],
    ])
    expect(found.fields[0].areas[0]).toMatchObject({ name: 'Circuits' })
    expect(found.fields[0].areas[0].summary).toMatch(/^Reading the algorithm a network runs/)
  })

  it('counts a piece in two areas in both, and once in the field that holds both', () => {
    expect(piece('induction-heads').areas).toEqual(['circuits', 'training_dynamics'])
    const mechanistic = sections(LIBRARY_REPLY).fields[0]
    expect(mechanistic.areas.reduce((sum, a) => sum + a.count, 0)).toBe(20) // 6 + 4 + 4 + 3 + 3
    expect(mechanistic.count).toBe(12) // every piece once
  })

  it('counts a piece that cannot be read under everything alone', () => {
    const found = sections(WITH_BROKEN)
    expect(found.everything).toBe(13)
    expect(found.here).toBe(2)
    expect(found.fields.map(f => f.count)).toEqual([12, 2, 3])
  })

  it('reads an id as everything, written here or an area, and nothing for an id the map does not have', () => {
    expect(findSection(LIBRARY_REPLY, EVERYTHING)).toEqual({ kind: 'everything' })
    expect(findSection(LIBRARY_REPLY, WRITTEN_HERE)).toEqual({ kind: 'here' })
    const found = findSection(LIBRARY_REPLY, 'word_meaning')
    expect(found).toMatchObject({ kind: 'area', field: { id: 'linguistics' }, area: { name: 'Words and their meanings' } })
    expect(findSection(LIBRARY_REPLY, 'alchemy')).toBeNull()
    expect(findSection(LIBRARY_REPLY, '')).toBeNull()
    expect(areaOf(LIBRARY_REPLY, 'safety_behaviour')?.name).toBe('Safety-relevant behaviour, seen inside')
    expect(areaOf(LIBRARY_REPLY, 'alchemy')).toBeNull()
  })
})

describe("a section's pieces", () => {
  it('lists an area newest first', () => {
    expect(ids(piecesOf(LIBRARY_REPLY, section('circuits')))).toEqual([
      'biology-of-a-large-language-model', // 27 March 2025
      'grokking-progress-measures', // 12 January 2023
      'indirect-object-identification', // 1 November 2022
      'induction-heads', // 8 March 2022
      'transformer-circuits-framework', // 22 December 2021
      'zoom-in-circuits', // 10 March 2020
    ])
  })

  it('lists what was written here, a date of a month among dates of a day', () => {
    expect(ids(piecesOf(LIBRARY_REPLY, section(WRITTEN_HERE)))).toEqual(['unresolved-context-shift', 'concept-trajectory-analysis'])
    expect(ids(piecesOf(LIBRARY_REPLY, section('representation_geometry')))).toEqual([
      'unresolved-context-shift', 'concept-trajectory-analysis', 'toy-models-of-superposition', // 2026-09-08, 2025-07, 2022-09-14
    ])
  })

  it('lists everything newest first, the pieces that cannot be read last', () => {
    const all = ids(piecesOf(WITH_BROKEN, section(EVERYTHING)))
    expect(all).toHaveLength(13)
    expect(all.slice(0, 3)).toEqual(['unresolved-context-shift', 'concept-trajectory-analysis', 'biology-of-a-large-language-model'])
    expect(all.slice(-2)).toEqual(['zoom-in-circuits', 'typo'])
    expect(ids(piecesOf(WITH_BROKEN, section('circuits')))).not.toContain('typo')
  })

  it('orders two pieces of one date by title, and a year alone before that year’s months', () => {
    const dated = (id: string, date: string, title: string): Piece => ({ ...piece('zoom-in-circuits'), id, date, title })
    const found = ordered([dated('a', '2022', 'A year alone'), dated('c', '2022-03', 'Zebra'), dated('b', '2022-03', 'Aardvark')])
    expect(ids(found)).toEqual(['b', 'c', 'a'])
  })
})

describe('narrowing by words', () => {
  it('finds what the backend finds, for every search copied from it', () => {
    expect(Object.keys(SEARCHES).length).toBeGreaterThanOrEqual(14)
    for (const [typed, expected] of Object.entries(SEARCHES)) {
      expect(ids(narrow(LIBRARY_REPLY.pieces, typed, LIBRARY_REPLY)), typed).toEqual(expected)
    }
  })

  it('reads a title, an author with a year, and an area by its name', () => {
    const found = (typed: string) => ids(narrow(LIBRARY_REPLY.pieces, typed, LIBRARY_REPLY))
    expect(found('CIRCUITS  zoom')).toEqual(['zoom-in-circuits'])
    expect(found('olah 2024')).toEqual(['scaling-monosemanticity'])
    expect(found('words meanings')).toEqual(['concept-trajectory-analysis', 'unresolved-context-shift']) // the area's two pieces
    expect(found('circuits')).toHaveLength(6) // the area's six; a venue named "Transformer Circuits Thread" brings none
  })

  it('takes a word typed as the start of a word, not its middle, and every word must be there', () => {
    const found = (typed: string) => ids(narrow(LIBRARY_REPLY.pieces, typed, LIBRARY_REPLY))
    expect(found('gramm')).toEqual(['concept-trajectory-analysis']) // "grammatical"
    expect(found('here')).toEqual([]) // "where" is in a note
    expect(found('zoom 2024')).toEqual([])
    expect(found('   ')).toHaveLength(12) // nothing typed narrows nothing
  })

  it('finds a piece that cannot be read by its id', () => {
    expect(ids(narrow(WITH_BROKEN.pieces, 'typo', WITH_BROKEN))).toEqual(['typo'])
    expect(ids(narrow(WITH_BROKEN.pieces, 'yaml', WITH_BROKEN))).toEqual([]) // its error is not searched
  })
})

describe('a piece named by typed words', () => {
  it('is the piece with that id, typed with hyphens or with spaces', () => {
    expect(findPiece(LIBRARY_REPLY, 'zoom-in-circuits')?.id).toBe('zoom-in-circuits')
    expect(findPiece(LIBRARY_REPLY, ' Induction Heads ')?.id).toBe('induction-heads')
  })

  it('is the only piece the words narrow to', () => {
    expect(findPiece(LIBRARY_REPLY, 'biology')?.id).toBe('biology-of-a-large-language-model')
    expect(findPiece(LIBRARY_REPLY, 'grokking')?.id).toBe('grokking-progress-measures')
    expect(findPiece(LIBRARY_REPLY, 'olah 2024')?.id).toBe('scaling-monosemanticity')
  })

  it('is none when the words fit two pieces, fit nothing, or nothing is typed', () => {
    expect(ids(narrow(LIBRARY_REPLY.pieces, 'monosemanticity', LIBRARY_REPLY))).toEqual(['scaling-monosemanticity', 'towards-monosemanticity'])
    expect(findPiece(LIBRARY_REPLY, 'monosemanticity')).toBeNull()
    expect(findPiece(LIBRARY_REPLY, 'xyzzy')).toBeNull()
    expect(findPiece(LIBRARY_REPLY, '  ')).toBeNull()
  })
})

describe('what the library offers of a piece', () => {
  it('offers a paper written here in the browser’s PDF reader, and says when it holds the source', () => {
    expect(offers(PREPRINT_REPLY)).toEqual({ reader: 'pdf', held: 'The library holds the paper and its source text.' })
    expect(offers(piece('concept-trajectory-analysis'))).toEqual({ reader: 'pdf', held: 'The library holds the paper.' })
  })

  it('offers a piece written elsewhere as its digest and its links', () => {
    expect(ZOOM_IN_REPLY.links).toHaveLength(2)
    expect(offers(ZOOM_IN_REPLY)).toEqual({ reader: null, held: 'The library holds a digest and links: the piece itself is at its source.' })
    expect(offers(piece('indirect-object-identification')).held).toBe('The library holds a digest and a link: the piece itself is at its source.')
  })

  it('offers an article kept as markdown to be drawn in the page, and no reader for a file that is not there', () => {
    const article: Piece = { ...PREPRINT_REPLY, file: 'docs/research/animals.md', source: [] }
    expect(offers(article)).toEqual({ reader: 'markdown', held: 'The library holds the piece itself.' })
    const lost: Piece = { ...article, holds: { digest: true, text: false, file: false } }
    expect(offers(lost)).toEqual({ reader: null, held: 'The library holds a digest of this piece, not its text.' })
  })

  it('names a kind as the map does, writes a date by how much of it there is, and shortens a long list of authors', () => {
    expect(kindName(LIBRARY_REPLY, 'paper')).toBe('paper')
    expect(kindName(LIBRARY_REPLY, 'poster')).toBe('poster')
    expect(dateText('2020-03-10')).toBe('10 March 2020')
    expect(dateText('2025-07')).toBe('July 2025')
    expect(dateText('2022')).toBe('2022')
    expect(authorsLine(piece('unresolved-context-shift').authors)).toBe('Andrew Smigaj')
    expect(authorsLine(piece('concept-trajectory-analysis').authors)).toBe('Andrew Smigaj, Claude Anthropic, Grok xAI')
    expect(piece('transformer-circuits-framework').authors).toHaveLength(25)
    expect(authorsLine(piece('transformer-circuits-framework').authors)).toBe('Nelson Elhage, Neel Nanda, Catherine Olsson and 22 others')
    expect(authorsLine(['A', 'B', 'C', 'D'])).toBe('A, B, C and 1 other')
  })
})

describe("a study's pieces", () => {
  it('are the pieces written from it', () => {
    expect(ids(piecesOfStudy(LIBRARY_REPLY, 'context_shift'))).toEqual(['unresolved-context-shift'])
    expect(piecesOfStudy(LIBRARY_REPLY, 'tank_polysemy')).toEqual([])
    expect(piecesOfStudy(WITH_BROKEN, '')).toEqual([])
  })
})

describe('the address', () => {
  it('is read into a place, and a place is written back keeping the other keys', () => {
    const address = new URLSearchParams('session=session_1434a9be&lens=tank-k5-n15&section=circuits&piece=zoom-in-circuits')
    const place = readPlace(address)
    expect(place).toEqual({ section: 'circuits', piece: 'zoom-in-circuits', q: '' })
    expect(writePlace(address, place).toString()).toBe(address.toString())
    const closed = writePlace(address, { piece: '' })
    expect(closed.toString()).toBe('session=session_1434a9be&lens=tank-k5-n15&section=circuits')
    expect(address.get('piece')).toBe('zoom-in-circuits') // the address given is not changed
    const searched = writePlace(closed, { q: 'olah 2024', section: '' })
    expect(readPlace(searched)).toEqual({ section: '', piece: '', q: 'olah 2024' })
    expect(searched.get('lens')).toBe('tank-k5-n15')
    expect(readPlace(new URLSearchParams(''))).toEqual({ section: '', piece: '', q: '' })
  })

  it('shows a piece over a search, a search over a section, and the map with nothing chosen', () => {
    expect(shown({ section: 'circuits', piece: 'zoom-in-circuits', q: 'zoom' })).toEqual({ kind: 'piece', piece: 'zoom-in-circuits' })
    expect(shown({ section: 'circuits', piece: '', q: 'zoom' })).toEqual({ kind: 'search', q: 'zoom' })
    expect(shown({ section: 'circuits', piece: '', q: '  ' })).toEqual({ kind: 'section', section: 'circuits' })
    expect(shown({ section: '', piece: '', q: '' })).toEqual({ kind: 'map' })
  })
})
