"""The institute's layout (ROOM-16): the floor plan the app draws its map from (`data/institute/layout.yaml`);
its roster (MUD-38): who stands in which room, with their cards (`data/institute/roster/`); and a lab
room's preset (ROOM-14): the capture it holds and the view its page opens (`data/labs/`)."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter, HTTPException

router = APIRouter()


@router.get("/institute/layout")
def layout() -> Dict[str, Any]:
    """The layout with what keeps it from being whole (`problems`), or the error reading the file."""
    from services.institute import layout_report

    return layout_report()


@router.get("/institute/roster")
def roster() -> Dict[str, Any]:
    """The roster with what keeps it from being sound (`problems`), or the error reading its files."""
    from services.roster import roster_report

    return roster_report()


@router.get("/institute/labs/{room_id}")
def lab(room_id: str) -> Dict[str, Any]:
    """A lab room's preset: its capture (`session_id`), the lens its page opens (`lens`), its view's
    settings (`viz_preset`) and what a build in its room uses (`lens_defaults`). 404 for a room the
    layout doesn't hold or one that is no lab."""
    from services.institute import LabNotFoundError, LabPresetError, lab_preset

    try:
        return lab_preset(room_id)
    except LabNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except LabPresetError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
