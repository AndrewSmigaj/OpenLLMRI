// A department's four boards (ROOM-15), as lists that fold (ROOM-12): its studies, the questions of
// those not finished, the findings its ledgers still hold as proposed, and its recent results, the
// newest lenses on its studies' captures. A study, a question or a finding chosen here opens its study
// beside the boards; a result opens its lens in the lens workshop. What each lists is utils/boards.ts.
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { InstituteLayout } from '../../types/institute'
import { RESULTS_SHOWN, scoreLine, type Boards as BoardLists, type ResultRow } from '../../utils/boards'
import { workshopPath } from '../../utils/rooms'
import { FoldingPanel } from '../controls'
import { StatusChip } from '../studies/StudyDetails'

interface BoardsProps {
  layout: InstituteLayout
  boards: BoardLists
  results: ResultRow[]
  waiting: number // captures whose lens lists have not come yet
  unlisted: string[] // captures whose lens lists did not load
  chosen: string | null // the study open beside the boards
  marked: number | null // of its ledger, the line marked
  onStudy: (study: string) => void
  onFinding: (study: string, line: number) => void
}

const ROW = 'block w-full rounded-control px-2 py-1 text-left text-sm focus-visible:outline-2 focus-visible:outline-focus'
const here = (on: boolean) => (on ? 'bg-accent-soft text-ink' : 'text-ink hover:bg-surface')

function Board({ title, count, open = false, empty, children }: { title: string; count: number; open?: boolean; empty: string; children: ReactNode }) {
  return (
    <FoldingPanel title={`${title} (${count})`} defaultOpen={open}>
      <section aria-label={title}>
        {count === 0 ? <p className="px-2 py-1 text-sm text-ink-muted">{empty}</p> : children}
      </section>
    </FoldingPanel>
  )
}

export default function Boards({ layout, boards, results, waiting, unlisted, chosen, marked, onStudy, onFinding }: BoardsProps) {
  const [all, setAll] = useState(false) // every recent result shown, not only the newest few
  const shown = all ? results : results.slice(0, RESULTS_SHOWN)
  return (
    <div className="space-y-2">
      <Board title="Studies" count={boards.studies.length} open empty="No studies yet.">
        <ul className="space-y-0.5">
          {boards.studies.map(s => (
            <li key={s.id}>
              <button type="button" onClick={() => onStudy(s.id)} aria-current={chosen === s.id ? 'true' : undefined}
                className={`${ROW} flex items-center justify-between gap-2 ${here(chosen === s.id)}`}>
                <span>{s.title}</span>
                <StatusChip status={s.status} />
              </button>
            </li>
          ))}
        </ul>
      </Board>

      <Board title="Open questions" count={boards.questions.length} empty="No study here is unfinished.">
        <ul className="space-y-1">
          {boards.questions.map(q => (
            <li key={q.study}>
              <button type="button" onClick={() => onStudy(q.study)} className={`${ROW} ${here(false)}`}>
                <span className="line-clamp-4">{q.question}</span>
                <span className="mt-0.5 block text-xs text-ink-faint">{q.title} · {q.status}</span>
              </button>
            </li>
          ))}
        </ul>
      </Board>

      <Board title="Findings proposed" count={boards.findings.length} empty="No ledger line here is waiting as proposed.">
        <ul className="space-y-1">
          {boards.findings.map(f => {
            const on = chosen === f.study && marked === f.line
            return (
              <li key={`${f.study}:${f.line}`}>
                <button type="button" onClick={() => onFinding(f.study, f.line)} aria-current={on ? 'true' : undefined}
                  className={`${ROW} ${here(on)}`}>
                  <span className="block font-medium">{f.idea}</span>
                  <span className="line-clamp-3 text-ink-muted">{f.finding}</span>
                  <span className="mt-0.5 block text-xs text-ink-faint">{f.title}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Board>

      <Board title="Recent results" count={results.length}
        empty={waiting > 0 ? 'Listing the lenses…' : boards.captures.length ? 'No lens is built on these captures yet.' : 'No captures yet.'}>
        <p className="px-2 pb-1 text-xs text-ink-faint">
          The newest lenses on its studies' captures, each with its best held-out score. A lens opens in the lens workshop.
        </p>
        <ul className="space-y-1">
          {shown.map(r => (
            <li key={`${r.session}/${r.lens}`}>
              <Link className={`${ROW} ${here(false)}`}
                to={`${workshopPath(layout)}?session=${encodeURIComponent(r.session)}&lens=${encodeURIComponent(r.lens)}`}>
                <span className="flex items-baseline justify-between gap-2">
                  <code className="min-w-0 break-all text-xs font-medium text-focus underline">{r.lens}</code>
                  <span className="shrink-0 text-xs tabular-nums text-ink-muted">{r.built || 'no date'}</span>
                </span>
                <span className="block text-xs text-ink-muted">{scoreLine(r.score)}{r.state ? ` · ${r.state}` : ''}</span>
                <span className="block text-xs text-ink-faint">{r.session}</span>
              </Link>
            </li>
          ))}
        </ul>
        {results.length > RESULTS_SHOWN && (
          <button type="button" onClick={() => setAll(!all)} aria-expanded={all}
            className="mt-1 px-2 text-xs text-focus underline focus-visible:outline-2 focus-visible:outline-focus">
            {all ? `Show the newest ${RESULTS_SHOWN}` : `Show all ${results.length}`}
          </button>
        )}
      </Board>
      {(waiting > 0 && results.length > 0) && <p className="px-2 text-xs text-ink-faint">Still listing the lenses of {waiting} of its captures…</p>}
      {unlisted.length > 0 && (
        <p className="px-2 text-xs text-danger">The lenses of {unlisted.join(', ')} didn't load, so they are not among the recent results.</p>
      )}
    </div>
  )
}
