// One person's card (MUD-36): a scientist's view (its label first, so the view is easy to see, then the
// question it asks, what it believes and counts as evidence, what it doubts, how it reads our work,
// its tools, its sources and the views it disagrees with), a guest's, or the greeter's form.
import type { ReactNode } from 'react'
import type { Reference } from '../../types/institute'
import { personLine, personName, type Person } from '../../utils/roster'

function Chip({ children }: { children: ReactNode }) {
  return <span className="rounded-full border border-line px-2 py-0.5 text-[11px] text-ink-muted">{children}</span>
}

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{name}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  )
}

function Sources({ works }: { works: Reference[] }) {
  return (
    <ul className="list-disc pl-4">
      {works.map(w => (
        <li key={`${w.title}-${w.year}`}>
          {w.link ? <a className="text-focus underline" href={w.link} target="_blank" rel="noreferrer">{w.title}</a> : w.title}
          {[w.authors, w.year].filter(Boolean).map(x => `, ${x}`).join('')}
        </li>
      ))}
    </ul>
  )
}

interface ResidentCardProps {
  person: Person
  others: Map<string, Person> // everyone, by id: the names behind "disagrees with"
}

export default function ResidentCard({ person, others }: ResidentCardProps) {
  const card = person.card
  const status = <Chip>{card.status}</Chip>
  if (person.kind === 'greeter') {
    const greeter = person.card
    return (
      <article className="space-y-2 rounded-control border border-line bg-panel p-3 text-sm" aria-label={personName(person)}>
        <header className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-semibold text-ink">{personName(person)}</h3>
          {status}
          {!greeter.name && <Chip>name still open</Chip>}
        </header>
        <dl className="space-y-1.5">
          <Field name="Its form">{greeter.form}</Field>
          <Field name="What it does">{greeter.does}</Field>
        </dl>
      </article>
    )
  }
  const view = person.card // a scientist's or a guest's: both have a label, a question, a belief and sources
  return (
    <article className="space-y-2 rounded-control border border-line bg-panel p-3 text-sm" aria-label={personName(person)}>
      <header className="space-y-0.5">
        <p className="flex flex-wrap items-center gap-2">
          <span className="text-base font-semibold text-accent">{view.label}</span>
          {view.label_status === 'ours' && <Chip>our label</Chip>}
          {status}
          {person.kind === 'scientist' && person.onDuty && <Chip>on duty</Chip>}
        </p>
        <h3 className="text-sm font-medium text-ink">
          {personName(person)}
          {person.kind === 'guest' && <span className="font-normal text-ink-muted"> · {person.card.lived} · suggested by {person.card.suggested_by === 'andrew' ? 'Andrew' : 'Claude'}</span>}
        </h3>
      </header>
      <p className="text-ink"><span className="font-semibold">Asks:</span> {view.asks}</p>
      <dl className="space-y-1.5">
        <Field name="Believes">{view.believes}</Field>
        {person.kind === 'scientist' ? (
          <>
            <Field name="Counts as evidence">{person.card.evidence}</Field>
            <Field name="Doubts">{person.card.doubts}</Field>
            <Field name="Reads our work">{person.card.reads_our_work}</Field>
            <Field name="Reaches for">{person.card.reaches_for.join(', ')}</Field>
          </>
        ) : (
          <Field name="Why here">{person.card.why_here}</Field>
        )}
        <Field name="Draws on"><Sources works={view.draws_on} /></Field>
        {person.kind === 'scientist' && person.card.disagrees_with.length > 0 && (
          <Field name="Disagrees most with">
            {person.card.disagrees_with.map(id => { const o = others.get(id); return o ? personLine(o) : id }).join(', ')}
          </Field>
        )}
      </dl>
    </article>
  )
}
