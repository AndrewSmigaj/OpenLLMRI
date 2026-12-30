"""The library (DESIGN.md "The app and its rooms"; ROOM-5, ROOM-39): the institute's shared shelf of
papers, articles, findings and guides, laid out by the areas of each field. It is kept as files in
the repo: `data/library/library.yaml` holds the map (the kinds a piece can be, and the fields with
their areas), and each piece is one file, `data/library/pieces/<id>.md`, whose head (YAML between
two lines of `---`) is its card and whose body is its digest, written to be read by an agent.

    ---
    title: "Zoom In: An Introduction to Circuits"
    kind: article                  # a kind on the map
    written: elsewhere             # here (by the institute) or elsewhere
    authors: [Chris Olah, ...]     # as the piece prints them
    date: "2020-03-10"             # the year, the year and month, or the day
    status: published in Distill   # exact words: its status, or where it was published
    areas: [circuits]              # areas on the map, by id
    note: ...                      # the shelf note
    links: [{name: Distill, url: https://distill.pub/2020/circuits/zoom-in/}]
    caution: ...                   # optional: what a reader should know first
    study: context_shift           # optional: the study it was written from
    file: docs/.../main.pdf        # optional: the piece itself, where it already is (PDF or markdown)
    source: [docs/.../a.md]        # optional: a PDF's source text (markdown or TeX), in reading order
    digest: {by: Claude, date: "2026-12-29", basis: ...}   # who wrote the digest, when, from what
    ---

    ## What it shows
    ...

A piece written elsewhere is held as its digest and its links; its text is not copied here. The
routes are keyed by a piece's id alone and open only the files that piece names, and only PDF,
markdown and TeX files inside the repo, so nothing else can be read through them.
"""

from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Tuple

import yaml  # type: ignore[import-untyped]  # no PyYAML stubs (types-PyYAML) in the venv
from pydantic import BaseModel, ConfigDict, Field

from api.config import PROJECT_ROOT

PIECE_ID = re.compile(r"[a-z0-9]+(-[a-z0-9]+)*")
FILE_TYPES = {".pdf": "application/pdf", ".md": "text/markdown"}  # what `file` may name; text gains its charset
SOURCE_SUFFIXES = (".md", ".tex")  # what `source` may name
PDF_TEXT_NOTE = ("Text taken from the PDF by the backend: the layout, the figures and some characters "
                 "(letter pairs such as fi and fl, dashes, formulas) may be lost. The PDF itself is complete.")


class Kind(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: str
    plural: str


class Area(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: str
    summary: str


class FieldOfStudy(BaseModel):
    model_config = ConfigDict(extra="forbid")
    id: str
    name: str
    summary: str
    areas: List[Area]


class LibraryMap(BaseModel):
    model_config = ConfigDict(extra="forbid")
    kinds: List[Kind]
    fields: List[FieldOfStudy]


class Link(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str
    url: str


class DigestNote(BaseModel):
    model_config = ConfigDict(extra="forbid")
    by: str
    date: str
    basis: str


class Card(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str
    kind: str
    written: Literal["here", "elsewhere"]
    authors: List[str] = Field(min_length=1)
    date: str = Field(pattern=r"^\d{4}(-\d{2}(-\d{2})?)?$")
    status: str
    areas: List[str] = Field(min_length=1)
    note: str
    links: List[Link] = Field(default_factory=list)
    caution: str = ""
    study: Optional[str] = None
    file: Optional[str] = None
    source: List[str] = Field(default_factory=list)
    digest: DigestNote


class Piece(BaseModel):
    id: str
    card: Card
    digest: str  # the body: markdown


def library_root() -> Path:
    return PROJECT_ROOT / "data" / "library"


def load_map(root: Optional[Path] = None) -> LibraryMap:
    """The map. Raises ValueError, saying what is wrong, when the file can't be read as one."""
    file = (root or library_root()) / "library.yaml"
    try:
        found = LibraryMap(**(yaml.safe_load(file.read_text(encoding="utf-8")) or {}))
    except (OSError, yaml.YAMLError, ValueError) as e:  # pydantic's ValidationError is a ValueError
        raise ValueError(f"the library's map ({file.name}) can't be read: {e}") from e
    for what, ids in (("kind", [k.id for k in found.kinds]),
                      ("area", [a.id for f in found.fields for a in f.areas])):
        twice = sorted({i for i in ids if ids.count(i) > 1})
        if twice:
            raise ValueError(f"the library's map names the {what} {', '.join(twice)} more than once")
    return found


def load_piece(file: Path) -> Piece:
    """The piece in `file`. Raises ValueError (or yaml's error) when its head can't be read as a card."""
    if not PIECE_ID.fullmatch(file.stem):
        raise ValueError(f"the file's name {file.stem!r} isn't an id (lowercase letters, digits and hyphens)")
    text = file.read_text(encoding="utf-8")
    head, mark, body = text[4:].partition("\n---\n") if text.startswith("---\n") else ("", "", "")
    if not mark:
        raise ValueError("the piece has no head (YAML between two lines of ---)")
    return Piece(id=file.stem, card=Card(**(yaml.safe_load(head) or {})), digest=body.strip())


def find_piece(piece_id: str, root: Optional[Path] = None) -> Optional[Piece]:
    """The piece with this id, or None when there is none or its file can't be read."""
    file = (root or library_root()) / "pieces" / f"{piece_id}.md"
    if not PIECE_ID.fullmatch(piece_id) or not file.is_file():
        return None
    try:
        return load_piece(file)
    except (ValueError, yaml.YAMLError):
        return None


def _named_file(path: str, suffixes: Tuple[str, ...]) -> Optional[Path]:
    """The file a piece names, when it is inside the repo, of an allowed type, and there."""
    root = PROJECT_ROOT.resolve()
    file = (root / path).resolve()
    if not file.is_relative_to(root) or file.suffix not in suffixes or not file.is_file():
        return None
    return file


def piece_file(piece: Piece) -> Optional[Path]:
    """The piece itself (a PDF or a markdown file), when it names one that may be served."""
    return _named_file(piece.card.file, tuple(FILE_TYPES)) if piece.card.file else None


def _sources(piece: Piece) -> Optional[List[Path]]:
    """The files of the piece's source text, when it names some and every one may be served."""
    found = [_named_file(path, SOURCE_SUFFIXES) for path in piece.card.source]
    return [file for file in found if file] if found and all(found) else None


@lru_cache(maxsize=16)
def _pdf_text(path: str, changed: int) -> str:
    """A PDF's text, page after page. Kept by path and change time: a 50-page paper takes most of a second."""
    from pypdf import PdfReader

    return "\n\n".join((page.extract_text() or "").strip() for page in PdfReader(path).pages)


def piece_text(piece: Piece) -> Optional[Dict[str, Any]]:
    """The piece as text, for a reader that can't open a PDF: its own markdown file, else its source
    text, else the text taken from its PDF (the reply says so). None when the library holds only a
    digest and links."""
    file = piece_file(piece)
    if file and file.suffix == ".md":
        return {"origin": "file", "paths": [piece.card.file], "text": file.read_text(encoding="utf-8")}
    sources = _sources(piece)
    if sources:
        return {"origin": "source", "paths": piece.card.source,
                "text": "\n\n".join(source.read_text(encoding="utf-8").strip() for source in sources) + "\n"}
    if file:
        return {"origin": "pdf", "paths": [piece.card.file], "note": PDF_TEXT_NOTE,
                "text": _pdf_text(str(file), file.stat().st_mtime_ns)}
    return None


def holds(piece: Piece) -> Dict[str, bool]:
    """What the library has of the piece: its digest, its text (by `piece_text`), its own file."""
    file = piece_file(piece)
    return {"digest": bool(piece.digest), "text": bool(file or _sources(piece)), "file": file is not None}


def problems(piece: Piece, library_map: LibraryMap) -> List[str]:
    """What the piece names that doesn't resolve: its kind, areas, study, file and sources."""
    from services.studies import find_study

    card = piece.card
    found = [] if any(k.id == card.kind for k in library_map.kinds) else [f"no kind {card.kind} on the library's map"]
    areas = {a.id for f in library_map.fields for a in f.areas}
    found += [f"no area {area} on the library's map" for area in card.areas if area not in areas]
    if card.study and find_study(card.study) is None:
        found.append(f"no study {card.study}")
    if card.file and piece_file(piece) is None:
        found.append(f"no file {card.file} (a PDF or markdown file inside the repository)")
    found += [f"no source {path} (a markdown or TeX file inside the repository)"
              for path in card.source if _named_file(path, SOURCE_SUFFIXES) is None]
    if not piece.digest:
        found.append("no digest")
    return found


def describe(piece: Piece, library_map: LibraryMap) -> Dict[str, Any]:
    """A piece as the routes give it: its id, its card, what the library holds of it, what doesn't resolve."""
    return {"id": piece.id, **piece.card.model_dump(mode="json"), "holds": holds(piece),
            "problems": problems(piece, library_map)}


WORD = re.compile(r"[^\W_]+")  # letters and digits: "in-context" is two words, as typed and as read


def _search_words(entry: Dict[str, Any], area_names: Dict[str, str]) -> List[str]:
    """The words a search reads of a piece: its id, title, authors, kind, date and note, and the names
    of its areas. Where it was published is left out: a venue's name would bring every piece it
    printed. The app's page narrows by the same rule (frontend/src/utils/library.ts)."""
    parts = [entry["id"], entry.get("title", ""), *entry.get("authors", []), entry.get("kind", ""),
             entry.get("date", ""), entry.get("note", ""),
             *(area_names.get(area, area) for area in entry.get("areas", []))]
    return WORD.findall(" ".join(parts).lower())


def list_library(root: Optional[Path] = None, words: str = "") -> Dict[str, Any]:
    """The map and every piece's card, in the order of their ids; a piece whose file can't be read
    shows its error instead. With `words`, only the pieces in which every word typed starts a word
    of what a search reads, whatever its case. Raises ValueError when the map itself can't be read."""
    library_map = load_map(root)
    pieces: List[Dict[str, Any]] = []
    for file in sorted(((root or library_root()) / "pieces").glob("*.md")):
        try:
            pieces.append(describe(load_piece(file), library_map))
        except (ValueError, yaml.YAMLError) as e:
            pieces.append({"id": file.stem, "error": str(e)})
    typed = WORD.findall(words.lower())
    if typed:
        area_names = {area.id: area.name for field in library_map.fields for area in field.areas}
        read = [(piece, _search_words(piece, area_names)) for piece in pieces]
        pieces = [piece for piece, held in read if all(any(w.startswith(word) for w in held) for word in typed)]
    return {**library_map.model_dump(mode="json"), "pieces": pieces}
