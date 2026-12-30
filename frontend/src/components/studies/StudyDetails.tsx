// A study opened in the studies room or in its department's room (STUDY-3, STUDY-4, ROOM-8,
// ROOM-15): its question and status, its showcase, its sets, captures and lenses (a capture opens in
// the lens workshop, a lens in the observatory), its findings and its ledger, each note readable
// here; and the references that don't resolve. A department's board can mark one ledger line. Its
// design changes in its file until the builder edits designs.
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { InstituteLayout } from '../../types/institute'
import type { Study } from '../../types/studies'
import { departmentAccent } from '../../theme/accents'
import { observatoryPath, workshopPath } from '../../utils/rooms'
import { lensParts } from '../../utils/studies'
import { Button } from '../controls'
import StudyPieces from '../library/StudyPieces'

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-1" aria-label={title}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  )
}

export function StatusChip({ status }: { status: string }) {
  return <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-muted">{status}</span>
}

function Read({ path, read }: { path: string; read: (path: string) => void }) {
  return (
    <li className="flex flex-wrap items-center gap-2">
      <code className="text-xs">{path}</code>
      {path.endsWith('.md') && <Button size="xs" onClick={() => read(path)}>Read</Button>}
    </li>
  )
}

interface StudyDetailsProps {
  study: Study
  layout: InstituteLayout
  read: (path: string) => void // open one of the study's notes
  marked?: number | null // a ledger line to mark and bring into view (chosen on a department's board)
}

export default function StudyDetails({ study, layout, read, marked = null }: StudyDetailsProps) {
  const department = layout.departments.find(d => d.id === study.department)
  const markedLine = useRef<HTMLLIElement | null>(null)
  useEffect(() => { markedLine.current?.scrollIntoView?.({ block: 'nearest' }) }, [study.id, marked])
  return (
    <article className="space-y-4 text-sm text-ink" aria-label={study.title}>
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{study.title}</h2>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          {department && (
            <span className="font-medium" style={{ color: departmentAccent(layout, department.id).strong }}>{department.name}</span>
          )}
          <StatusChip status={study.status} />
          {study.started && <span>started {study.started}</span>}
          <code>docs/studies/{study.id}/study.yaml</code>
        </p>
      </header>
      <p className="max-w-3xl"><span className="font-semibold">Question:</span> {study.question}</p>

      {study.problems.length > 0 && (
        <div className="rounded-control border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          <p className="font-semibold">Its file names things that don't resolve:</p>
          <ul className="list-disc pl-5">{study.problems.map(p => <li key={p}>{p}</li>)}</ul>
        </div>
      )}

      {study.showcase && (
        <Part title="Showcase">
          {study.showcase.figure && (
            <img src={apiClient.studyShowcaseUrl(study.id)} alt={`The showcase of ${study.title}`}
              className="max-h-80 rounded-control border border-line" />
          )}
          {study.showcase.page && (
            <p><a className="text-focus underline" href={study.showcase.page} target="_blank" rel="noreferrer">Open the showcase page</a></p>
          )}
        </Part>
      )}

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,16rem),1fr))]">
        <Part title="Sets">
          {study.sets.length ? <ul className="space-y-0.5">{study.sets.map(s => <li key={s}><code className="text-xs">{s}</code></li>)}</ul>
            : <p className="text-ink-muted">None yet.</p>}
        </Part>
        <Part title="Captures">
          {study.captures.length ? (
            <ul className="space-y-0.5">
              {study.captures.map(c => <li key={c}><Link className="text-focus underline" to={`${workshopPath(layout)}?session=${encodeURIComponent(c)}`}><code className="text-xs">{c}</code></Link></li>)}
            </ul>
          ) : <p className="text-ink-muted">None in this lake.</p>}
        </Part>
        <Part title="Lenses">
          {study.lenses.length ? (
            <ul className="space-y-0.5">
              {study.lenses.map(ref => {
                const { session, lens } = lensParts(ref)
                const to = `${observatoryPath(layout)}?session=${encodeURIComponent(session)}&lens=${encodeURIComponent(lens)}`
                return <li key={ref}><Link className="text-focus underline" to={to}><code className="text-xs">{ref}</code></Link></li>
              })}
            </ul>
          ) : <p className="text-ink-muted">None yet.</p>}
        </Part>
      </div>

      <StudyPieces studyId={study.id} layout={layout} />

      <Part title="Findings">
        {study.findings.length ? <ul className="space-y-1">{study.findings.map(p => <Read key={p} path={p} read={read} />)}</ul>
          : <p className="text-ink-muted">None yet.</p>}
      </Part>

      <Part title={`Ledger (${study.ledger.length})`}>
        {study.ledger.length === 0 && <p className="text-ink-muted">No lines yet.</p>}
        <ol className="space-y-2">
          {study.ledger.map((line, i) => (
            <li key={i} ref={marked === i ? markedLine : undefined} aria-current={marked === i ? 'true' : undefined}
              className={`space-y-1 rounded-control border bg-panel p-2 ${marked === i ? 'border-accent ring-1 ring-accent' : 'border-line'}`}>
              <p className="flex flex-wrap items-center gap-2"><span className="font-semibold">{line.idea}</span><StatusChip status={line.status} /></p>
              <p><span className="text-ink-faint">Experiment:</span> {line.experiment}</p>
              <p><span className="text-ink-faint">Finding:</span> {line.finding}</p>
              {line.evidence.length > 0 && <ul className="space-y-1">{line.evidence.map(p => <Read key={p} path={p} read={read} />)}</ul>}
            </li>
          ))}
        </ol>
      </Part>

      <p className="text-xs text-ink-muted">
        Until the builder edits designs, this study's design changes in its file, through Claude Code or by hand; git keeps
        every earlier version.
      </p>
    </article>
  )
}
