"""The scenario library (`data/scenarios/`), read-only (ROOM-7): every set, one set with its
scenarios and their labels, and one scenario's file. The simulation rooms' pages show it, and an
agent reads the same routes. The MUD plays from the same folder and lists it with `scenarios`."""

from __future__ import annotations

from typing import Any, Dict, List, Optional

from fastapi import APIRouter, HTTPException

from services.agent.scenario_library import (
    LibraryReadError,
    ScenarioNotFoundError,
    list_sets,
    scenario_sheet,
    set_sheet,
)

router = APIRouter()


@router.get("/scenarios")
def sets() -> List[Dict[str, Any]]:
    """Every set, in folder order: its id, reference (`<id>@<version>`), kind, title, purpose, named
    subsets with their sizes, who used it and, for a staged set, how many scenarios it holds. A set
    whose manifest can't be read is listed with `error`."""
    return list_sets()


@router.get("/scenarios/{set_id}")
def one_set(set_id: str, subset: Optional[str] = None) -> Dict[str, Any]:
    """One set: its summary, its manifest whole and, for a staged set, its scenarios with their
    labels, in file order (`scenarios[].key` is what an agent run's `scenario_list` takes). With
    `subset`, only that named subset's. 404 for a set or a subset that isn't there."""
    try:
        return set_sheet(set_id, subset)
    except ScenarioNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except LibraryReadError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error


@router.get("/scenarios/{set_id}/{name}")
def one_scenario(set_id: str, name: str) -> Dict[str, Any]:
    """One scenario by its set and file name: its key, its set's reference, its file's hash, its
    labels and the file's contents (`scenario`). 404 for one that isn't there."""
    try:
        return scenario_sheet(set_id, name)
    except ScenarioNotFoundError as error:
        raise HTTPException(status_code=404, detail=str(error)) from error
    except LibraryReadError as error:
        raise HTTPException(status_code=500, detail=str(error)) from error
