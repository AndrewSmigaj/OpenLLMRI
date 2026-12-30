import { describe, expect, it } from 'vitest'
import type { InstituteLayout, InstituteRoom } from '../types/institute'
import type { LensSummary } from '../types/lens'
import { findLens, matchRooms, readJump, suggestRooms } from './jump'
import { POSITION, answering } from '../test/lenses'

const room = (id: string, name: string, extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name, area: [0, 0, 0, 0], summary: '', description: '', opens: null, department: null, corridor: false, notes: [], stairs: null, preset: null,
  ...extra,
})

// The rooms of the real layout that the reading depends on (areas don't matter here)
const LAYOUT: InstituteLayout = {
  version: 2, title: '', about: '', grid: { columns: [1], rows: [1] }, entrance: 'entrance_hall',
  departments: [{ id: 'linguistics', name: 'Linguistics' }, { id: 'mech_interp', name: 'General mechanistic interpretability' },
    { id: 'discordant', name: 'Discordant studies' }],
  doors: [],
  rooms: [
    room('entrance_hall', 'Entrance hall', { opens: 'entrance' }),
    room('public_sim_1', 'Public simulation room 1', { opens: 'simulation' }),
    room('public_sim_2', 'Public simulation room 2', { opens: 'simulation' }),
    room('lounge', 'Lounge'),
    room('central_corridor', 'Central corridor', { corridor: true }),
    room('department_corridor', 'Department corridor', { corridor: true }),
    room('lens_workshop', 'Lens workshop', { opens: 'workshop' }),
    room('studies_room', 'Studies room', { opens: 'studies' }),
    room('linguistics', 'Linguistics', { opens: 'department', department: 'linguistics' }),
    room('linguistics_sim', 'Linguistics simulation room', { opens: 'simulation', department: 'linguistics' }),
    room('polysemy_lab', 'Polysemy lab', { opens: 'lab', department: 'linguistics' }),
    room('mech_interp', 'General mechanistic interpretability', { opens: 'department', department: 'mech_interp' }),
    room('mech_interp_sim', 'Mechanistic interpretability simulation room', { opens: 'simulation', department: 'mech_interp' }),
    room('discordant', 'Discordant studies', { opens: 'department', department: 'discordant' }),
  ],
}

const goesTo = (text: string) => {
  const jump = readJump(text, LAYOUT)
  return jump.kind === 'room' ? jump.room.id : jump.kind
}

describe('reading the jump box', () => {
  it('goes to a room by its whole name, its start, a word of it or its id', () => {
    expect(goesTo('Lens workshop')).toBe('lens_workshop')
    expect(goesTo('lens work')).toBe('lens_workshop')
    expect(goesTo('workshop')).toBe('lens_workshop')
    expect(goesTo('polysemy_lab')).toBe('polysemy_lab')
    expect(goesTo('hall')).toBe('entrance_hall')
  })

  it('reads go, go to, enter and "the" the way the MUD does', () => {
    expect(goesTo('go workshop')).toBe('lens_workshop')
    expect(goesTo('go to the studies room')).toBe('studies_room')
    expect(goesTo('enter lab')).toBe('polysemy_lab')
    expect(goesTo('  GO   Linguistics ')).toBe('linguistics')
  })

  it('reads word by word, in order', () => {
    expect(goesTo('ling sim')).toBe('linguistics_sim')
    expect(goesTo('mech interp')).toBe('mech_interp') // its id, whole, beats the simulation room's start
    expect(readJump('sim ling', LAYOUT).kind).toBe('answer') // out of order
  })

  it('prefers a whole name, then a start, then words', () => {
    expect(goesTo('linguistics')).toBe('linguistics') // whole, beating the simulation room's start
    expect(goesTo('studies')).toBe('studies_room') // a start, beating "Discordant studies"
  })

  it('asks which room when several fit equally', () => {
    const jump = readJump('simulation', LAYOUT)
    expect(jump.kind).toBe('choose')
    if (jump.kind === 'choose') {
      expect(jump.rooms.map(r => r.id)).toEqual(['public_sim_1', 'public_sim_2', 'linguistics_sim', 'mech_interp_sim'])
      expect(jump.message).toContain('4 rooms')
    }
  })

  it('answers for rooms in the MUD only, and for unknown names', () => {
    expect(readJump('lounge', LAYOUT)).toEqual({ kind: 'answer', message: 'The lounge is a place in the MUD, with no page in the app.' })
    expect(readJump('corridor', LAYOUT)).toEqual({
      kind: 'answer', message: 'The central corridor and the department corridor are places in the MUD, with no page in the app.',
    })
    const unknown = readJump('kitchen', LAYOUT)
    expect(unknown.kind).toBe('answer')
    if (unknown.kind === 'answer') expect(unknown.message).toContain('"kitchen"')
  })

  it('reads the lens commands: show a lens by name, list them, and where lenses are built', () => {
    expect(readJump('lens show Tank-k5-n15', LAYOUT)).toEqual({ kind: 'lens', name: 'Tank-k5-n15' }) // the name as typed
    expect(readJump('Lens Show tank', LAYOUT)).toEqual({ kind: 'lens', name: 'tank' })
    for (const text of ['lens', 'lens list', 'lens show']) expect(readJump(text, LAYOUT)).toEqual({ kind: 'lens', name: '' })
    expect(readJump('lens build tank k=5', LAYOUT)).toMatchObject({ kind: 'build', room: { id: 'lens_workshop' } })
    const without = { ...LAYOUT, rooms: LAYOUT.rooms.filter(r => r.opens !== 'workshop') }
    expect(readJump('lens build', without)).toEqual({ kind: 'answer', message: 'The institute has no lens workshop.' })
  })

  it('finds the lens a name means among a capture\'s lenses', () => {
    const lens = (name: string, extra: Partial<LensSummary> = {}) => answering({ name, kind: 'umap', legacy: false, ...extra }) as LensSummary
    const lenses = [lens('tank-k5-n15'), lens('tank-k5-n15-tuned'), lens('lab-k4-n15'), lens('old_k6', { legacy: true }),
      lens('axis', { kind: 'mass_mean' })]
    expect(findLens('tank-k5-n15', lenses)).toEqual({ lens: lenses[0], place: 'observatory' }) // the name itself, though it starts another
    expect(findLens('LAB', lenses)).toEqual({ lens: lenses[2], place: 'observatory' }) // or the only one it starts
    expect(findLens('old', lenses)).toEqual({ lens: lenses[3], place: 'observatory' })
    expect(findLens('tank', lenses)).toEqual({ message: '"tank" fits 2 lenses: tank-k5-n15, tank-k5-n15-tuned.' })
    expect(findLens('axis', lenses)).toEqual({ lens: lenses[4], place: 'workshop' }) // a mass-mean lens has no nodes to read across layers
    expect(findLens('a', [...lenses, lens('animals-k8')])).toEqual({ message: '"a" fits 2 lenses: axis (mass-mean), animals-k8.' })
    expect(findLens('', lenses)).toEqual({
      message: "This capture's lenses: tank-k5-n15, tank-k5-n15-tuned, lab-k4-n15, old_k6 (legacy), axis (mass-mean)." })
    expect(findLens('nope', lenses)).toMatchObject({ message: expect.stringContaining('No lens called "nope".') })
    expect(findLens('', [])).toEqual({ message: 'This capture has no lenses yet.' })
    // a lens is sent where what it answers can be read: nodes in the observatory whatever made its space, a position in the workshop
    const pca = lens('tank-pca', { kind: 'pca' })
    const later = lens('later-axis', { kind: 'some-later-kind', answers: POSITION })
    expect(findLens('tank-pca', [pca, later])).toEqual({ lens: pca, place: 'observatory' })
    expect(findLens('later', [pca, later])).toEqual({ lens: later, place: 'workshop' })
    expect(findLens('', [pca, later])).toEqual({ message: "This capture's lenses: tank-pca, later-axis (mass-mean)." })
  })

  it('opens the studies room for study <name>', () => {
    expect(readJump('study the animal ontology', LAYOUT)).toMatchObject({ kind: 'study', name: 'the animal ontology' })
    const study = readJump('study animals', LAYOUT)
    expect(study.kind === 'study' && study.room.id).toBe('studies_room')
    expect(goesTo('lens workshop')).toBe('lens_workshop') // a room whose name starts with "lens" still opens
  })

  it('opens the library at a piece for library <words>, and the room for its name alone', () => {
    const withLibrary = { ...LAYOUT, rooms: [...LAYOUT.rooms, room('library', 'Library', { opens: 'library' })] }
    expect(readJump('library Zoom In', withLibrary)).toMatchObject({ kind: 'library', name: 'zoom in' })
    const piece = readJump('library  induction heads ', withLibrary)
    expect(piece.kind === 'library' && [piece.room.id, piece.name]).toEqual(['library', 'induction heads'])
    expect(readJump('library', withLibrary)).toMatchObject({ kind: 'room', room: { id: 'library' } })
    expect(readJump('go library', withLibrary)).toMatchObject({ kind: 'room', room: { id: 'library' } })
    expect(readJump('library zoom', LAYOUT)).toEqual({ kind: 'answer', message: 'The institute has no library.' })
  })

  it('reads nothing from an empty box', () => {
    expect(readJump('   ', LAYOUT)).toEqual({ kind: 'none' })
    expect(suggestRooms('', LAYOUT)).toEqual([])
  })

  it('suggests only rooms with a page, best first', () => {
    expect(suggestRooms('l', LAYOUT).map(r => r.id)).toEqual(['lens_workshop', 'linguistics', 'linguistics_sim', 'polysemy_lab'])
    expect(matchRooms('l', LAYOUT).map(r => r.id)).toContain('lounge')
    expect(suggestRooms('go ling', LAYOUT).map(r => r.id)).toEqual(['linguistics', 'linguistics_sim'])
    expect(suggestRooms('simulation', LAYOUT, 2)).toHaveLength(2)
  })
})
