import { describe, expect, it } from 'vitest'
import type { AppRoom, InstituteLayout, InstituteRoom, LabPresets } from '../types/institute'
import { LAB_REPLY, LAYOUT_REPLY } from '../test/instituteReplies'
import { DEPARTMENT_ACCENTS, KIND_ACCENTS, NEUTRAL_ACCENT, accentOf } from '../theme/accents'
import { roomFill } from './instituteMap'
import { APP_ROOM_NAMES, NOT_BUILT, doorsOf, findRoom, followRoom, goFor, hasPage, isWorkbench, locksCapture, observatoryPath, onLab, onWorkshop,
  openLocation, pageRoom, readsLens, roomLocation, roomPath, showPath, showView, workshopPath } from './rooms'

const room = (id: string, extra: Partial<InstituteRoom> = {}): InstituteRoom => ({
  id, name: id, area: [0, 0, 0, 0], summary: '', description: '', opens: null, department: null, corridor: false, notes: [], stairs: null, preset: null,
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

// The test building's lab with the polysemy lab's real preset
const LABS: LabPresets = { dept_b_lab: { ...LAB_REPLY, room: 'dept_b_lab' } }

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

  it("sets a page's own keys on the way to its room, beside the lens view's state", () => {
    expect(roomLocation('dept_b', '?session=s1&lens=tank&pick=lounge', { study: 'animals' }))
      .toEqual({ pathname: '/rooms/dept_b', search: '?session=s1&lens=tank&study=animals' })
    expect(roomLocation('hall', '', { piece: 'zoom in', section: '' })).toEqual({ pathname: '/rooms/hall', search: '?piece=zoom+in' })
  })

  it("names every app room, and says what builds each room that isn't built yet", () => {
    const kinds: AppRoom[] = ['entrance', 'simulation', 'department', 'lab', 'observatory', 'workshop', 'library', 'studies',
      'meeting', 'cold_storage']
    for (const kind of kinds) expect(APP_ROOM_NAMES[kind]).toBeTruthy()
    const built: AppRoom[] = ['entrance', 'cold_storage', 'studies', 'observatory', 'workshop', 'department', 'lab',
      'simulation', 'library'] // steps 2, 4, 5, 6, 7, 8, 9 and 10
    for (const kind of built) expect(NOT_BUILT[kind]).toBeUndefined()
    for (const kind of kinds.filter(k => !built.includes(k))) expect(NOT_BUILT[kind]?.when).toBeTruthy()
  })
})

describe("a room's doors (ROOM-48)", () => {
  const real = LAYOUT_REPLY.layout! // the backend's own layout: 23 rooms, 22 doors
  const doors = (id: string) => doorsOf(real, id).map(room => room.id)

  it("are the rooms on the other side of its doors, in the layout's order", () => {
    expect(doors('entrance_hall')).toEqual(['public_sim_1', 'public_sim_2', 'public_sim_3', 'library', 'lounge', 'central_corridor'])
    expect(doors('central_corridor')).toEqual(['entrance_hall', 'observatory', 'lens_workshop', 'studies_room', 'department_corridor'])
    expect(doors('linguistics')).toEqual(['department_corridor', 'polysemy_lab', 'linguistics_sim'])
    expect(doors('polysemy_lab')).toEqual(['linguistics'])
  })

  it('list every door from both its sides, and leave no room shut in', () => {
    for (const [a, b] of real.doors) {
      expect(doors(a)).toContain(b)
      expect(doors(b)).toContain(a)
    }
    for (const room of real.rooms) expect(doors(room.id).length, room.id).toBeGreaterThan(0)
    expect(real.rooms.reduce((sum, room) => sum + doors(room.id).length, 0)).toBe(2 * real.doors.length)
  })

  it('are none for a name the layout does not hold', () => {
    expect(doorsOf(real, 'kitchen')).toEqual([])
  })

  it('are in the bar for the rooms whose panels take the whole page, and on the page for the rest', () => {
    expect(real.rooms.filter(isWorkbench).map(room => room.id)).toEqual(['observatory', 'lens_workshop', 'polysemy_lab'])
  })
})

describe('where a lens is read', () => {
  it("is the observatory's page, and Layers while the layout hasn't loaded", () => {
    expect(observatoryPath(LAYOUT)).toBe('/rooms/obs')
    expect(observatoryPath(null)).toBe('/layers')
    expect(observatoryPath({ ...LAYOUT, rooms: LAYOUT.rooms.filter(r => r.opens !== 'observatory') })).toBe('/layers')
  })

  it("shows the pickers on the observatory, the workshop, a lab's page, Layers and Build, and on no other room", () => {
    for (const path of ['/layers', '/build', '/rooms/obs', '/rooms/shop', '/rooms/dept_b_lab']) expect(readsLens(path, LAYOUT)).toBe(true)
    for (const path of ['/rooms/shop', '/rooms/obs', '/rooms/dept_b_lab']) expect(readsLens(path, null)).toBe(false)
    for (const path of ['/rooms/hall', '/rooms/dept_b', '/rooms/dept_b_sim']) expect(readsLens(path, LAYOUT)).toBe(false)
    expect(readsLens('/layers', null)).toBe(true)
  })

  it("knows a lab's page, and locks the capture there and wherever the character stands in a lab", () => {
    expect(onLab('/rooms/dept_b_lab', LAYOUT)).toBe(true)
    for (const path of ['/rooms/dept_b', '/rooms/obs', '/rooms/kitchen', '/layers']) expect(onLab(path, LAYOUT)).toBe(false)
    expect(onLab('/rooms/dept_b_lab', null)).toBe(false)
    expect(locksCapture('/rooms/dept_b_lab', LAYOUT, undefined)).toBe(true) // the MUD closed: the page still holds it
    expect(locksCapture('/rooms/dept_b_lab', LAYOUT, 'micro_world')).toBe(true)
    expect(locksCapture('/layers', LAYOUT, 'micro_world')).toBe(true) // walked into the lab while on Layers
    expect(locksCapture('/build', null, 'micro_world')).toBe(true)
    expect(locksCapture('/rooms/obs', LAYOUT, 'observatory')).toBe(false)
    expect(locksCapture('/rooms/shop', LAYOUT, undefined)).toBe(false)
    expect(locksCapture('/layers', LAYOUT, 'room')).toBe(false)
  })

  it('opens a show command in the workspace it names', () => {
    expect(showPath('build', '/rooms/hall', LAYOUT)).toBe('/build')
    expect(showPath('layers', '/rooms/hall', LAYOUT)).toBe('/layers')
    // the MUD's `lens show` in a lab asks for Layers by name, so it gets Layers from the lab's page too
    expect(showPath('layers', '/rooms/dept_b_lab', LAYOUT, LAB_REPLY.session_id, LABS)).toBe('/layers')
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
    expect(showPath(undefined, '/rooms/hall', null)).toBe('/layers')
    expect(showPath(undefined, '/rooms/kitchen', LAYOUT)).toBe('/layers') // no such room
  })

  it("keeps a show command in a lab when it names the lab's capture, and opens any other in the observatory", () => {
    const lab = '/rooms/dept_b_lab'
    expect(showPath(undefined, lab, LAYOUT, LAB_REPLY.session_id, LABS)).toBe(lab)
    expect(showPath(undefined, lab, LAYOUT, 'session_673360a5', LABS)).toBe('/rooms/obs') // a lab holds its capture
    expect(showPath(undefined, lab, LAYOUT, '', LABS)).toBe('/rooms/obs') // no capture named
    expect(showPath(undefined, lab, LAYOUT, LAB_REPLY.session_id, {})).toBe('/rooms/obs') // its preset didn't load
    expect(showPath(undefined, lab, LAYOUT)).toBe('/rooms/obs')
    // the lab's capture named from another room opens where that room's views open
    expect(showPath(undefined, '/rooms/hall', LAYOUT, LAB_REPLY.session_id, LABS)).toBe('/rooms/obs')
    expect(showPath(undefined, '/rooms/shop', LAYOUT, LAB_REPLY.session_id, LABS)).toBe('/rooms/shop')
    expect(showPath('observatory', lab, LAYOUT, LAB_REPLY.session_id, LABS)).toBe('/rooms/obs') // asked for by name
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
    // a lab is followed like any room with a page: its page loads the lab's view itself
    expect(followRoom({ room: 'dept_b_lab' }, '/rooms/dept_b', LAYOUT)).toEqual({ open: 'dept_b_lab' })
    expect(followRoom({ room: 'dept_b_lab' }, '/rooms/dept_b_lab', LAYOUT)).toEqual({})
    expect(followRoom({ room: 'dept_b_lab' }, '/layers', LAYOUT)).toEqual({}) // the old pages take its preset where they are
  })

  it("at login, moves the character to the page's room instead of jumping", () => {
    expect(followRoom({ room: 'hall', login: true }, '/rooms/dept_b', LAYOUT)).toEqual({ go: 'dept_b' })
    expect(followRoom({ room: 'hall', login: true }, '/rooms/hall', LAYOUT)).toEqual({})
    expect(followRoom({ room: 'hall', login: true }, '/rooms/dept_b_lab', LAYOUT)).toEqual({ go: 'dept_b_lab' })
    expect(followRoom({ room: 'dept_b_lab', login: true }, '/rooms/obs', LAYOUT)).toEqual({ go: 'obs' }) // logged in standing in the lab
    expect(followRoom({ room: 'hall', login: true }, '/rooms/kitchen', LAYOUT)).toEqual({}) // no such room
    expect(followRoom({ room: 'hall', login: true }, '/build', LAYOUT)).toEqual({})
  })

  it("moves the character when a room page is chosen, and never when the page already follows it", () => {
    expect(goFor('/rooms/dept_b', 'hall')).toBe('dept_b')
    expect(goFor('/rooms/hall', 'hall')).toBeNull()
    expect(goFor('/rooms/dept_b', null)).toBeNull() // not in the institute, or not connected
    expect(goFor('/layers', 'hall')).toBeNull()
  })

  it('leaves alone a page the app opened itself by following the character, and takes going back to one as a choice', () => {
    const followed = { walked: true, returned: false }
    expect(goFor('/rooms/dept_b', 'dept_b', followed)).toBeNull()
    // the character had walked on before the page showed: it is not sent back
    expect(goFor('/rooms/dept_b', 'hall', followed)).toBeNull()
    expect(goFor('/rooms/dept_b', 'corridor', followed)).toBeNull()
    // back or forward to a page once walked into is the reader's choice again
    expect(goFor('/rooms/dept_b', 'hall', { walked: true, returned: true })).toBe('dept_b')
    expect(goFor('/rooms/dept_b', 'hall', { walked: false, returned: true })).toBe('dept_b')
    expect(goFor('/rooms/dept_b', 'hall', { walked: false, returned: false })).toBe('dept_b')
  })
})

describe('an open command from the MUD', () => {
  // a library and a studies room beside the test building's rooms
  const WITH_LIBRARY: InstituteLayout = { ...LAYOUT, rooms: [...LAYOUT.rooms, room('library', { opens: 'library' })] }
  const from = (command: { room?: unknown; at?: unknown }, pathname = '/rooms/library', search = '') =>
    openLocation(command, pathname, search, WITH_LIBRARY)

  it("leads to the room's page at the place it names, keeping the lens view and dropping the page's earlier place", () => {
    expect(from({ room: 'library', at: { section: 'circuits' } })).toEqual({ pathname: '/rooms/library', search: '?section=circuits' })
    expect(from({ room: 'library', at: { piece: 'zoom-in-circuits' } }, '/rooms/library', '?session=s1&lens=tank&section=circuits&q=zoom'))
      .toEqual({ pathname: '/rooms/library', search: '?session=s1&lens=tank&piece=zoom-in-circuits' })
    expect(from({ room: 'library', at: { q: 'olah 2024' } }, '/rooms/hall')).toEqual({ pathname: '/rooms/library', search: '?q=olah+2024' })
    expect(from({ room: 'library' })).toEqual({ pathname: '/rooms/library', search: '' }) // no place: the room's page as it opens
  })

  it('takes only text from the place, since it comes from outside', () => {
    expect(from({ room: 'library', at: { section: 'circuits', piece: 7, q: null, more: { deep: 'x' } } }))
      .toEqual({ pathname: '/rooms/library', search: '?section=circuits' })
    expect(from({ room: 'library', at: 'circuits' })).toEqual({ pathname: '/rooms/library', search: '' })
  })

  it('does nothing for a room without a page, a room the layout does not hold, or no room named', () => {
    expect(from({ room: 'lounge', at: { section: 'circuits' } })).toBeNull()
    expect(from({ room: 'corridor' })).toBeNull()
    expect(from({ room: 'attic' })).toBeNull()
    expect(from({ at: { section: 'circuits' } })).toBeNull()
    expect(from({ room: 7 })).toBeNull()
    expect(openLocation({ room: 'library' }, '/rooms/library', '', null)).toBeNull() // the layout hasn't loaded
  })

  it('is not followed on Layers or Build, like a walk', () => {
    expect(from({ room: 'library', at: { section: 'circuits' } }, '/layers')).toBeNull()
    expect(from({ room: 'library', at: { section: 'circuits' } }, '/build')).toBeNull()
  })
})
