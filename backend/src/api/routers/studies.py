"""Studies (DESIGN.md G): the study files in the repo (`docs/studies/<id>/study.yaml`)."""

from __future__ import annotations

from typing import Any, Dict, List

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

router = APIRouter()


@router.get("/studies")
def studies() -> List[Dict[str, Any]]:
    """Every study, with the references that don't resolve (or the error reading its file)."""
    from services.studies import list_studies

    return list_studies()


@router.get("/studies/{study_id}")
def study(study_id: str) -> Dict[str, Any]:
    from services.studies import list_studies

    found = next((s for s in list_studies() if s["id"] == study_id), None)
    if found is None:
        raise HTTPException(status_code=404, detail=f"No study {study_id!r} (docs/studies/{study_id}/study.yaml)")
    return found


@router.get("/studies/{study_id}/notes")
def study_note(study_id: str, path: str) -> Dict[str, str]:
    """One of the study's notes (a markdown file in its findings or its ledger's evidence)."""
    from services.studies import find_study, note

    found = find_study(study_id)
    text = note(found, path) if found else None
    if text is None:
        raise HTTPException(status_code=404, detail=f"{path!r} isn't a note of the study {study_id!r}")
    return {"path": path, "text": text}


@router.get("/studies/{study_id}/showcase")
def study_showcase(study_id: str) -> FileResponse:
    """The study's showcase figure."""
    from services.studies import find_study, showcase_figure

    found = find_study(study_id)
    figure = showcase_figure(found) if found else None
    if figure is None:
        raise HTTPException(status_code=404, detail=f"The study {study_id!r} has no showcase figure")
    return FileResponse(figure, media_type="image/png")
