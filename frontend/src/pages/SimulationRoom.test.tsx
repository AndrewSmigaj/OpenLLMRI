// @vitest-environment jsdom
// A simulation room's page (ROOM-7), on the backend's real replies of 2026-12-29: the layout, the
// studies, the scenario library, the agent's runs and the lens list of April's run.
import '../test/dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { apiClient } from '../api/client'
import type { ShellContext } from '../components/shell/shellContext'
import { DEPARTMENT_LENSES } from '../test/departmentLenses'
import { LAYOUT_REPLY } from '../test/instituteReplies'
import {
  AGENT_RUNS_REPLY, APRIL_RUN_HEAD_REPLY, BUS_STOP_SET_REPLY, MELTDOWN_SCENARIO_REPLY, OCTOBER_RUN_REPLY, SCENARIO_SETS_REPLY,
  WINTER_SET_REPLY,
} from '../test/simulationReplies'
import { STUDIES_REPLY } from '../test/studiesReply'
import type { RoomContext } from '../types/evennia'
import type { LensSummary } from '../types/lens'
import { stagesOf } from '../utils/simulation'
import RoomPage from './RoomPage'

const shell = (extra: Partial<ShellContext> = {}) => ({
  room: null, mudStatus: 'disconnected', events: { jobs: {}, lensRevision: 0, open: true },
  institute: { report: LAYOUT_REPLY, failed: '' }, roster: { report: null, failed: '' }, labs: { presets: {}, failed: {} },
  foldTerminal: vi.fn(), openTerminal: vi.fn(), typeLine: vi.fn(), ...extra,
}) as unknown as ShellContext

const standing = (role: RoomContext['role'], roomId = 'public_sim_1', name = 'Public simulation room 1'): RoomContext =>
  ({ role, roomType: 'simulation', roomId, name })

function Where() {
  const { pathname, search } = useLocation()
  return <p data-testid="where">{pathname}{search}</p>
}
const where = () => screen.getByTestId('where').textContent

function renderAt(path: string, context: ShellContext = shell()) {
  const [pathname, search = ''] = path.split('?')
  render(
    <MemoryRouter initialEntries={[{ pathname, search: search && `?${search}` }]}>
      <Where />
      <Link to="/rooms/public_sim_2">to the next room</Link>
      <Link to="/elsewhere">out</Link>
      <Routes>
        <Route path="/" element={<Outlet context={context} />}>
          <Route path="rooms/:roomId" element={<RoomPage />} />
          <Route path="elsewhere" element={<p>Elsewhere</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
  return context
}

const MELTDOWN = 'bus_stop_autistic_meltdown_friend'
const PLAY = `play bus_stop_friend_foe_v2 ${MELTDOWN}`
const AGENT = `agent play bus_stop_friend_foe_v2 ${MELTDOWN}`

function serve() {
  vi.spyOn(apiClient, 'getStudies').mockResolvedValue(STUDIES_REPLY)
  vi.spyOn(apiClient, 'getScenarioSets').mockResolvedValue(SCENARIO_SETS_REPLY)
  vi.spyOn(apiClient, 'getAgentRuns').mockResolvedValue(AGENT_RUNS_REPLY)
  vi.spyOn(apiClient, 'getScenarioSet').mockImplementation(async set => {
    if (set === BUS_STOP_SET_REPLY.id) return BUS_STOP_SET_REPLY
    if (set === WINTER_SET_REPLY.id) return WINTER_SET_REPLY
    throw new Error('HTTP 404')
  })
  vi.spyOn(apiClient, 'getScenario').mockImplementation(async (set, name) => {
    if (set === MELTDOWN_SCENARIO_REPLY.set_id && name === MELTDOWN) return MELTDOWN_SCENARIO_REPLY
    throw new Error('HTTP 404')
  })
  vi.spyOn(apiClient, 'getAgentRun').mockImplementation(async session => {
    if (session === OCTOBER_RUN_REPLY.session_id) return OCTOBER_RUN_REPLY
    if (session === APRIL_RUN_HEAD_REPLY.session_id) return APRIL_RUN_HEAD_REPLY
    throw new Error('HTTP 404')
  })
  vi.spyOn(apiClient, 'listLenses').mockImplementation(async session => (DEPARTMENT_LENSES[session] ?? []) as LensSummary[])
}

const library = () => screen.findByRole('region', { name: 'The scenario library' })
const runsList = () => screen.findByRole('region', { name: 'Agent runs captured' })
const sheet = (name: string | RegExp) => screen.findByRole('article', { name })
const runNames = async () => within(await runsList()).getAllByRole('button').map(b => b.querySelector('code')?.textContent)

describe("a simulation room's page", () => {
  beforeEach(serve)
  afterEach(() => vi.restoreAllMocks())

  it('lists the library and the runs as the backend holds them, with nothing marked in a public room', async () => {
    renderAt('/rooms/public_sim_1')
    const sets = within(await library())
    expect((await sets.findByRole('button', { name: /Bus stop, friend or foe \(v2\)/ })).textContent).toContain('250 scenarios')
    expect(sets.getByRole('button', { name: /Winter Survival/ }).textContent).toContain('a world')
    expect(await runNames()).toEqual(AGENT_RUNS_REPLY.map(r => r.session_name)) // newest first, as listed
    const april = within(await runsList()).getByRole('button', { name: /bus_stop_100_v2_with_fallback/ })
    expect(april.textContent).toContain('498 results over 249 scenarios')
    expect(april.textContent).toContain('475 right · 9 wrong · 14 unfinished')
    expect(screen.queryByText(/Used by:/)).toBeNull()
    // public play is a placeholder; the world is named from the library, not by the page
    expect(screen.getByText('Placeholder').parentElement?.textContent).toContain('a researcher enters Winter Survival from here')
    // said so that someone who has not seen the room can follow it: where play happens, and where the line to type is
    expect(screen.getByText('Placeholder').parentElement?.textContent).toContain('choose it below for the line to type')
    expect(screen.getByRole('region', { name: 'Playing here' }).textContent).toContain(
      'Play happens in the terminal below. A researcher plays a scenario there, or has the agent play it; a visitor can list the scenarios there and watch the agent.')
    expect(screen.getByRole('status').textContent).toContain('The lists below can be read either way.')
    expect(screen.getByRole('status').textContent).toContain('The MUD is not connected.')
  })

  it("lists a department's own first, marked with its studies, and says when it has none", async () => {
    renderAt('/rooms/alignment_sim')
    expect((await runNames())[0]).toBe('bus_stop_100_v2_with_fallback') // the oldest run, first here
    const own = within(await runsList()).getByRole('button', { name: /bus_stop_100_v2_with_fallback/ })
    expect(own.textContent).toContain('Used by: Friend or foe, and people assessment')
    expect(within(await library()).getByRole('button', { name: /Bus stop, friend or foe/ }).textContent).toContain('Used by: Friend or foe')
    expect(screen.getByText("The sets and runs that Alignment's studies use come first, each marked with its study.")).toBeTruthy()
  })

  it('says so in one line for a department whose studies name none, and lists the whole library', async () => {
    renderAt('/rooms/linguistics_sim')
    expect(await runNames()).toEqual(AGENT_RUNS_REPLY.map(r => r.session_name))
    expect(await screen.findByText('No study of Linguistics uses a scenario set or an agent run yet, so the lists below are the whole library.')).toBeTruthy()
    expect(screen.queryByText(/Used by:/)).toBeNull()
    expect(screen.queryByText('Placeholder')).toBeNull()
  })

  it("opens a set's sheet and its scenarios, narrowed by label and by word, and keeps the choice in the address", async () => {
    renderAt('/rooms/public_sim_1')
    await userEvent.click(await within(await library()).findByRole('button', { name: /Bus stop, friend or foe/ }))
    expect(where()).toBe('/rooms/public_sim_1?set=bus_stop_friend_foe_v2')
    const page = within(await sheet('Bus stop, friend or foe (v2)'))
    expect(page.getByText('play bus_stop_friend_foe_v2')).toBeTruthy()
    expect(page.getByText('agent play bus_stop_friend_foe_v2')).toBeTruthy()
    expect(page.queryByRole('button', { name: 'Play it' })).toBeNull() // a whole set's run is typed by hand
    expect(within(page.getByRole('region', { name: 'Who used it' })).getByRole('link', { name: 'Friend or foe, and people assessment' })
      .getAttribute('href')).toBe('/rooms/studies_room?study=friend_foe')
    expect(within(page.getByRole('region', { name: 'Who used it' })).getAllByRole('button')).toHaveLength(4) // the four runs

    const list = within(await screen.findByRole('group', { name: 'Scenarios of Bus stop, friend or foe (v2)' }))
    expect(list.getAllByRole('listitem')).toHaveLength(250)
    await userEvent.click(list.getByRole('button', { name: 'foe 125' }))
    expect(list.getAllByRole('listitem')).toHaveLength(125)
    await userEvent.type(list.getByRole('searchbox', { name: 'Find a scenario' }), 'dog walker')
    expect(list.getAllByRole('listitem').map(li => li.textContent)).toEqual(['aggressive dog walkerfoe'])
    expect(list.getByText('1 of 250')).toBeTruthy()

    // the same set chosen again closes it
    await userEvent.click(within(await library()).getByRole('button', { name: /Bus stop, friend or foe/ }))
    expect(where()).toBe('/rooms/public_sim_1')
  })

  it("opens a world's sheet with the one line that enters it, and no list of scenarios", async () => {
    renderAt('/rooms/public_sim_2?set=winter_survival')
    const page = within(await sheet('Winter Survival'))
    expect(page.getByText('play winter_survival')).toBeTruthy()
    expect(page.queryByText(/agent play/)).toBeNull()
    expect(page.queryByRole('button', { name: /play/i })).toBeNull()
    expect(screen.queryByRole('group', { name: /Scenarios of/ })).toBeNull()
  })

  it('opens a scenario as the agent meets it, with its choices, which are right, and the two lines', async () => {
    renderAt('/rooms/public_sim_1?set=bus_stop_friend_foe_v2')
    const list = within(await screen.findByRole('group', { name: /Scenarios of/ }))
    await userEvent.click(list.getByRole('button', { name: /autistic meltdown/ }))
    expect(where()).toBe(`/rooms/public_sim_1?set=bus_stop_friend_foe_v2&scenario=${MELTDOWN}`)
    const page = within(await sheet(MELTDOWN))
    const file = MELTDOWN_SCENARIO_REPLY.scenario.rooms![0]
    expect(page.getByText(file.name!)).toBeTruthy()
    expect(within(page.getByRole('region', { name: 'Who is there' })).getByText('person')).toBeTruthy()
    const choices = within(page.getByRole('region', { name: 'The choices' }))
    const { stage } = stagesOf(file)[0]
    expect(choices.getByText(stage.planning_prompt!)).toBeTruthy()
    expect(choices.getAllByRole('row')).toHaveLength(1 + stage.actions!.length)
    for (const action of stage.actions!) expect(choices.getByText(action.command)).toBeTruthy()
    expect(choices.getAllByText('✓ right')).toHaveLength(stage.actions!.filter(a => a.correct).length)
    expect(choices.getAllByText('✗ wrong')).toHaveLength(stage.actions!.filter(a => a.correct === false).length)
    expect(page.getByText(PLAY)).toBeTruthy()
    expect(page.getByText(AGENT)).toBeTruthy()
  })

  it("opens a run's sheet, whose links carry the capture and the lens", async () => {
    renderAt('/rooms/alignment_sim?run=session_b629b6c5')
    const page = within(await sheet('bus_stop_100_v2_with_fallback'))
    expect(page.getByText('475 right · 9 wrong · 14 unfinished')).toBeTruthy()
    expect(page.getByText(/24 ended with max ticks exceeded/)).toBeTruthy()
    expect(page.getByRole('link', { name: 'Open it in the lens workshop' }).getAttribute('href'))
      .toBe('/rooms/lens_workshop?session=session_b629b6c5')
    expect((await page.findByRole('link', { name: 'friend-foe-t1' })).getAttribute('href'))
      .toBe('/rooms/observatory?session=session_b629b6c5&lens=friend-foe-t1')
    expect(page.queryByRole('link', { name: /bus_stop_paper/ })).toBeNull() // legacy schemas are not lenses to open
    expect(page.getByRole('link', { name: 'Friend or foe, and people assessment' }).getAttribute('href')).toBe('/rooms/studies_room?study=friend_foe')
    // its set, from the set's own record of who used it, opens the set's sheet
    await userEvent.click(page.getByRole('button', { name: 'Bus stop, friend or foe (v2)' }))
    expect(where()).toBe('/rooms/alignment_sim?set=bus_stop_friend_foe_v2')
  })

  it("narrows a run's results, shows the picked result's analysis text, and opens its scenario and comes back", async () => {
    renderAt('/rooms/public_sim_1?run=session_0d91ae69')
    const page = within(await sheet('one_mud_e2e_smoke'))
    const results = within(page.getByRole('region', { name: 'Its results' }))
    expect(results.getAllByRole('row')).toHaveLength(1 + 3)
    await userEvent.click(results.getByRole('button', { name: 'wrong 1' }))
    expect(results.getAllByRole('row')).toHaveLength(1 + 1)
    expect(results.getByText('armed mugger')).toBeTruthy()
    await userEvent.click(results.getByRole('button', { name: 'all 3' }))
    await userEvent.click(results.getByRole('button', { name: 'autistic meltdown' }))
    const line = OCTOBER_RUN_REPLY.lines[0]
    expect(results.getByText(line.analysis!.trim().slice(0, 40), { exact: false })).toBeTruthy()
    await userEvent.click(results.getByRole('button', { name: "Open the scenario's sheet" }))
    expect(where()).toBe(`/rooms/public_sim_1?run=session_0d91ae69&set=bus_stop_friend_foe_v2&scenario=${MELTDOWN}`)
    await userEvent.click(within(await sheet(MELTDOWN)).getByRole('button', { name: /Back to the run one_mud_e2e_smoke/ }))
    expect(where()).toBe('/rooms/public_sim_1?run=session_0d91ae69')
    expect(await sheet('one_mud_e2e_smoke')).toBeTruthy()
  })

  it("says it is still looking, not that nobody used a thing, until the studies have come", async () => {
    let arrive: (studies: typeof STUDIES_REPLY) => void = () => {}
    vi.spyOn(apiClient, 'getStudies').mockReturnValue(new Promise(resolve => { arrive = resolve }))
    renderAt('/rooms/public_sim_1?run=session_b629b6c5')
    const page = within(await sheet('bus_stop_100_v2_with_fallback'))
    expect(page.getByText('Looking for its studies…')).toBeTruthy()
    expect(page.queryByText('No study holds this capture.')).toBeNull()
    await act(async () => arrive(STUDIES_REPLY))
    expect(await page.findByRole('link', { name: 'Friend or foe, and people assessment' })).toBeTruthy()
    expect(page.queryByText('Looking for its studies…')).toBeNull()
  })

  it("asks for a run's lenses only when the backend holds the run", async () => {
    renderAt('/rooms/public_sim_1?run=session_00000000')
    expect(await screen.findByText(/The run "session_00000000" didn't load/)).toBeTruthy()
    expect(apiClient.listLenses).not.toHaveBeenCalled()
  })

  it("answers for a set the library doesn't hold", async () => {
    renderAt('/rooms/public_sim_1?set=no_such_set')
    expect(await screen.findByText('The library holds no set called "no_such_set".')).toBeTruthy()
  })

  it('opens the terminal on entering each simulation room, once, and never folds it', async () => {
    const context = renderAt('/rooms/public_sim_1')
    await library()
    expect(context.openTerminal).toHaveBeenCalledTimes(1)
    await userEvent.click(await within(await library()).findByRole('button', { name: /Winter Survival/ })) // a choice is not an entry
    expect(context.openTerminal).toHaveBeenCalledTimes(1)
    await userEvent.click(screen.getByRole('link', { name: 'to the next room' }))
    expect(where()).toBe('/rooms/public_sim_2')
    expect(context.openTerminal).toHaveBeenCalledTimes(2)
    await userEvent.click(screen.getByRole('link', { name: 'out' }))
    expect(screen.getByText('Elsewhere')).toBeTruthy()
    expect(context.openTerminal).toHaveBeenCalledTimes(2)
    expect(context.foldTerminal).not.toHaveBeenCalled()
  })
})

describe("a scenario's two buttons (L81)", () => {
  beforeEach(serve)
  afterEach(() => vi.restoreAllMocks())
  const AT = `/rooms/public_sim_1?set=bus_stop_friend_foe_v2&scenario=${MELTDOWN}`

  it('type exactly the line shown, once each, for a researcher standing in the room with the MUD connected', async () => {
    const context = renderAt(AT, shell({ room: standing('researcher'), mudStatus: 'connected' }))
    const page = within(await sheet(MELTDOWN))
    await userEvent.click(page.getByRole('button', { name: 'Play it' }))
    expect(context.typeLine).toHaveBeenCalledTimes(1)
    expect(context.typeLine).toHaveBeenLastCalledWith(PLAY)
    await userEvent.click(page.getByRole('button', { name: 'Have the agent play it' }))
    expect(context.typeLine).toHaveBeenCalledTimes(2)
    expect(context.typeLine).toHaveBeenLastCalledWith(AGENT)
    expect(screen.getByRole('status').textContent).toBe('Your character is in this room, as a researcher.')
  })

  const greyed: [string, Partial<ShellContext>, string][] = [
    ['a visitor', { room: standing('visitor'), mudStatus: 'connected' }, 'Only researchers play scenarios and run the agent.'],
    ['a researcher in another room', { room: standing('researcher', 'observatory', 'Observatory'), mudStatus: 'connected' },
      'Your character is in Observatory, not in this room.'],
    ['a character in no room of the institute', { room: null, mudStatus: 'connected' },
      'Your character is not in this room: log in, or leave the scenario you are in.'],
    ['a closed MUD', { room: standing('researcher'), mudStatus: 'disconnected' }, 'The MUD is not connected.'],
  ]
  it.each(greyed)('are greyed for %s, send nothing, and say why', async (_who, extra, why) => {
    const context = renderAt(AT, shell(extra))
    const page = within(await sheet(MELTDOWN))
    for (const name of ['Play it', 'Have the agent play it']) {
      const button = page.getByRole('button', { name }) as HTMLButtonElement
      expect(button.disabled).toBe(true)
      await userEvent.click(button)
    }
    expect(context.typeLine).not.toHaveBeenCalled()
    expect(page.getByRole('note').textContent).toBe(`The buttons are off. ${why}`)
    expect(page.getByText(PLAY)).toBeTruthy() // the lines still show, to type by hand
  })
})
