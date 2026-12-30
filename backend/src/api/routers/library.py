"""The library (ROOM-5, ROOM-39): the map and the pieces kept in `data/library/`, read only. The
app's page, the MUD's library and agents all read through these routes."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()


def _piece(piece_id: str) -> Any:
    from services.library import find_piece

    found = find_piece(piece_id)
    if found is None:
        raise HTTPException(status_code=404, detail=f"No piece {piece_id!r} that can be read in the library "
                                                    "(data/library/pieces/); GET /api/library lists every piece")
    return found


@router.get("/library")
def library(q: str = "") -> Dict[str, Any]:
    """The map (kinds, fields and their areas) and every piece's card, with what the library holds
    of it and what it names that doesn't resolve (or the error reading its file). With `q`, only the
    pieces in which every word of it starts a word of the title, the authors, the kind, the date, the
    note or an area's name."""
    from services.library import list_library

    try:
        return list_library(words=q)
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@router.get("/library/{piece_id}")
def piece(piece_id: str) -> Dict[str, Any]:
    """One piece: its card and its digest (markdown)."""
    from services.library import describe, load_map

    found = _piece(piece_id)
    try:
        return {**describe(found, load_map()), "digest_text": found.digest}
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e)) from e


@router.get("/library/{piece_id}/text")
def piece_text(piece_id: str) -> Dict[str, Any]:
    """The piece as text: its own markdown file, its source text, or the text taken from its PDF
    (`origin` says which). 404 when the library holds a digest and links only."""
    from services.library import piece_text as text_of

    text = text_of(_piece(piece_id))
    if text is None:
        raise HTTPException(status_code=404, detail=f"The library holds a digest and links for {piece_id!r}, "
                                                    "not its text: follow one of its links")
    return {"id": piece_id, **text}


@router.get("/library/{piece_id}/file")
def piece_file(piece_id: str) -> FileResponse:
    """The piece itself, a PDF or a markdown file, to be shown in the page; saved from the browser's
    reader, it takes the piece's name."""
    from services.library import FILE_TYPES
    from services.library import piece_file as file_of

    file = file_of(_piece(piece_id))
    if file is None:
        raise HTTPException(status_code=404, detail=f"The library holds no file for {piece_id!r}")
    return FileResponse(file, media_type=FILE_TYPES[file.suffix], filename=f"{piece_id}{file.suffix}",
                        content_disposition_type="inline")
