// A piece opened in the library (ROOM-39): its card (who wrote it, when, where it stands, the areas
// it is laid out under, the study it was written from, its links, and anything to know first), its
// digest, and then the piece itself when the library holds it: a paper in the browser's own PDF
// reader with a link that opens it in a tab of its own, or a piece kept as markdown drawn here. For
// a piece written elsewhere the library holds the digest and the links, and says so. The reader is as
// tall as the shelf it is read in (the shelf is a size container), so the paper has one scroll bar,
// its own; a button beside Back goes down to it, past the digest.
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { apiClient } from '../../api/client'
import type { Reply } from '../../hooks/useReply'
import type { Library, Piece, PieceSheet, PieceText } from '../../types/library'
import { areaOf, dateText, kindName, offers } from '../../utils/library'
import { Button } from '../controls'
import Markdown from '../reading/Markdown'

interface PieceSheetPanelProps {
  piece: Piece // its card, from the library's list
  library: Library
  sheet: Reply<PieceSheet> // its digest
  text: Reply<PieceText> // its text, asked for only when the page draws it
  back: { label: string; go: () => void }
  choose: (section: string) => void
  studyLink: (study: string) => { pathname: string; search: string } | null // where its study opens; null with no studies room
}

// The PDF viewer's own open parameters: the page fitted to the frame's width, its side panel closed
const PDF_VIEW = '#view=FitH&navpanes=0'

function Part({ title, children, at }: { title: string; children: React.ReactNode; at?: React.Ref<HTMLElement> }) {
  return (
    <section ref={at} className="space-y-1" aria-label={title}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  )
}

export default function PieceSheetPanel({ piece, library, sheet, text, back, choose, studyLink }: PieceSheetPanelProps) {
  const { reader, held } = offers(piece)
  const file = apiClient.pieceFileUrl(piece.id)
  const study = piece.study ? studyLink(piece.study) : null
  const itself = useRef<HTMLElement>(null)
  return (
    <article className="space-y-4 text-sm text-ink" aria-label={piece.title}>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={back.go}>{back.label}</Button>
        {reader && (
          <Button size="sm" onClick={() => itself.current?.scrollIntoView?.({ block: 'start' })}>
            {reader === 'pdf' ? 'Read the paper, below its digest' : 'Read the piece, below its digest'}
          </Button>
        )}
      </div>
      <header className="space-y-1">
        <h2 className="max-w-3xl text-lg font-semibold">{piece.title}</h2>
        <p className="max-w-3xl text-xs text-ink-muted">{piece.authors.join(', ')}</p>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="rounded-full border border-line px-2 py-0.5">{kindName(library, piece.kind)}</span>
          <span>{dateText(piece.date)}</span>
          <span>{piece.status}</span>
          {piece.written === 'here' && <span className="font-medium text-ink">written here</span>}
        </p>
      </header>

      {piece.caution && (
        <p className="max-w-3xl rounded-control border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900" role="note">
          <span className="font-semibold">Before reading:</span> {piece.caution}
        </p>
      )}
      {piece.problems.length > 0 && (
        <div className="rounded-control border border-amber-300 bg-amber-50 p-2 text-xs text-amber-900">
          <p className="font-semibold">Its file names things that don't resolve:</p>
          <ul className="list-disc pl-5">{piece.problems.map(p => <li key={p}>{p}</li>)}</ul>
        </div>
      )}

      <p className="max-w-3xl">{piece.note}</p>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(min(100%,16rem),1fr))]">
        <Part title="On the map">
          <ul className="flex flex-wrap gap-1">
            {piece.areas.map(id => (
              <li key={id}><Button onClick={() => choose(id)}>{areaOf(library, id)?.name ?? id}</Button></li>
            ))}
          </ul>
        </Part>
        {piece.study && (
          <Part title="Written from the study">
            {study ? <Link className="text-focus underline" to={study}><code className="text-xs">{piece.study}</code></Link>
              : <code className="text-xs">{piece.study}</code>}
          </Part>
        )}
        {piece.links.length > 0 && (
          <Part title="At its source">
            <ul className="space-y-0.5">
              {piece.links.map(link => (
                <li key={link.url}><a className="text-focus underline" href={link.url} target="_blank" rel="noreferrer">{link.name}</a></li>
              ))}
            </ul>
          </Part>
        )}
      </div>

      <Part title="Digest">
        <p className="max-w-3xl text-xs text-ink-muted">
          Written by {piece.digest.by} on {dateText(piece.digest.date)}, from {piece.digest.basis}. A digest says what the
          piece claims and where it stops; the piece itself is the authority.
        </p>
        {sheet.pending && <p className="text-ink-muted">Loading the digest…</p>}
        {sheet.failed && <p className="text-danger">The digest didn't load: {sheet.failed}</p>}
        {sheet.value && (sheet.value.digest_text ? <Markdown text={sheet.value.digest_text} /> : <p className="text-ink-muted">No digest is written yet.</p>)}
      </Part>

      <Part title="The piece" at={itself}>
        <p className="max-w-3xl">{held}</p>
        {reader === 'pdf' && (
          <>
            <p>
              <a className="text-focus underline" href={file} target="_blank" rel="noreferrer">Open the paper in a tab of its own</a>
              <span className="text-xs text-ink-muted"> ({piece.file})</span>
            </p>
            <iframe title={`${piece.title} (PDF)`} src={`${file}${PDF_VIEW}`}
              className="h-[min(85vh,calc(100cqh-6rem))] min-h-80 w-full max-w-5xl rounded-control border border-line bg-surface" />
          </>
        )}
        {reader === 'markdown' && (
          <>
            <p className="text-xs text-ink-muted"><code>{piece.file}</code></p>
            {text.pending && <p className="text-ink-muted">Loading the piece…</p>}
            {text.failed && <p className="text-danger">The piece didn't load: {text.failed}</p>}
            {text.value && <Markdown text={text.value.text} />}
          </>
        )}
      </Part>
    </article>
  )
}
