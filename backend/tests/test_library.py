"""The library's read-only routes (ROOM-5, ROOM-39): the reply equals the files in `data/library/`,
piece by piece; a piece naming what doesn't exist is reported beside it, and one that can't be read
says why while the others still come; an unknown id answers 404; no route opens a file a piece
doesn't name, one outside the repo, or one of another type; the file route gives a PDF's own bytes;
the text route gives a markdown file, a paper's source, or the text taken from a PDF, and says
which; a piece held as a digest and links says so; a search narrows the pieces to those whose card
holds every word typed, at a word's start. Every route answers without the model."""

import os
from pathlib import Path
from typing import Any, Dict

import pytest
import yaml  # type: ignore[import-untyped]
from fastapi import FastAPI
from fastapi.testclient import TestClient

from api import config
from api import dependencies as deps
from api.routers import library
from services import library as shelf

REAL = config.PROJECT_ROOT / "data" / "library"
PREPRINT, PAPER_2025, ARTICLE = "unresolved-context-shift", "concept-trajectory-analysis", "zoom-in-circuits"


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> TestClient:
    """The library's routes alone, on a backend that never loaded the model."""
    monkeypatch.setattr(config, "LOAD_MODEL", False)
    monkeypatch.setattr(deps, "_capture_service", None)
    app = FastAPI()
    app.include_router(library.router, prefix="/api")
    return TestClient(app)


def read_here(file: Path) -> Dict[str, Any]:
    """A piece's head and body, read apart from the service."""
    head, _, body = file.read_text(encoding="utf-8")[4:].partition("\n---\n")
    return {"head": yaml.safe_load(head), "body": body.strip()}


def shelf_in(tmp_path: Path, monkeypatch: pytest.MonkeyPatch, pieces: Dict[str, str]) -> Path:
    """A library in tmp_path with the real map and these pieces; each piece's text starts from a real one."""
    root = tmp_path / "library"
    (root / "pieces").mkdir(parents=True)
    (root / "library.yaml").write_text((REAL / "library.yaml").read_text(encoding="utf-8"), encoding="utf-8")
    for name, text in pieces.items():
        (root / "pieces" / f"{name}.md").write_text(text, encoding="utf-8")
    monkeypatch.setattr(shelf, "library_root", lambda: root)
    return root


def real_piece(piece_id: str = ARTICLE) -> str:
    return (REAL / "pieces" / f"{piece_id}.md").read_text(encoding="utf-8")


def changed(text: str, old: str, new: str) -> str:
    assert text.count(old) == 1, old
    return text.replace(old, new)


def test_the_reply_equals_the_real_files_piece_by_piece(client: TestClient) -> None:
    reply = client.get("/api/library").json()
    on_disk = yaml.safe_load((REAL / "library.yaml").read_text(encoding="utf-8"))
    assert reply["kinds"] == on_disk["kinds"] and reply["fields"] == on_disk["fields"]
    areas = {area["id"] for field in on_disk["fields"] for area in field["areas"]}
    files = sorted((REAL / "pieces").glob("*.md"))
    assert len(files) >= 12 and [piece["id"] for piece in reply["pieces"]] == [file.stem for file in files]
    optional = {"links": [], "caution": "", "study": None, "file": None, "source": []}
    for file, listed in zip(files, reply["pieces"]):
        here = read_here(file)
        assert "error" not in listed and listed["problems"] == [], listed
        for key, value in {**optional, **here["head"]}.items():
            assert listed[key] == value, (file.stem, key)
        assert set(here["head"]["areas"]) <= areas
        named = [here["head"].get("file"), *here["head"].get("source", [])]
        assert all((config.PROJECT_ROOT / path).is_file() for path in named if path)
        assert listed["holds"] == {"digest": True, "file": "file" in here["head"],
                                   "text": "file" in here["head"] or "source" in here["head"]}
        one = client.get(f"/api/library/{file.stem}").json()
        assert one["digest_text"] == here["body"] and here["body"].startswith("## What it shows")
        assert {key: value for key, value in one.items() if key != "digest_text"} == listed


def test_what_a_piece_names_that_does_not_exist_is_reported_and_a_broken_piece_says_why(
        client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    good = real_piece()
    lost = changed(changed(changed(good, "kind: article\n", "kind: poster\n"), "areas: [circuits]\n",
                           "areas: [circuits, alchemy]\n"),
                   "written: elsewhere\n",
                   "written: here\nstudy: no_such_study\nfile: docs/nowhere.pdf\nsource: [docs/nowhere.md]\n")
    shelf_in(tmp_path, monkeypatch, {
        "good": good,
        "lost": lost,
        "typo": changed(good, "kind: article\n", "kind: article\nauthor: someone\n"),  # a key the card doesn't have
        "undated": changed(good, 'date: "2020-03-10"\n', "date: 2020-03-10\n"),  # YAML reads a date, not text
        "headless": "## What it shows\n\nNo head.\n",
        "Bad_Name": good,
        "empty": good.partition("\n---\n")[0] + "\n---\n",
    })
    listed = {piece["id"]: piece for piece in client.get("/api/library").json()["pieces"]}
    assert set(listed) == {"good", "lost", "typo", "undated", "headless", "Bad_Name", "empty"}
    assert listed["good"]["problems"] == []
    assert listed["lost"]["problems"] == [
        "no kind poster on the library's map", "no area alchemy on the library's map", "no study no_such_study",
        "no file docs/nowhere.pdf (a PDF or markdown file inside the repository)",
        "no source docs/nowhere.md (a markdown or TeX file inside the repository)"]
    assert listed["lost"]["holds"] == {"digest": True, "text": False, "file": False}
    assert listed["empty"]["problems"] == ["no digest"] and listed["empty"]["holds"]["digest"] is False
    assert "author" in listed["typo"]["error"] and "date" in listed["undated"]["error"]
    assert "no head" in listed["headless"]["error"] and "isn't an id" in listed["Bad_Name"]["error"]
    assert client.get("/api/library/good").status_code == 200
    assert client.get("/api/library/lost").json()["problems"] == listed["lost"]["problems"]
    for unreadable in ("typo", "headless", "Bad_Name"):
        assert client.get(f"/api/library/{unreadable}").status_code == 404, unreadable


def test_a_map_that_cannot_be_read_answers_500_saying_why(client: TestClient, tmp_path: Path,
                                                          monkeypatch: pytest.MonkeyPatch) -> None:
    root = shelf_in(tmp_path, monkeypatch, {"good": real_piece()})
    whole = (root / "library.yaml").read_text(encoding="utf-8")
    (root / "library.yaml").write_text(changed(whole, "      - id: superposition_features\n", "      - id: circuits\n"))
    twice = client.get("/api/library")
    assert twice.status_code == 500 and "the area circuits more than once" in twice.json()["detail"]
    assert client.get("/api/library/good").status_code == 500
    (root / "library.yaml").unlink()
    gone = client.get("/api/library")
    assert gone.status_code == 500 and "library.yaml" in gone.json()["detail"]


def test_an_id_that_does_not_exist_answers_404_on_every_route(client: TestClient) -> None:
    for made_up in ("no-such-piece", "Zoom-In-Circuits", f"{ARTICLE}.md", "library.yaml", "..", "%2e%2e",
                    "%2e%2e%2flibrary", "pieces%2f" + ARTICLE):
        for route in ("", "/text", "/file"):
            assert client.get(f"/api/library/{made_up}{route}").status_code == 404, (made_up, route)


def test_no_route_opens_a_file_outside_the_repository_or_of_another_type(
        client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    outside = tmp_path / "outside.md"
    outside.write_text("# Not the library's\n", encoding="utf-8")
    climbing = os.path.relpath(outside, config.PROJECT_ROOT)
    assert climbing.startswith("..") and (config.PROJECT_ROOT / climbing).is_file()
    good = real_piece()

    def naming(lines: str) -> str:
        return changed(good, "written: elsewhere\n", f"written: here\n{lines}")

    shelf_in(tmp_path, monkeypatch, {
        "climbs": naming(f"file: {climbing}\n"),
        "absolute": naming(f"file: {outside}\n"),
        "source-climbs": naming(f"source: [{climbing}]\n"),
        "other-type": naming("file: backend/requirements.txt\nsource: [backend/src/api/main.py]\n"),
        "half-source": naming(f"source: [docs/research/animals.md, {climbing}]\n"),
    })
    listed = {piece["id"]: piece for piece in client.get("/api/library").json()["pieces"]}
    assert set(listed) == {"climbs", "absolute", "source-climbs", "other-type", "half-source"}
    for piece_id, piece in listed.items():
        assert piece["holds"] == {"digest": True, "text": False, "file": False}, piece_id
        assert piece["problems"] and all(p.startswith(("no file", "no source")) for p in piece["problems"]), piece_id
        assert client.get(f"/api/library/{piece_id}/file").status_code == 404, piece_id
        text = client.get(f"/api/library/{piece_id}/text")
        assert text.status_code == 404 and "Not the library's" not in text.text, piece_id


def test_the_file_route_answers_with_the_pdfs_own_bytes_and_type(client: TestClient) -> None:
    for piece_id in (PREPRINT, PAPER_2025):
        named = read_here(REAL / "pieces" / f"{piece_id}.md")["head"]["file"]
        served = client.get(f"/api/library/{piece_id}/file")
        assert served.status_code == 200 and served.headers["content-type"] == "application/pdf"
        assert served.content == (config.PROJECT_ROOT / named).read_bytes() and served.content.startswith(b"%PDF")
        # shown in the page, not downloaded; saved from the browser's reader, it takes the piece's name
        assert served.headers["content-disposition"] == f'inline; filename="{piece_id}.pdf"'
    assert client.get(f"/api/library/{ARTICLE}/file").status_code == 404  # held as a digest and links


def test_the_text_is_the_markdown_file_the_source_or_the_pdfs_and_says_which(
        client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    sources = read_here(REAL / "pieces" / f"{PREPRINT}.md")["head"]["source"]
    from_source = client.get(f"/api/library/{PREPRINT}/text").json()
    joined = "\n\n".join((config.PROJECT_ROOT / path).read_text(encoding="utf-8").strip() for path in sources) + "\n"
    assert from_source == {"id": PREPRINT, "origin": "source", "paths": sources, "text": joined}
    assert len(sources) == 7 and "Semantic Metastability" in joined

    from_pdf = client.get(f"/api/library/{PAPER_2025}/text").json()
    assert from_pdf["origin"] == "pdf" and "taken from the PDF" in from_pdf["note"]
    assert from_pdf["paths"] == ["docs/research/concepttrajectoryanalysis.pdf"]
    assert from_pdf["text"].startswith("How Neural Networks Organize Concepts") and len(from_pdf["text"]) > 40_000

    only_a_digest = client.get(f"/api/library/{ARTICLE}/text")
    assert only_a_digest.status_code == 404 and "a digest and links" in only_a_digest.json()["detail"]

    note = "docs/research/animals.md"
    shelf_in(tmp_path, monkeypatch, {"written-here": changed(real_piece(), "written: elsewhere\n",
                                                             f"written: here\nfile: {note}\n")})
    from_file = client.get("/api/library/written-here/text").json()
    assert from_file == {"id": "written-here", "origin": "file", "paths": [note],
                         "text": (config.PROJECT_ROOT / note).read_text(encoding="utf-8")}
    served = client.get("/api/library/written-here/file")
    assert served.headers["content-type"] == "text/markdown; charset=utf-8" and served.text == from_file["text"]


def test_a_search_narrows_the_pieces_to_those_whose_card_holds_every_word(
        client: TestClient, tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    whole_shelf = client.get("/api/library").json()["pieces"]
    assert client.get("/api/library", params={"q": "  "}).json()["pieces"] == whole_shelf  # no words: everything
    four = [ARTICLE, "biology-of-a-large-language-model", "scaling-monosemanticity", "toy-models-of-superposition"]
    shelf_in(tmp_path, monkeypatch, {**{piece_id: real_piece(piece_id) for piece_id in four}, "typo": "no head"})

    def found(words: str) -> list[str]:
        reply = client.get("/api/library", params={"q": words}).json()
        assert len(reply["fields"]) == 3 and len(reply["kinds"]) == 4  # the map comes whole either way
        return [piece["id"] for piece in reply["pieces"]]

    assert found("") == [*four[1:3], "toy-models-of-superposition", "typo", ARTICLE]  # by id, the unreadable one too
    # counted by hand from the four cards: a title, or the area named "Superposition and features"
    assert found("superposition") == four[1:]
    assert found("Olah 2024") == ["scaling-monosemanticity"]  # an author and a year
    assert found("CIRCUITS   zoom") == [ARTICLE]  # case and spacing don't matter
    assert found("safety-relevant") == four[1:3]  # an area's name, not its id alone
    assert found("typo") == ["typo"]  # a piece that can't be read is found by its id
    assert found("xyzzy") == [] and found("zoom 2024") == []  # every word must be there
    assert found("superpos mono") == ["scaling-monosemanticity"]  # a word typed may be the start of a word
    assert found("here") == []  # but not its middle: "where" is in a note
    assert found("thread") == []  # where a piece was published is not searched


def test_every_route_answers_without_the_model(client: TestClient) -> None:
    assert not deps.is_model_loaded()
    for route in ("", f"/{PREPRINT}", f"/{PREPRINT}/text", f"/{PREPRINT}/file"):
        assert client.get(f"/api/library{route}").status_code == 200, route
