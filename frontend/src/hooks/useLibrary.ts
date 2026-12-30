// The library as the backend serves it (GET /api/library…): the map with every piece's card, one piece
// with its digest, and a piece as text. Each is asked for when what it names changes; the map again
// when the event stream connects (`retry`), in case the backend wasn't up.
import { apiClient } from '../api/client'
import type { Library, PieceSheet, PieceText } from '../types/library'
import { useReply, type Reply } from './useReply'

export const useLibrary = (retry: unknown): Reply<Library> =>
  useReply('library', () => apiClient.getLibrary(), retry)

export const usePiece = (pieceId: string): Reply<PieceSheet> =>
  useReply(pieceId || null, () => apiClient.getPiece(pieceId))

// Asked for only when the page draws the text itself (a piece kept as markdown)
export const usePieceText = (pieceId: string, wanted: boolean): Reply<PieceText> =>
  useReply(wanted && pieceId ? pieceId : null, () => apiClient.getPieceText(pieceId))
