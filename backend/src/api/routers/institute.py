"""The institute's layout (ROOM-16): the floor plan the app draws its map from (`data/institute/layout.yaml`);
and its roster (MUD-38): who stands in which room, with their cards (`data/institute/roster/`)."""

from __future__ import annotations

from typing import Any, Dict

from fastapi import APIRouter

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
