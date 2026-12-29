import { describe, expect, it } from 'vitest'
import type { AppRoom, InstituteLayout, InstituteRoom } from '../types/institute'
import { DEPARTMENT_ACCENTS, KIND_ACCENTS, NEUTRAL_ACCENT, accentOf } from '../theme/accents'
import { roomFill } from './instituteMap'
import { APP_ROOM_NAMES, NOT_BUILT, findRoom, followRoom, goFor, hasPage, observatoryPath, onWorkshop, pageRoom, readsLens,
  roomLocation, roomPath, showPath, showView, workshopPath } from './rooms'

const room = (id: string, extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name: id, area: [0, 0, 0, 0], summary: '', opens: null, department: null, corridor: false, notes: [], stairs: null, preset: null,
  ...extra,
})

const LAYOUT: InstituteLayout = {
  version: 2, title: '', about: '', grid: { columns: [1], rows: [1] }, entrance: 'hall', doors: [],
  departments: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
  rooms: [
    room('hall', { opens: 'entrance' }),
    room('public', { opens: 'simulation' }),
    room('dept_b', { opens: 'department', department: 'b' }),
    room('dept_b_sim', { opens: 'simulation', department: 'b' }),
    room('dept_b_lab', { opens: 'lab', department: 'b' }),
    room('lounge'),
    room('corridor', { corridor: true }),
    room('obs', { opens: 'observatory' }),
    room('shop', { opens: 'workshop' }),
  ],
}

describe('room pages', () => {
  it('gives a page to every room that opens an app room, and none to the rest', () => {
    expect(LAYOUT.rooms.filter(hasPage).map(r => r.id)).toEqual(['hall', 'public', 'dept_b', 'dept_b_sim', 'dept_b_lab', 'obs', 'shop'])
    expect(findRoom(LAYOUT, 'lounge')?.id).toBe('lounge')
    expect(findRoom(LAYOUT, 'kitchen')).toBeNull()
  })

  it("keeps the lens view's state when moving, and drops the page's own keys", () => {
    expect(roomLocation('dept_b', '?session=s1&lens=tank&zoom=12&pick=lounge'))
      .toEqual({ pathname: '/rooms/dept_b', search: '?session=s1&lens=tank&zoom=12' })
    expect(roomLocation('hall', '')).toEqual({ pathname: '/rooms/hall', search: '' })
    expect(roomPath('a b')).toBe('/rooms/a%20b')
  })

  it("names every app room, and says what builds each room that isn't built yet", () => {
    const kinds: AppRoom[] = ['entrance', 'simulation', 'department', 'lab', 'observatory', 'workshop', 'library', 'studies',
      'meeting', 'cold_storage']
    for (const kind of kinds) expect(APP_ROOM_NAMES[kind]).toBeTruthy()
    const built: AppRoom[] = ['entrance', 'cold_storage', 'studies', 'observatory', 'workshop', 'department'] // steps 2, 4, 5, 6, 7 and 8
    for (const kind of built) expect(NOT_BUILT[kind]).toBeUndefined()
    for (const kind of kinds.filter(k => !built.includes(k))) expect(NOT_BUILT[kind]?.when).toBeTruthy()
  })
})

describe('where a lens is read', () => {
  it("is the observatory's page, and Layers while the layout hasn't loaded", () => {
    expect(observatoryPath(LAYOUT)).toBe('/rooms/obs')
    expect(observatoryPath(null)).toBe('/layers')
    expect(observatoryPath({ ...LAYOUT, rooms: LAYOUT.rooms.filter(r => r.opens !== 'observatory') })).toBe('/layers')
  })

  it('shows the pickers on the observatory, Layers and Build, and on no other room', () => {
    for (const path of ['/layers', '/build', '/rooms/obs', '/rooms/shop']) expect(readsLens(path, LAYOUT)).toBe(true)
    expect(readsLens('/rooms/shop', null)).toBe(false)
    for (const path of ['/rooms/hall', '/rooms/dept_b_lab']) expect(readsLens(path, LAYOUT)).toBe(false)
    expect(readsLens('/rooms/obs', null)).toBe(false)
    expect(readsLens('/layers', null)).toBe(true)
  })

  it('opens a show command in the workspace it names', () => {
    expect(showPath('build', '/rooms/hall', LAYOUT)).toBe('/build')
    expect(showPath('layers', '/rooms/hall', LAYOUT)).toBe('/layers') // the lab's own command asks for Layers
    expect(showPath('observatory', '/layers', LAYOUT)).toBe('/rooms/obs')
    expect(showPath('observatory', '/layers', null)).toBe('/layers')
    expect(showPath('workshop', '/layers', LAYOUT)).toBe('/rooms/shop')
    expect(showPath('workshop', '/rooms/obs', null)).toBe('/build') // Build, while the layout hasn't loaded
  })

  it("knows the lens workshop's page", () => {
    expect(workshopPath(LAYOUT)).toBe('/rooms/shop')
    expect(workshopPath({ ...LAYOUT, rooms: LAYOUT.rooms.filter(r => r.opens !== 'workshop') })).toBe('/build')
    expect(onWorkshop('/rooms/shop', LAYOUT)).toBe(true)
    for (const path of ['/rooms/obs', '/build']) expect(onWorkshop(path, LAYOUT)).toBe(false)
    expect(onWorkshop('/build', null)).toBe(false)
  })

  it('opens a show command that names none where the viewer is', () => {
    expect(showPath(undefined, '/rooms/hall', LAYOUT)).toBe('/rooms/obs')
    expect(showPath(undefined, '/rooms/obs', LAYOUT)).toBe('/rooms/obs')
    expect(showPath(undefined, '/rooms/shop', LAYOUT)).toBe('/rooms/shop') // the workshop reads a lens too
    expect(showPath(undefined, '/layers', LAYOUT)).toBe('/layers')
    expect(showPath(undefined, '/build', LAYOUT)).toBe('/layers')
    expect(showPath(undefined, '/rooms/dept_b_lab', LAYOUT)).toBe('/layers') // a lab keeps Layers until its own page
    expect(showPath(undefined, '/rooms/hall', null)).toBe('/layers')
  })

  it("reads a show command's view from defaults, and its folded panels with care", () => {
    const view = showView({ session: 's1', lens: 'tank', zoom: 12, fold: 'side experts attic' })
    expect(view).toMatchObject({ session: 's1', lens: 'tank', zoom: 12, d3: true, fold: ['experts', 'side'] })
    expect(showView({ session: 's1', fold: ['lower'] }).fold).toEqual(['lower'])
    expect(showView({ session: 's1' }).fold).toEqual([])
    expect(showView({ session: 's1', open: 'versions attic validation' }).open).toEqual(['validation', 'versions'])
    expect(showView({ session: 's1', open: ['massmean', 'build'] }).open).toEqual(['massmean'])
    expect(showView({ session: 's1' }).open).toEqual([])
  })
})

describe('room accents', () => {
  it("gives a department's rooms the department's colour, in the layout's order", () => {
    for (const id of ['dept_b', 'dept_b_sim', 'dept_b_lab']) {
      expect(accentOf(findRoom(LAYOUT, id)!, LAYOUT)).toEqual(DEPARTMENT_ACCENTS[1])
    }
  })

  it('gives the other rooms the colour of the room they open, or a neutral one', () => {
    expect(accentOf(findRoom(LAYOUT, 'hall')!, LAYOUT)).toEqual(KIND_ACCENTS.entrance)
    expect(accentOf(findRoom(LAYOUT, 'public')!, LAYOUT)).toEqual(KIND_ACCENTS.simulation)
    expect(accentOf(findRoom(LAYOUT, 'lounge')!, LAYOUT)).toEqual(NEUTRAL_ACCENT)
  })

  it("tints a department's rooms on the map with the soft side of its accent", () => {
    expect(roomFill(findRoom(LAYOUT, 'dept_b_lab')!, LAYOUT, new Set())).toBe(DEPARTMENT_ACCENTS[1].soft)
  })

  it('keeps every accent distinct', () => {
    const strong = [...DEPARTMENT_ACCENTS, ...Object.values(KIND_ACCENTS)].map(a => a!.strong)
    expect(new Set(strong).size).toBe(strong.length)
  })
})

describe('moving rooms both ways', () => {
  it('reads the room a page shows, and none on Layers or Build', () => {
    expect(pageRoom('/rooms/dept_b')).toBe('dept_b')
    expect(pageRoom('/rooms/a%20b')).toBe('a b')
    expect(pageRoom('/layers')).toBeNull()
    expect(pageRoom('/rooms')).toBeNull()
  })

  it('follows the character into a room with a page while it shows a room page', () => {
    expect(followRoom({ room: 'public' }, '/rooms/hall', LAYOUT)).toEqual({ open: 'public' })
    expect(followRoom({ room: 'corridor' }, '/rooms/hall', LAYOUT)).toEqual({}) // no page: stay
    expect(followRoom({ room: 'lounge' }, '/rooms/hall', LAYOUT)).toEqual({})
    expect(followRoom({ room: 'hall' }, '/rooms/hall', LAYOUT)).toEqual({}) // already there
    expect(followRoom({ room: 'public' }, '/layers', LAYOUT)).toEqual({}) // Layers stays
    expect(followRoom({ room: 'public' }, '/rooms/hall', null)).toEqual({})
    expect(followRoom({ room: null }, '/rooms/hall', LAYOUT)).toEqual({})
  })

  it("at login, moves the character to the page's room instead of jumping", () => {
    expect(followRoom({ room: 'hall', login: true }, '/rooms/dept_b', LAYOUT)).toEqual({ go: 'dept_b' })
    expect(followRoom({ room: 'hall', login: true }, '/rooms/hall', LAYOUT)).toEqual({})
    expect(followRoom({ room: 'hall', login: true }, '/rooms/kitchen', LAYOUT)).toEqual({}) // no such room
    expect(followRoom({ room: 'hall', login: true }, '/build', LAYOUT)).toEqual({})
  })

  it("moves the character when a room page is chosen, and never when the page already follows it", () => {
    expect(goFor('/rooms/dept_b', 'hall')).toBe('dept_b')
    expect(goFor('/rooms/hall', 'hall')).toBeNull()
    expect(goFor('/rooms/dept_b', null)).toBeNull() // not in the institute, or not connected
    expect(goFor('/layers', 'hall')).toBeNull()
  })
})
