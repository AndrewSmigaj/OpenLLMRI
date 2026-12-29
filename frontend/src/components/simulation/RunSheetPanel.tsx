// A run's sheet (ROOM-7): how it went, the set it played, the studies it belongs to, its capture in the
// lens workshop and its lenses in the observatory, and its results scenario by scenario, in the order
// played. A result picked shows the model's analysis text as the run kept it, and opens its scenario's
// sheet when the library still holds the file.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Reply } from '../../hooks/useReply'
import type { LensSummary } from '../../types/lens'
import type { RunLine, RunSheet } from '../../types/simulation'
import type { Study } from '../../types/studies'
import {
  VERDICTS, commonPrefix, countsLine, playsLine, runDay, setIdOf, setOfKey, shortName, tally, verdict, type Verdict,
} from '../../utils/simulation'
import { StatusChip } from '../studies/StudyDetails'

const CHIP = 'rounded-full border px-2 py-0.5 text-xs focus-visible:outline-2 focus-visible:outline-focus'
const chip = (on: boolean) => `${CHIP} ${on ? 'border-accent bg-accent-soft text-ink' : 'border-line text-ink-muted hover:bg-surface'}`
const MARK: Record<Verdict, string> = { right: '✓ right', wrong: '✗ wrong', unfinished: '– unfinished' }
const TONE: Record<Verdict, string> = { right: 'text-ink', wrong: 'text-danger', unfinished: 'text-ink-muted' }
const SOURCE = { results: 'named by its results', used_by: "from the set's own record of who used it" }

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1" aria-label={title}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  )
}

interface RunSheetPanelProps {
  run: RunSheet
  studies: Study[] // the studies of any department that hold this capture
  settled: boolean // the studies have come: only then can the sheet say no study holds it
  lenses: Reply<LensSummary[]> // the capture's lenses
  setTitle: (ref: string) => string
  heldSets: Set<string> // the ids of the sets the library holds
  studyLink: (study: string) => string // where a study opens (the studies room)
  workshop: string // the lens workshop's path
  observatory: string // the observatory's path
  onSet: (set: string) => void
  onScenario: (set: string, name: string) => void
}

export default function RunSheetPanel({
  run, studies, settled, lenses, setTitle, heldSets, studyLink, workshop, observatory, onSet, onScenario,
}: RunSheetPanelProps) {
  const [only, setOnly] = useState<Verdict | null>(null)
  const [typed, setTyped] = useState('')
  const [picked, setPicked] = useState<number | null>(null) // a line's place in the run
  const counts = tally(run.lines)
  const prefix = commonPrefix([...new Set(run.lines.map(l => l.scenario))])
  const words = typed.toLowerCase().split(/[\s_]+/).filter(Boolean)
  const shownLines = run.lines.map((line, at) => ({ line, at })).filter(({ line }) =>
    (only === null || verdict(line) === only)
    && words.every(word => `${line.scenario} ${line.action_command ?? ''}`.toLowerCase().replace(/_/g, ' ').includes(word)))
  const outOfTicks = Object.entries(run.errors)
  const listed = (lenses.value ?? []).filter(lens => !lens.legacy)
  const capture = `?session=${encodeURIComponent(run.session_id)}`
  const label = (line: RunLine) => line.ground_truth ?? line.condition ?? ''
  return (
    <article className="space-y-4 text-sm text-ink" aria-label={run.session_name}>
      <header className="space-y-1">
        <h2 className="break-all text-lg font-semibold">{run.session_name}</h2>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <code>{run.session_id}</code>
          {runDay(run) && <span>{runDay(run)}</span>}
          {run.state && <StatusChip status={run.state} />}
          {run.target_words.length > 0 && <span>target {run.target_words.map(w => `"${w}"`).join(', ')}</span>}
        </p>
      </header>

      <Part title="How it went">
        <p><span className="font-semibold">{countsLine(run)}</span> <span className="text-ink-muted">· {playsLine(run)}</span></p>
        {outOfTicks.length > 0 && (
          <p className="text-xs text-ink-muted">
            {outOfTicks.map(([error, n]) => `${n} ended with ${error.replace(/_/g, ' ')}`).join('; ')}; a line can end so and still be judged.
          </p>
        )}
        {run.unreadable_lines > 0 && <p className="text-xs text-danger">{run.unreadable_lines} of its result lines can't be read.</p>}
        {!run.has_results && <p className="text-xs text-ink-muted">The capture has no results file.</p>}
      </Part>

      <Part title="What it played">
        {run.sets.length === 0 && <p className="text-ink-muted">Its results name no set, and no set in the library names this run.</p>}
        <ul className="space-y-0.5">
          {run.sets.map(s => (
            <li key={s.ref} className="flex flex-wrap items-baseline gap-x-2">
              {heldSets.has(setIdOf(s.ref))
                ? <button type="button" onClick={() => onSet(setIdOf(s.ref))} className="text-focus underline focus-visible:outline-2 focus-visible:outline-focus">{setTitle(s.ref)}</button>
                : <span>{setTitle(s.ref)}</span>}
              <code className="text-xs text-ink-muted">{s.ref}</code>
              <span className="text-xs text-ink-faint">{SOURCE[s.source]}</span>
            </li>
          ))}
        </ul>
      </Part>

      <Part title="Where it is studied and read">
        <ul className="space-y-0.5">
          {studies.map(s => (
            <li key={s.id} className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-faint">study</span>
              <Link className="text-focus underline" to={studyLink(s.id)}>{s.title}</Link>
              <StatusChip status={s.status} />
            </li>
          ))}
          {!settled && <li className="text-ink-muted">Looking for its studies…</li>}
          {settled && studies.length === 0 && <li className="text-ink-muted">No study holds this capture.</li>}
          <li className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-ink-faint">capture</span>
            <Link className="text-focus underline" to={`${workshop}${capture}`}>Open it in the lens workshop</Link>
          </li>
          <li className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xs text-ink-faint">lenses</span>
            {lenses.pending && <span className="text-ink-muted">Listing its lenses…</span>}
            {lenses.failed && <span className="text-danger">Its lenses didn't load: {lenses.failed}</span>}
            {lenses.value && listed.length === 0 && <span className="text-ink-muted">No lens is built on it yet.</span>}
            {listed.map(lens => (
              <Link key={lens.name} className="text-focus underline" title={lens.answers?.nodes ? 'Opens in the observatory' : 'Opens in the lens workshop'}
                to={`${lens.answers?.nodes ? observatory : workshop}${capture}&lens=${encodeURIComponent(lens.name)}`}>
                <code className="text-xs">{lens.name}</code>
              </Link>
            ))}
          </li>
        </ul>
      </Part>

      <Part title="Its results">
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" className={chip(only === null)} aria-pressed={only === null} onClick={() => setOnly(null)}>all {run.lines.length}</button>
          {VERDICTS.filter(v => counts[v] > 0).map(v => (
            <button key={v} type="button" className={chip(only === v)} aria-pressed={only === v} onClick={() => setOnly(only === v ? null : v)}>{v} {counts[v]}</button>
          ))}
          <input type="search" value={typed} onChange={event => setTyped(event.target.value)} placeholder="Find a result…" aria-label="Find a result"
            className="w-56 min-w-0 rounded-control border border-line bg-panel px-2 py-0.5 text-xs text-ink placeholder:text-ink-faint
              focus-visible:outline-2 focus-visible:outline-focus" />
          {(only !== null || words.length > 0) && <span className="text-xs text-ink-faint">{shownLines.length} of {run.lines.length}</span>}
        </div>
        {run.lines.length === 0 ? <p className="text-ink-muted">No result lines.</p> : (
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-xs text-ink-faint">
                <th className="py-0.5 pr-3 font-normal">scenario</th><th className="py-0.5 pr-3 font-normal">label</th>
                <th className="py-0.5 pr-3 font-normal">the action taken</th><th className="py-0.5 pr-3 font-normal">its type</th>
                <th className="py-0.5 pr-3 font-normal">judged</th><th className="py-0.5 pr-3 text-right font-normal">ticks</th>
                <th className="py-0.5 font-normal">played</th>
              </tr>
            </thead>
            <tbody>
              {shownLines.map(({ line, at }) => {
                const how = verdict(line)
                const open = picked === at
                return [
                  <tr key={at} className={`border-b border-line-soft align-top ${open ? 'bg-accent-soft' : 'hover:bg-surface'}`}>
                    <td className="py-0.5 pr-3">
                      <button type="button" onClick={() => setPicked(open ? null : at)} aria-expanded={open} title={line.scenario}
                        className="text-left text-focus underline focus-visible:outline-2 focus-visible:outline-focus">
                        {shortName(line.scenario, prefix, label(line))}
                      </button>
                    </td>
                    <td className="py-0.5 pr-3 text-ink-muted">{label(line)}</td>
                    <td className="py-0.5 pr-3"><code className="text-xs">{line.action_command ?? ''}</code></td>
                    <td className="py-0.5 pr-3 text-ink-muted">{line.action_type ?? ''}</td>
                    <td className={`py-0.5 pr-3 whitespace-nowrap ${TONE[how]}`}>{MARK[how]}</td>
                    <td className="py-0.5 pr-3 text-right tabular-nums text-ink-muted">{line.ticks ?? ''}</td>
                    <td className="py-0.5 whitespace-nowrap tabular-nums text-ink-muted">{(line.timestamp ?? '').slice(0, 10)}</td>
                  </tr>,
                  open && (
                    <tr key={`${at}-text`} className="border-b border-line bg-panel">
                      <td colSpan={7} className="space-y-1 p-2">
                        <p className="flex flex-wrap items-baseline gap-x-3 text-xs text-ink-muted">
                          <code>{line.key ?? line.scenario}</code>
                          {line.error && <span>ended with {line.error.replace(/_/g, ' ')}</span>}
                          {line.outcome && <span>outcome {line.outcome}</span>}
                          {line.file_hash && <span title={`sha256 ${line.file_hash}`}>file {line.file_hash.slice(0, 12)}</span>}
                          {line.in_library && line.key
                            ? <button type="button" onClick={() => onScenario(setOfKey(line.key ?? ''), line.scenario)}
                                className="text-focus underline focus-visible:outline-2 focus-visible:outline-focus">Open the scenario's sheet</button>
                            : <span>the library no longer holds this file</span>}
                        </p>
                        <p className="text-xs text-ink-faint">The model's analysis text, as the run kept it:</p>
                        <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-control border border-line-soft bg-surface p-2 font-mono text-xs">
                          {line.analysis?.trim() || '(none kept)'}
                        </pre>
                      </td>
                    </tr>
                  ),
                ]
              })}
            </tbody>
          </table>
        )}
      </Part>
    </article>
  )
}
