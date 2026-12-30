// The library's left side (ROOM-39): a search, everything, what was written here, and each field with
// its areas, every line with how many pieces it holds. The lines are the library's sections: the
// MUD's library lists the same ones.
import type { Sections } from '../../utils/library'
import { EVERYTHING, WRITTEN_HERE } from '../../utils/library'

interface SectionListProps {
  sections: Sections
  chosen: string // the section's id; '' for none
  typed: string // the words searched
  choose: (section: string) => void
  search: (words: string) => void
}

export default function SectionList({ sections, chosen, typed, choose, search }: SectionListProps) {
  const line = (id: string, name: string, count: number) => (
    <li key={id}>
      <button type="button" onClick={() => choose(id)} aria-current={chosen === id ? 'true' : undefined}
        className={`flex w-full items-baseline justify-between gap-2 rounded-control px-2 py-1 text-left text-sm ${chosen === id ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-surface'}`}>
        <span>{name}</span>
        <span className="text-xs tabular-nums text-ink-muted">{count}</span>
      </button>
    </li>
  )
  return (
    <nav className="w-full shrink-0 space-y-3 overflow-auto border-line bg-panel p-4 md:h-full md:w-72 md:border-r" aria-label="The library's sections">
      <label className="block">
        <span className="sr-only">Search the library</span>
        <input type="search" value={typed} onChange={e => search(e.target.value)} placeholder="Search titles, authors, notes"
          className="w-full rounded-control border border-line bg-surface px-2 py-1 text-sm text-ink" />
      </label>
      <ul className="space-y-0.5">
        {line(EVERYTHING, 'Everything', sections.everything)}
        {line(WRITTEN_HERE, 'Written here', sections.here)}
      </ul>
      {sections.fields.map(field => (
        <section key={field.id} aria-label={field.name}>
          <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{field.name}</h2>
          <ul className="mt-1 space-y-0.5">{field.areas.map(area => line(area.id, area.name, area.count))}</ul>
        </section>
      ))}
    </nav>
  )
}
