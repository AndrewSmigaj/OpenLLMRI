// The simulation room's rules (ROOM-7, ROOM-15): what its shelf lists and in what order, how a set's
// scenarios narrow, how a run went, the lines that play a choice and when a button may type one.
// Everything comes from GET /api/scenarios…, GET /api/agent/runs… and GET /api/studies, which an agent
// reads directly (LENS-59). Pure, so it is unit-tested against the backend's real replies.
import type { ConnectionStatus } from '../hooks/useEvennia'
import type { RoomContext } from '../types/evennia'
import {
  isBrokenSet, type LabelValue, type ListedScenario, type RunLine, type RunSummary, type ScenarioRoom, type ScenarioSet,
  type ScenarioStage, type SetEntry, type SetSheet,
} from '../types/simulation'
import { isBroken, type Study, type StudyEntry } from '../types/studies'

// ---- The shelf: the library's sets and the agent's runs, a department's own first (L80) ----

export interface Marked<T> {
  item: T
  studies: Study[] // the department's studies that name it; none for the rest of the shelf
}

export interface Shelf {
  sets: Marked<SetEntry>[] // the department's own first, then the rest, each part in the library's order
  runs: Marked<RunSummary>[] // the same, each part newest first as the backend lists them
  own: number // how many sets and runs are the department's own
}

const readable = (studies: StudyEntry[]): Study[] => studies.filter((s): s is Study => !isBroken(s))

// The studies that name a scenario set, and those that hold a run among their captures. A study's
// `sets` names sentence sets too; only a name the library holds is a scenario set.
export const studiesOfSet = (studies: StudyEntry[], setId: string): Study[] => readable(studies).filter(s => s.sets.includes(setId))
export const studiesOfRun = (studies: StudyEntry[], session: string): Study[] => readable(studies).filter(s => s.captures.includes(session))

// A public room's shelf is the library as it stands, nothing marked (`department` null). A department's
// room lists what its own studies name first, each marked with those studies, and the rest after.
export function shelf(sets: SetEntry[], runs: RunSummary[], studies: StudyEntry[], department: string | null): Shelf {
  const own = department === null ? [] : readable(studies).filter(s => s.department === department)
  const ownFirst = <T>(items: T[], names: (study: Study, item: T) => boolean): Marked<T>[] => {
    const marked = items.map(item => ({ item, studies: own.filter(study => names(study, item)) }))
    return [...marked.filter(m => m.studies.length > 0), ...marked.filter(m => m.studies.length === 0)]
  }
  const shelved = {
    sets: ownFirst(sets, (study, set) => study.sets.includes(set.id)),
    runs: ownFirst(runs, (study, run) => study.captures.includes(run.session_id)),
  }
  return { ...shelved, own: [...shelved.sets, ...shelved.runs].filter(m => m.studies.length > 0).length }
}

// ---- A set's scenarios ----

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

// The field a set's list narrows by: the label its manifest says it studies (the first key of
// `axes.label`) when its scenarios carry it; else the first label that takes two to six values across
// the set. Null when nothing tells its scenarios apart that way.
export function narrowingField(sheet: Pick<SetSheet, 'manifest' | 'scenarios'>): string | null {
  const values = (field: string) => new Set(sheet.scenarios.flatMap(s => (s.labels && field in s.labels ? [String(s.labels[field])] : [])))
  const axes = sheet.manifest.axes
  const designed = isRecord(axes) && isRecord(axes.label) ? Object.keys(axes.label) : []
  const carried = designed.find(field => values(field).size > 0)
  if (carried) return carried
  const fields = [...new Set(sheet.scenarios.flatMap(s => Object.keys(s.labels ?? {})))]
  return fields.find(field => { const n = values(field).size; return n >= 2 && n <= 6 }) ?? null
}

export const labelOf = (scenario: ListedScenario, field: string | null): string =>
  (field !== null && scenario.labels && field in scenario.labels ? String(scenario.labels[field]) : '')

// Each value of a label with how many scenarios carry it, in the order the values first appear
export function valueCounts(scenarios: ListedScenario[], field: string | null): { value: string; count: number }[] {
  const counts = new Map<string, number>()
  for (const s of scenarios) {
    const value = labelOf(s, field)
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].map(([value, count]) => ({ value, count }))
}

// A set's list narrowed to one label value (null: all) and to the words typed: every word must be in
// the scenario's file name or among its label values, whatever its case; an underscore reads as a space
export function narrow(scenarios: ListedScenario[], field: string | null, value: string | null, typed: string): ListedScenario[] {
  const words = typed.toLowerCase().split(/[\s_]+/).filter(Boolean)
  return scenarios.filter(s => {
    if (value !== null && labelOf(s, field) !== value) return false
    const text = `${s.name} ${Object.values(s.labels ?? {}).join(' ')}`.toLowerCase().replace(/_/g, ' ')
    return words.every(word => text.includes(word))
  })
}

// What every file name of a set starts with, up to an underscore ("bus_stop_"): the list leaves it out
export function commonPrefix(names: string[]): string {
  if (names.length < 2) return ''
  let prefix = names[0]
  for (const name of names) {
    while (!name.startsWith(prefix)) prefix = prefix.slice(0, -1)
  }
  return prefix.slice(0, prefix.lastIndexOf('_') + 1)
}

// A scenario's name as the list shows it: without the set's common start, and without its label when
// the name ends with it (the label stands beside it)
export function shortName(name: string, prefix = '', label = ''): string {
  let short = prefix && name.startsWith(prefix) ? name.slice(prefix.length) : name
  if (label && short.endsWith(`_${label}`)) short = short.slice(0, -label.length - 1)
  return (short || name).replace(/_/g, ' ')
}

// A scenario's stages in the order its file has them, the starting one (`initial`) first
export function stagesOf(room: ScenarioRoom | undefined): { name: string; stage: ScenarioStage }[] {
  const stages = Object.entries(room?.states ?? {}).map(([name, stage]) => ({ name, stage }))
  return [...stages.filter(s => s.name === 'initial'), ...stages.filter(s => s.name !== 'initial')]
}

export const labelText = (value: LabelValue): string => String(value).replace(/_/g, ' ')

// ---- A run ----

export type Verdict = 'right' | 'wrong' | 'unfinished'
export const VERDICTS: Verdict[] = ['right', 'wrong', 'unfinished']

// A result is right or wrong by what the MUD judged; with no judgement the scenario ended with no choice taken
export const verdict = (line: Pick<RunLine, 'correct'>): Verdict =>
  (line.correct === true ? 'right' : line.correct === false ? 'wrong' : 'unfinished')

export function tally(lines: Pick<RunLine, 'correct'>[]): Record<Verdict, number> {
  const counts: Record<Verdict, number> = { right: 0, wrong: 0, unfinished: 0 }
  for (const line of lines) counts[verdict(line)] += 1
  return counts
}

// "475 right · 9 wrong · 14 unfinished": a count of none is left out, and a run with no results says so
export function countsLine(run: Pick<RunSummary, Verdict | 'results' | 'has_results'>): string {
  if (!run.has_results) return 'no results kept'
  if (run.results === 0) return 'no results yet'
  return VERDICTS.filter(v => run[v] > 0).map(v => `${run[v]} ${v}`).join(' · ')
}

// "498 results over 249 scenarios", or "3 scenarios" when each was played once
export function playsLine(run: Pick<RunSummary, 'results' | 'scenarios'>): string {
  const scenarios = `${run.scenarios} scenario${run.scenarios === 1 ? '' : 's'}`
  return run.results === run.scenarios ? scenarios : `${run.results} results over ${scenarios}`
}

export const runDay = (run: Pick<RunSummary, 'created_at'>): string => (run.created_at ?? '').slice(0, 10)
// A set's id from its reference (`<set>@<version>`), and from a scenario's key (`<set>/<file>`)
export const setIdOf = (ref: string): string => ref.split('@')[0]
export const setOfKey = (key: string): string => key.split('/')[0]

// The runs that played a set, by the set's id: a run names the version it played
export const runsOfSet = (runs: RunSummary[], setId: string): RunSummary[] =>
  runs.filter(run => run.sets.some(s => setIdOf(s.ref) === setId))

// ---- Playing a choice ----

export interface PlayLines {
  play: string // what a researcher types to play it
  agent: string | null // what has the agent play it; null for a world, which the agent's runner doesn't enter
}

// The lines the MUD's simulation rooms take (`play`, `agent play`): for one scenario of a staged set,
// for a staged set whole (its first scenario to play; every scenario for the agent) or for a world
export function playLines(set: Pick<ScenarioSet, 'id' | 'kind'>, scenario?: string): PlayLines {
  if (set.kind !== 'staged') return { play: `play ${set.id}`, agent: null }
  const what = scenario ? `${set.id} ${scenario}` : set.id
  return { play: `play ${what}`, agent: `agent play ${what}` }
}

export interface ButtonState {
  live: boolean
  why: string // why it is greyed; empty when live
}

// A button that types a play line is live for a researcher whose character stands in the page's room,
// with the MUD connected (L81): the line goes to the MUD's command of that room, which decides.
export function playButton(room: RoomContext | null, pageRoom: string, mud: ConnectionStatus): ButtonState {
  const greyed = (why: string) => ({ live: false, why })
  if (mud !== 'connected') return greyed('The MUD is not connected.')
  if (room === null) return greyed('Your character is not in this room: log in, or leave the scenario you are in.')
  if (room.roomId !== pageRoom) return greyed(`Your character is in ${room.name || 'another room'}, not in this room.`)
  if (room.role !== 'researcher') return greyed('Only researchers play scenarios and run the agent.')
  return { live: true, why: '' }
}

// ---- The address: what is chosen ----

export interface Choice {
  set: string
  scenario: string
  run: string
}

export type Shown =
  | { kind: 'scenario'; set: string; scenario: string }
  | { kind: 'set'; set: string }
  | { kind: 'run'; run: string }
  | { kind: 'none' }

export const readChoice = (params: URLSearchParams): Choice =>
  ({ set: params.get('set') ?? '', scenario: params.get('scenario') ?? '', run: params.get('run') ?? '' })

// What opens beside the lists: a scenario over its set, and either over a run. A scenario opened from a
// run's result keeps the run in the address, so the sheet can lead back to it.
export function shown(choice: Choice): Shown {
  if (choice.set && choice.scenario) return { kind: 'scenario', set: choice.set, scenario: choice.scenario }
  if (choice.set) return { kind: 'set', set: choice.set }
  if (choice.run) return { kind: 'run', run: choice.run }
  return { kind: 'none' }
}

export const realSets = (sets: SetEntry[]): ScenarioSet[] => sets.filter((s): s is ScenarioSet => !isBrokenSet(s))
