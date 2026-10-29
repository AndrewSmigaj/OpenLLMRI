// The cold storage room's body (ROOM-27, MUD-38): every AI scientist who isn't on duty, by department,
// and every guest, each with their card, and a search over names and labels. Who stands here comes
// from the roster (`where`); waking anyone comes with the scientists' minds (slice 11, MUD-39).
import { useMemo, useState } from 'react'
import ResidentCard from '../components/institute/ResidentCard'
import type { InstituteLayout, RosterReport } from '../types/institute'
import { matches, people, peopleIn, type Person } from '../utils/roster'

interface ColdStorageProps {
  layout: InstituteLayout
  roomId: string
  report: RosterReport | null
  failed: string
}

export default function ColdStorage({ layout, roomId, report, failed }: ColdStorageProps) {
  const [query, setQuery] = useState('')
  const everyone = useMemo(() => new Map(people(report).map(p => [p.id, p])), [report])
  if (!report) return <p className="p-4 text-sm text-ink-muted">{failed ? `The roster didn't load: ${failed}` : 'Loading the roster…'}</p>
  if (!report.roster) return <p className="p-4 text-sm text-danger">The roster can't be read: {report.error}</p>

  const here = peopleIn(report, roomId).filter(p => matches(p, query))
  const groups: { title: string; members: Person[] }[] = [
    ...layout.departments.map(d => ({ title: d.name, members: here.filter(p => p.kind === 'scientist' && p.department === d.id) })),
    { title: 'Guests', members: here.filter(p => p.kind === 'guest') },
  ].filter(g => g.members.length > 0)
  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-sm text-ink">
          <span className="sr-only">Search the cards</span>
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search names and views"
            className="w-64 rounded-control border border-line bg-surface px-2 py-1 text-sm text-ink" />
        </label>
        <p className="text-xs text-ink-muted">
          {here.length} here. Each department's scientists on duty stand in its own room; waking anyone comes with
          their minds.
        </p>
      </div>
      {report.problems.length > 0 && (
        <ul className="list-disc pl-5 text-xs text-danger">{report.problems.map(p => <li key={p}>{p}</li>)}</ul>
      )}
      {groups.length === 0 && <p className="text-sm text-ink-muted">Nobody matches "{query}".</p>}
      {groups.map(g => (
        <section key={g.title} aria-label={g.title} className="space-y-2">
          <h2 className="text-sm font-semibold text-ink">{g.title}</h2>
          <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,22rem),1fr))]">
            {g.members.map(p => <ResidentCard key={p.id} person={p} others={everyone} />)}
          </div>
        </section>
      ))}
    </div>
  )
}
