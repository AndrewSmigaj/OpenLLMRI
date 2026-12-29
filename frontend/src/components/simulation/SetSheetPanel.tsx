// A set's sheet (ROOM-7): what it is for, what it varies on purpose and what it holds fixed,
// its named subsets, who used it, and the lines that play it. Everything but the runs and the studies
// is its manifest (data/scenarios/<set>/set.yaml; the format is data/scenarios/README.md), shown as it
// is written: this component knows the manifest's fields, not any one set's words.
import { Link } from 'react-router-dom'
import type { RunSummary, SetSheet } from '../../types/simulation'
import type { Study } from '../../types/studies'
import { countsLine, playLines, playsLine, runDay } from '../../utils/simulation'
import { StatusChip } from '../studies/StudyDetails'

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
const words = (key: string) => key.replace(/_/g, ' ')

// A manifest's value as it is written: a mapping as a list of its fields, a list joined, the rest as text
function Facts({ value }: { value: unknown }) {
  if (isRecord(value)) {
    return (
      <dl className="space-y-0.5">
        {Object.entries(value).map(([key, inner]) => (
          <div key={key} className={isRecord(inner) ? '' : 'flex flex-wrap gap-x-2'}>
            <dt className="font-medium text-ink">{words(key)}{isRecord(inner) ? '' : ':'}</dt>
            <dd className={isRecord(inner) ? 'ml-4' : 'min-w-0 text-ink-muted'}><Facts value={inner} /></dd>
          </div>
        ))}
      </dl>
    )
  }
  if (Array.isArray(value)) return <>{value.map(v => (isRecord(v) ? JSON.stringify(v) : String(v))).join(', ') || 'none'}</>
  return <>{value === null || value === undefined || value === '' ? 'none' : String(value)}</>
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1" aria-label={title}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  )
}

export function PlayLine({ label, line, children }: { label: string; line: string; children?: React.ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-2">
      <span className="w-20 shrink-0 text-xs text-ink-faint">{label}</span>
      <code className="min-w-0 break-all rounded-control bg-panel-quiet px-1.5 py-0.5 text-xs">{line}</code>
      {children}
    </p>
  )
}

interface SetSheetPanelProps {
  sheet: SetSheet
  studies: Study[] // the studies of any department that name the set
  runs: RunSummary[] // the runs that played it
  settled: boolean // the studies and the runs have come: only then can the sheet say nobody used it
  studyLink: (study: string) => string // where a study opens (the studies room)
  onRun: (run: string) => void
}

export default function SetSheetPanel({ sheet, studies, runs, settled, studyLink, onRun }: SetSheetPanelProps) {
  const { manifest } = sheet
  const lines = playLines(sheet)
  const subsets = Object.entries(sheet.subsets)
  const provenance = Array.isArray(manifest.provenance) ? manifest.provenance : []
  return (
    <article className="max-w-4xl space-y-4 text-sm text-ink" aria-label={sheet.title}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{sheet.title}</h2>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <StatusChip status={sheet.kind === 'staged' ? 'staged' : `a ${sheet.kind}`} />
          <code>{sheet.ref}</code>
          {sheet.kind === 'staged' && <span>{sheet.scenario_count} scenarios</span>}
          <code>data/scenarios/{sheet.id}/set.yaml</code>
        </p>
      </header>
      {sheet.purpose && <p className="max-w-3xl"><span className="font-semibold">What it is for:</span> {sheet.purpose}</p>}

      {isRecord(manifest.axes) && <Part title="What it varies on purpose"><Facts value={manifest.axes} /></Part>}
      {isRecord(manifest.invariants) && <Part title="What it holds fixed"><Facts value={manifest.invariants} /></Part>}
      {sheet.kind === 'staged' && (
        <Part title="Named subsets">
          {subsets.length === 0 ? <p className="text-ink-muted">None.</p>
            : <ul>{subsets.map(([name, size]) => <li key={name}><code className="text-xs">{sheet.id}/{name}</code> <span className="text-ink-muted">{size} scenarios</span></li>)}</ul>}
        </Part>
      )}

      <Part title="Who used it">
        {!settled && <p className="text-ink-muted">Looking for the studies and runs that used it…</p>}
        {settled && studies.length === 0 && runs.length === 0 && sheet.used_by.length === 0 && <p className="text-ink-muted">No study and no run yet.</p>}
        {studies.length > 0 && (
          <ul className="space-y-0.5">
            {studies.map(s => (
              <li key={s.id} className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-ink-faint">study</span>
                <Link className="text-focus underline" to={studyLink(s.id)}>{s.title}</Link>
                <StatusChip status={s.status} />
              </li>
            ))}
          </ul>
        )}
        {runs.length > 0 && (
          <ul className="space-y-0.5">
            {runs.map(r => (
              <li key={r.session_id} className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-xs text-ink-faint">run</span>
                <button type="button" onClick={() => onRun(r.session_id)}
                  className="text-focus underline focus-visible:outline-2 focus-visible:outline-focus"><code className="text-xs">{r.session_name}</code></button>
                <span className="text-xs text-ink-muted">{runDay(r)} · {playsLine(r)} · {countsLine(r)}</span>
              </li>
            ))}
          </ul>
        )}
        {sheet.used_by.filter(u => u.note).map((u, i) => (
          <p key={i} className="max-w-3xl text-xs text-ink-muted"><span className="font-medium">The set's own note on {u.name ?? u.session ?? u.study ?? 'its user'}:</span> {u.note}</p>
        ))}
      </Part>

      <Part title="To play it">
        {sheet.kind === 'staged' ? (
          <>
            <PlayLine label="To play:" line={lines.play} />
            <p className="text-xs text-ink-muted">Typed in the terminal, by a researcher: it loads the set's first scenario. Choose a scenario in the list for its own lines.</p>
            {lines.agent && <PlayLine label="The agent:" line={lines.agent} />}
            <p className="text-xs text-ink-muted">
              That line has the agent play every scenario of the set, one after another, with the model on the graphics card
              for as long as it takes. It is typed by hand, and has no button here.
            </p>
          </>
        ) : (
          <>
            <PlayLine label="To enter:" line={lines.play} />
            <p className="text-xs text-ink-muted">Typed in the terminal, by a researcher: a {sheet.kind} is entered whole, and has no list of scenarios.</p>
          </>
        )}
      </Part>

      {provenance.length > 0 && (
        <Part title="Where it comes from">
          <ul className="max-w-3xl list-disc space-y-0.5 pl-5 text-xs text-ink-muted">
            {provenance.map((entry, i) => (
              <li key={i}>{isRecord(entry) ? `${entry.date ? `${String(entry.date)}: ` : ''}${String(entry.note ?? '')}` : String(entry)}</li>
            ))}
          </ul>
        </Part>
      )}
    </article>
  )
}
