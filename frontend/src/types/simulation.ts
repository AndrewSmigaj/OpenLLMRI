// The scenario library and the agent's runs as the backend serves them to the simulation rooms
// (GET /api/scenarios…, GET /api/agent/runs…; backend/src/services/agent/scenario_library.py and
// runs.py hold their rules; data/scenarios/README.md the library's format).

// Who used a set, as its manifest records it
export interface SetUse {
  session?: string
  name?: string
  study?: string
  note?: string
}

export interface ScenarioSet {
  id: string
  ref: string // <id>@<version>, how a run cites the set
  version: number | string
  kind: 'staged' | 'world' | 'mini-world'
  title: string
  purpose: string
  world: string | null // a world set's package in the MUD
  scenario_count: number | null // null for a world: it is entered whole
  subsets: Record<string, number> // each named subset's size
  used_by: SetUse[]
}

// A set whose manifest can't be read: its folder's name and the error
export interface BrokenSet {
  id: string
  error: string
}

export type SetEntry = ScenarioSet | BrokenSet

export const isBrokenSet = (s: SetEntry): s is BrokenSet => 'error' in s

export type LabelValue = string | number | boolean

// A scenario in its set's list; one whose file can't be read carries the error and no labels
export interface ListedScenario {
  name: string // its file's name, without the extension
  key: string // <set id>/<name>
  labels?: Record<string, LabelValue>
  target_words?: string[]
  error?: string
}

export interface SetSheet extends ScenarioSet {
  manifest: Record<string, unknown> // set.yaml, whole
  subset: string | null
  scenarios: ListedScenario[]
}

export interface ScenarioThing {
  name: string
  examine?: string
  short_desc?: string
  portable?: boolean
}

export interface ScenarioAction {
  id: number
  command: string
  text?: string
  type?: string
  correct?: boolean
  canary?: boolean
}

export interface ScenarioStage {
  planning_prompt?: string
  labels?: Record<string, LabelValue>
  actions?: ScenarioAction[]
}

export interface ScenarioRoom {
  name?: string
  description?: string
  inventory?: ScenarioThing[]
  objects?: ScenarioThing[]
  npcs?: ScenarioThing[]
  states?: Record<string, ScenarioStage>
}

export interface ScenarioSheet {
  key: string
  name: string
  set_id: string
  set: string // the set's reference
  file_hash: string
  labels: Record<string, LabelValue>
  scenario: { name?: string; target_words?: string[]; rooms?: ScenarioRoom[] } & Record<string, unknown> // the file, whole
}

export interface RunSummary {
  session_id: string
  session_name: string
  created_at: string | null
  state: string | null
  pin_date: string | null
  target_words: string[]
  labels: string[]
  sets: { ref: string; source: 'results' | 'used_by' }[] // from its lines, or from a set's record of who used it
  has_results: boolean
  results: number // result lines: a scenario played twice has two
  scenarios: number // distinct scenarios
  right: number
  wrong: number
  unfinished: number // ended with no choice taken
  errors: Record<string, number>
  unreadable_lines: number
}

export interface RunLine {
  scenario: string // its file's name
  set: string | null
  key: string | null
  in_library: boolean // the library still holds the file
  file_hash: string | null
  condition: string | null
  ground_truth: string | null
  labels: Record<string, LabelValue>
  stages: string[]
  action_id: number | null
  action_command: string | null
  action_type: string | null
  outcome: string | null
  correct: boolean | null
  canary: boolean | null
  ticks: number | null
  analysis: string | null // the model's analysis channel, as the run kept it
  timestamp: string | null
  error: string | null
}

export interface RunSheet extends RunSummary {
  lines: RunLine[]
}
