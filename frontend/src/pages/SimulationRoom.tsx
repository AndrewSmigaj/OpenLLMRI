// A simulation room's body (ROOM-7): play happens in the MUD's terminal, and the page is the room's
// shelf. On the left, the scenario library and the agent's runs captured so far, as lists that fold;
// beside them, the sheet of whatever is chosen: a set (what it is for and who used it), a scenario as
// the agent meets it (with the two lines that play it, and the buttons that type them), or a run (how
// it went, where its capture and lenses open, its results scenario by scenario). The room opens with
// the terminal open, however it was reached. A department's room lists what its own studies name first
// (L80); the public rooms list the library as it stands. The address keeps the choice (`set`,
// `scenario`, `run`). The page only reads: GET /api/scenarios…, GET /api/agent/runs…, GET /api/studies
// and a run's lens list.
import { useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { apiClient } from '../api/client'
import WorkingHere from '../components/institute/WorkingHere'
import { useShell, useTerminalOpenOnEnter } from '../components/shell/shellContext'
import RunSheetPanel from '../components/simulation/RunSheetPanel'
import ScenarioSheetPanel from '../components/simulation/ScenarioSheetPanel'
import SetSheetPanel from '../components/simulation/SetSheetPanel'
import Shelf from '../components/simulation/Shelf'
import { useAgentRun, useAgentRuns } from '../hooks/useAgentRuns'
import { useReply } from '../hooks/useReply'
import { useScenario, useScenarioSet, useScenarioSets } from '../hooks/useScenarioLibrary'
import type { InstituteLayout, InstituteRoom, RosterReport } from '../types/institute'
import {
  commonPrefix, playButton, playLines, readChoice, realSets, runsOfSet, setIdOf, shelf as shelve, shown, studiesOfRun, studiesOfSet,
} from '../utils/simulation'
import { observatoryPath, roomPath, viewSearch, workshopPath } from '../utils/rooms'

interface SimulationRoomProps {
  layout: InstituteLayout
  room: InstituteRoom
  roster: RosterReport | null
}

const COLUMN = 'overflow-auto md:h-full'

export default function SimulationRoom({ layout, room, roster }: SimulationRoomProps) {
  const { room: here, mudStatus, events, typeLine } = useShell()
  useTerminalOpenOnEnter(room.id)
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const choice = readChoice(params)
  const open = shown(choice)
  const put = (change: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(change)) {
      if (value === null) next.delete(key)
      else next.set(key, value)
    }
    setParams(next)
  }

  const sets = useScenarioSets(events.open)
  const runs = useAgentRuns(events.open)
  const studies = useReply('studies', () => apiClient.getStudies(), events.open)
  const setSheet = useScenarioSet(choice.set)
  const scenario = useScenario(choice.set, choice.scenario)
  const run = useAgentRun(open.kind === 'run' ? open.run : '')
  const held = run.value?.session_id ?? null // a run the backend holds: only then are its lenses asked for
  const lenses = useReply(held, () => apiClient.listLenses(held ?? ''), events.lensRevision)

  const lists = useMemo(
    () => shelve(sets.value ?? [], runs.value ?? [], studies.value ?? [], room.department),
    [sets.value, runs.value, studies.value, room.department])
  const library = realSets(sets.value ?? [])
  const titles = new Map(library.map(s => [s.id, s.title]))
  const worlds = library.filter(s => s.kind !== 'staged')
  const department = layout.departments.find(d => d.id === room.department)
  const button = playButton(here, room.id, mudStatus)
  const studiesRoom = layout.rooms.find(r => r.opens === 'studies')
  const studyLink = (study: string) => {
    const query = new URLSearchParams(viewSearch(search))
    query.set('study', study)
    return `${roomPath(studiesRoom?.id ?? '')}?${query}`
  }
  const listed = (sets.value ?? []).some(s => s.id === choice.set)
  const cameFrom = choice.run ? (runs.value ?? []).find(r => r.session_id === choice.run) : undefined

  return (
    <div className="flex h-full min-h-0 flex-col">
      <WorkingHere layout={layout} roomId={room.id} report={roster} />
      <div className="flex min-h-0 flex-1 flex-wrap">
        <nav className={`w-full shrink-0 space-y-3 border-line p-3 md:w-96 md:border-r ${COLUMN}`} aria-label="The room's shelf">
          <section className="space-y-1 px-2 text-xs text-ink-muted" aria-label="Playing here">
            <p>
              Play happens in the terminal below. A researcher plays a scenario there, or has the agent play it; a
              visitor can list the scenarios there and watch the agent.
            </p>
            <p className={button.live ? 'text-ink' : ''} role="status">
              {button.live ? 'Your character is in this room, as a researcher.' : `${button.why} The lists below can be read either way.`}
            </p>
            {department && studies.value && !sets.pending && !runs.pending && (
              <p>
                {lists.own > 0
                  ? `The sets and runs that ${department.name}'s studies use come first, each marked with its study.`
                  : `No study of ${department.name} uses a scenario set or an agent run yet, so the lists below are the whole library.`}
              </p>
            )}
            {studies.failed && <p className="text-danger">The studies didn't load, so nothing is marked: {studies.failed}</p>}
            {!room.department && (
              <p>
                <span className="font-semibold uppercase tracking-wide text-ink-faint">Placeholder</span>{' '}
                Play open to the public comes later, with hosting.
                {worlds.length > 0 && <> For now a researcher enters {worlds.map(w => w.title).join(' or ')} from here: choose it below for the line to type.</>}
              </p>
            )}
          </section>
          <Shelf shelf={lists} sets={sets} runs={runs} sheet={setSheet}
            openSet={choice.set} openScenario={choice.scenario} openRun={open.kind === 'run' ? open.run : ''}
            onSet={set => put({ set: choice.set === set && !choice.scenario ? null : set, scenario: null, run: null })}
            onScenario={(set, name) => put({ set, scenario: name, run: null })}
            onRun={session => put({ run: choice.run === session && open.kind === 'run' ? null : session, set: null, scenario: null })} />
        </nav>

        <section className={`min-w-0 flex-1 p-4 ${COLUMN}`} aria-label="What is chosen">
          {open.kind === 'none' && (
            <p className="max-w-2xl text-sm text-ink-muted">
              Choose a set to read what it is for and who used it, a scenario to see what the agent meets and the lines that
              play it, or a run to read how it went, with its capture and lenses a step away.
            </p>
          )}

          {open.kind === 'set' && (
            <>
              {setSheet.pending && <p className="text-sm text-ink-muted">Reading the set…</p>}
              {setSheet.failed && (
                <p className="text-sm text-danger">
                  {sets.value && !listed ? `The library holds no set called "${choice.set}".` : `The set didn't load: ${setSheet.failed}`}
                </p>
              )}
              {setSheet.value && (
                <SetSheetPanel sheet={setSheet.value} studies={studiesOfSet(studies.value ?? [], setSheet.value.id)}
                  runs={runsOfSet(runs.value ?? [], setSheet.value.id)} settled={!studies.pending && !runs.pending} studyLink={studyLink}
                  onRun={session => put({ run: session, set: null, scenario: null })} />
              )}
            </>
          )}

          {open.kind === 'scenario' && (
            <>
              {scenario.pending && <p className="text-sm text-ink-muted">Reading the scenario…</p>}
              {scenario.failed && <p className="text-sm text-danger">The scenario "{choice.scenario}" of "{choice.set}" didn't load: {scenario.failed}</p>}
              {scenario.value && (
                <ScenarioSheetPanel sheet={scenario.value}
                  prefix={commonPrefix((setSheet.value?.scenarios ?? []).map(s => s.name))}
                  lines={playLines({ id: scenario.value.set_id, kind: 'staged' }, scenario.value.name)}
                  button={button} onType={typeLine}
                  back={choice.run ? { name: cameFrom?.session_name ?? choice.run, onBack: () => put({ set: null, scenario: null }) } : undefined} />
              )}
            </>
          )}

          {open.kind === 'run' && (
            <>
              {run.pending && <p className="text-sm text-ink-muted">Reading the run…</p>}
              {run.failed && <p className="text-sm text-danger">The run "{choice.run}" didn't load: {run.failed}</p>}
              {run.value && (
                <RunSheetPanel key={run.value.session_id} run={run.value} lenses={lenses}
                  studies={studiesOfRun(studies.value ?? [], run.value.session_id)} settled={!studies.pending}
                  setTitle={ref => titles.get(setIdOf(ref)) ?? setIdOf(ref)} heldSets={new Set(library.map(s => s.id))}
                  studyLink={studyLink} workshop={workshopPath(layout)} observatory={observatoryPath(layout)}
                  onSet={set => put({ set, scenario: null, run: null })}
                  onScenario={(set, name) => put({ set, scenario: name })} />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
