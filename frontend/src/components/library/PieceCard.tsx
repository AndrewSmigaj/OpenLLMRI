// One piece on a shelf (ROOM-39): its title, who wrote it and when, its shelf note, and the areas it
// is laid out under. Pressing its title opens it. A piece whose file can't be read shows why.
import { isBrokenPiece, type Library, type PieceEntry } from '../../types/library'
import { areaOf, authorsLine, dateText, kindName } from '../../utils/library'

interface PieceCardProps {
  piece: PieceEntry
  library: Library
  open: (pieceId: string) => void
}

export default function PieceCard({ piece, library, open }: PieceCardProps) {
  if (isBrokenPiece(piece)) {
    return (
      <li className="rounded-control border border-line bg-panel p-3 text-sm">
        <p className="font-semibold text-ink">{piece.id}</p>
        <p className="text-xs text-danger">Its file can't be read: {piece.error}</p>
      </li>
    )
  }
  return (
    <li className="space-y-1 rounded-control border border-line bg-panel p-3 text-sm text-ink">
      <button type="button" onClick={() => open(piece.id)}
        className="block text-left font-semibold text-focus underline-offset-2 hover:underline">
        {piece.title}
      </button>
      <p className="text-xs text-ink-muted">
        {authorsLine(piece.authors)} · {kindName(library, piece.kind)} · {dateText(piece.date)}
        {piece.written === 'here' && <> · <span className="font-medium text-ink">written here</span></>}
      </p>
      <p className="max-w-3xl">{piece.note}</p>
      <p className="text-xs text-ink-faint">{piece.areas.map(id => areaOf(library, id)?.name ?? id).join(' · ')}</p>
    </li>
  )
}
