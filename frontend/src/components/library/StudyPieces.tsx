// The pieces in the library that were written from a study (ROOM-39): a line on the study's panel,
// each piece a link into the library. It shows nothing while the library is being read, when it
// can't be read, and for a study with no piece.
import { Link, useLocation } from 'react-router-dom'
import { useLibrary } from '../../hooks/useLibrary'
import type { InstituteLayout } from '../../types/institute'
import { dateText, kindName, piecesOfStudy } from '../../utils/library'
import { roomLocation } from '../../utils/rooms'

export default function StudyPieces({ studyId, layout }: { studyId: string; layout: InstituteLayout }) {
  const { search } = useLocation()
  const library = useLibrary(0).value
  const room = layout.rooms.find(r => r.opens === 'library')
  const pieces = library ? piecesOfStudy(library, studyId) : []
  if (!library || !room || pieces.length === 0) return null
  return (
    <section className="space-y-1" aria-label="In the library">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">In the library</h3>
      <ul className="space-y-0.5">
        {pieces.map(piece => (
          <li key={piece.id}>
            <Link className="text-focus underline" to={roomLocation(room.id, search, { piece: piece.id })}>{piece.title}</Link>
            <span className="text-xs text-ink-muted"> · {kindName(library, piece.kind)} · {dateText(piece.date)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
