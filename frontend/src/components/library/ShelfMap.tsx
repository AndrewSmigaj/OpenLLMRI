// The library with nothing chosen (ROOM-39): what the institute wrote, then each field laid out by
// its areas, so a reader sees what the library covers without pressing anything. An area's tile says
// what the area is and how many pieces it holds, and opens it.
import type { Library } from '../../types/library'
import { WRITTEN_HERE, findSection, piecesOf, sections } from '../../utils/library'
import PieceCard from './PieceCard'

interface ShelfMapProps {
  library: Library
  choose: (section: string) => void
  open: (pieceId: string) => void
}

const TILES = 'grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr))]'

export default function ShelfMap({ library, choose, open }: ShelfMapProps) {
  const here = findSection(library, WRITTEN_HERE)
  const written = here ? piecesOf(library, here) : []
  return (
    <div className="space-y-6 text-sm text-ink">
      <p className="max-w-3xl text-ink-muted">
        The institute's shared shelf: what is written here, and what others have written that the teams work from. Each
        piece has a digest written to be read by an agent, and its areas place it on the map below.
      </p>
      {written.length > 0 && (
        <section className="space-y-2" aria-label="Written here">
          <h2 className="text-base font-semibold">Written here</h2>
          <ul className="space-y-2">{written.map(p => <PieceCard key={p.id} piece={p} library={library} open={open} />)}</ul>
        </section>
      )}
      {sections(library).fields.map(field => (
        <section key={field.id} className="space-y-2" aria-label={field.name}>
          <h2 className="text-base font-semibold">{field.name}</h2>
          <p className="max-w-3xl text-ink-muted">{field.summary}</p>
          <ul className={TILES}>
            {field.areas.map(area => (
              <li key={area.id} className="space-y-1 rounded-control border border-line bg-panel p-3">
                <button type="button" onClick={() => choose(area.id)}
                  className="flex w-full items-baseline justify-between gap-2 text-left font-semibold text-focus underline-offset-2 hover:underline">
                  <span>{area.name}</span>
                  <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-ink-muted">{area.count} piece{area.count === 1 ? '' : 's'}</span>
                </button>
                <p className="text-xs text-ink-muted">{area.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
