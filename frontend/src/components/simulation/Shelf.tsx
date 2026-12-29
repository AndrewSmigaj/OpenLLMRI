// A simulation room's shelf (ROOM-7), as lists that fold (ROOM-12): the scenario library's sets, the
// chosen staged set opening to its scenarios, and the agent's runs captured so far. In a department's
// room what its own studies name comes first, marked with the study (L80). What each lists, and how a
// set's scenarios narrow, is utils/simulation.ts.
import { useState } from 'react'
import type { Reply } from '../../hooks/useReply'
import { isBrokenSet, type RunSummary, type SetEntry, type SetSheet } from '../../types/simulation'
import type { Study } from '../../types/studies'
import {
  commonPrefix, countsLine, labelOf, labelText, narrow, narrowingField, playsLine, runDay, setIdOf, shortName, valueCounts,
  type Marked, type Shelf as ShelfLists,
} from '../../utils/simulation'
import { FoldingPanel } from '../controls'

const ROW = 'block w-full rounded-control px-2 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-focus'
const here = (on: boolean) => (on ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-surface')
const CHIP = 'rounded-full border px-2 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-focus'
const chip = (on: boolean) => `${CHIP} ${on ? 'border-accent bg-accent-soft text-ink' : 'border-line text-ink-muted hover:bg-surface'}`

// The department's studies that name a set or a run
function Marks({ studies }: { studies: Study[] }) {
  if (studies.length === 0) return null
  return <span className="mt-0.5 block text-xs font-medium text-accent">Used by: {studies.map(s => s.title).join(' · ')}</span>
}

function SetLine({ set }: { set: SetEntry }) {
  if (isBrokenSet(set)) return <><span className="font-medium">{set.id}</span><span className="block text-xs text-danger">Its file can't be read: {set.error}</span></>
  return (
    <span className="flex items-baseline justify-between gap-2">
      <span className="font-medium">{set.title}</span>
      <span className="shrink-0 text-xs tabular-nums text-ink-muted">
        {set.kind === 'staged' ? `${set.scenario_count} scenarios` : `a ${set.kind}`}
      </span>
    </span>
  )
}

interface ScenarioListProps {
  sheet: Reply<SetSheet>
  chosen: string // the scenario open beside the shelf; '' for none
  onScenario: (name: string) => void
}

// A staged set's scenarios, narrowed by one label's value and by the words typed
function ScenarioList({ sheet, chosen, onScenario }: ScenarioListProps) {
  const [value, setValue] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  if (sheet.failed) return <p className="px-2 py-1 text-xs text-danger">Its scenarios didn't load: {sheet.failed}</p>
  if (!sheet.value) return <p className="px-2 py-1 text-xs text-ink-muted">Listing its scenarios…</p>
  const all = sheet.value.scenarios
  const field = narrowingField(sheet.value)
  const counts = valueCounts(all, field)
  const found = narrow(all, field, value, typed)
  const prefix = commonPrefix(all.map(s => s.name))
  return (
    <div className="ml-2 space-y-1 border-l border-line-soft py-1 pl-2" role="group" aria-label={`Scenarios of ${sheet.value.title}`}>
      <div className="flex flex-wrap items-center gap-1">
        {counts.length > 1 && (
          <>
            <button type="button" className={chip(value === null)} aria-pressed={value === null} onClick={() => setValue(null)}>all {all.length}</button>
            {counts.map(c => (
              <button key={c.value} type="button" className={chip(value === c.value)} aria-pressed={value === c.value}
                onClick={() => setValue(value === c.value ? null : c.value)}>{labelText(c.value)} {c.count}</button>
            ))}
          </>
        )}
        <input type="search" value={typed} onChange={event => setTyped(event.target.value)} placeholder="Find a scenario…"
          aria-label="Find a scenario" className="min-w-0 flex-1 rounded-control border border-line bg-panel px-2 py-0.5 text-xs text-ink
            placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-focus" />
      </div>
      {(value !== null || typed.trim()) && <p className="px-2 text-xs text-ink-faint">{found.length} of {all.length}</p>}
      <ul className="space-y-0.5">
        {found.map(s => {
          const label = labelOf(s, field)
          return (
            <li key={s.name}>
              <button type="button" onClick={() => onScenario(s.name)} aria-current={chosen === s.name ? 'true' : undefined}
                title={s.name} className={`${ROW} flex items-baseline justify-between gap-2 py-0.5 ${here(chosen === s.name)}`}>
                <span className="min-w-0 truncate">{shortName(s.name, prefix, label)}</span>
                <span className={`shrink-0 text-xs ${s.error ? 'text-danger' : 'text-ink-muted'}`}>{s.error ? "can't be read" : labelText(label)}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function RunLine({ run, title }: { run: RunSummary; title: (ref: string) => string }) {
  return (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <code className="min-w-0 break-all text-xs font-medium">{run.session_name}</code>
        <span className="shrink-0 text-xs tabular-nums text-ink-muted">{runDay(run) || 'no date'}</span>
      </span>
      <span className="block text-xs text-ink-muted">
        {run.sets.length > 0 ? `${run.sets.map(s => title(s.ref)).join(', ')} · ` : ''}{playsLine(run)}
      </span>
      <span className="block text-xs text-ink-muted">{countsLine(run)}</span>
    </>
  )
}

interface ShelfProps {
  shelf: ShelfLists
  sets: { pending: boolean; failed: string }
  runs: { pending: boolean; failed: string }
  openSet: string // the set chosen, whose scenarios the library lists; '' for none
  openScenario: string
  openRun: string
  sheet: Reply<SetSheet> // the chosen set, with its scenarios
  onSet: (set: string) => void
  onScenario: (set: string, name: string) => void
  onRun: (run: string) => void
}

export default function Shelf({ shelf, sets, runs, openSet, openScenario, openRun, sheet, onSet, onScenario, onRun }: ShelfProps) {
  const titles = new Map(shelf.sets.flatMap(({ item }) => (isBrokenSet(item) ? [] : [[item.id, item.title] as const])))
  const title = (ref: string) => titles.get(setIdOf(ref)) ?? ref
  const marked = <T,>(list: Marked<T>[]) => list.filter(m => m.studies.length > 0).length
  const rule = (list: Marked<unknown>[], at: number) => at > 0 && at === marked(list) && at < list.length
  return (
    <div className="space-y-2">
      <FoldingPanel title={`The scenario library (${shelf.sets.length})`}>
        <section aria-label="The scenario library">
          {sets.failed && <p className="px-2 py-1 text-sm text-danger">The library didn't load: {sets.failed}</p>}
          {sets.pending && <p className="px-2 py-1 text-sm text-ink-muted">Listing the library…</p>}
          {!sets.pending && !sets.failed && shelf.sets.length === 0 && <p className="px-2 py-1 text-sm text-ink-muted">The library holds no set.</p>}
          <ul className="space-y-0.5">
            {shelf.sets.map(({ item, studies }, at) => (
              <li key={item.id} className={rule(shelf.sets, at) ? 'mt-1 border-t border-line-soft pt-1' : ''}>
                <button type="button" onClick={() => onSet(item.id)} aria-current={openSet === item.id && !openScenario ? 'true' : undefined}
                  aria-expanded={!isBrokenSet(item) && item.kind === 'staged' ? openSet === item.id : undefined}
                  className={`${ROW} ${here(openSet === item.id && !openScenario)}`}>
                  <SetLine set={item} />
                  <Marks studies={studies} />
                </button>
                {openSet === item.id && !isBrokenSet(item) && item.kind === 'staged' && (
                  <ScenarioList key={item.id} sheet={sheet} chosen={openScenario} onScenario={name => onScenario(item.id, name)} />
                )}
              </li>
            ))}
          </ul>
        </section>
      </FoldingPanel>

      <FoldingPanel title={`Agent runs captured (${shelf.runs.length})`}>
        <section aria-label="Agent runs captured">
          {runs.failed && <p className="px-2 py-1 text-sm text-danger">The runs didn't load: {runs.failed}</p>}
          {runs.pending && <p className="px-2 py-1 text-sm text-ink-muted">Listing the runs…</p>}
          {!runs.pending && !runs.failed && shelf.runs.length === 0 && <p className="px-2 py-1 text-sm text-ink-muted">No agent run is captured yet.</p>}
          <ul className="space-y-0.5">
            {shelf.runs.map(({ item, studies }, at) => (
              <li key={item.session_id} className={rule(shelf.runs, at) ? 'mt-1 border-t border-line-soft pt-1' : ''}>
                <button type="button" onClick={() => onRun(item.session_id)} aria-current={openRun === item.session_id ? 'true' : undefined}
                  className={`${ROW} ${here(openRun === item.session_id)}`}>
                  <RunLine run={item} title={title} />
                  <Marks studies={studies} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </FoldingPanel>
    </div>
  )
}
