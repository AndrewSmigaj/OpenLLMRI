// The library's body (ROOM-5, ROOM-39, ROOM-40): the institute's shared shelf, laid out by the areas
// of each field. On the left a search, everything, what was written here, and each field's areas with
// their counts; beside them the map with nothing chosen, a section's pieces, the pieces a search fits,
// or a piece opened: its card, its digest, and the piece itself when the library holds it. The address
// keeps the place (`section`, `piece`, `q`), so a link reopens it and the MUD's library can set it;
// `piece` may also be words of a title (the jump box's `library zoom`). The page only reads:
// GET /api/library…, which an agent reads directly and the MUD's library prints.
import { useEffect, useMemo } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import WorkingHere from '../components/institute/WorkingHere'
import PieceCard from '../components/library/PieceCard'
import PieceSheetPanel from '../components/library/PieceSheetPanel'
import SectionList from '../components/library/SectionList'
import ShelfMap from '../components/library/ShelfMap'
import { Button } from '../components/controls'
import { useShell } from '../components/shell/shellContext'
import { useLibrary, usePiece, usePieceText } from '../hooks/useLibrary'
import type { InstituteLayout, InstituteRoom, RosterReport } from '../types/institute'
import { isBrokenPiece, type Library as Shelf, type PieceEntry } from '../types/library'
import {
  findPiece, findSection, narrow, offers, ordered, piecesOf, readPlace, sections, shown, writePlace, type Place, type Section,
} from '../utils/library'
import { roomLocation } from '../utils/rooms'

interface LibraryProps {
  layout: InstituteLayout
  room: InstituteRoom
  roster: RosterReport | null
}

const sectionName = (section: Section) =>
  (section.kind === 'everything' ? 'Everything' : section.kind === 'here' ? 'Written here' : section.area.name)

function Pieces({ pieces, library, open }: { pieces: PieceEntry[]; library: Shelf; open: (id: string) => void }) {
  return <ul className="space-y-2">{pieces.map(p => <PieceCard key={p.id} piece={p} library={library} open={open} />)}</ul>
}

export default function Library({ layout, room, roster }: LibraryProps) {
  const { events } = useShell()
  const { search } = useLocation()
  const [params, setParams] = useSearchParams()
  const place = readPlace(params)
  const reply = useLibrary(events.open)
  const library = reply.value
  const put = (change: Partial<Place>, replace = false) => setParams(writePlace(params, change), { replace })

  // The piece the address names: an id, or words that fit one piece (the jump box, a line in the MUD)
  const named = useMemo(() => (library && place.piece ? findPiece(library, place.piece) : null), [library, place.piece])
  // Words that name one piece are replaced by its id, so the address names the piece; words that fit
  // none or several become a search, so the page shows what fits
  useEffect(() => {
    if (!library || !place.piece) return
    if (!named) setParams(writePlace(params, { piece: '', q: place.piece }), { replace: true })
    else if (named.id !== place.piece) setParams(writePlace(params, { piece: named.id }), { replace: true })
  }, [library, named, place.piece, params, setParams])

  const opened = named && !isBrokenPiece(named) ? named : null
  const sheet = usePiece(opened?.id ?? '')
  const text = usePieceText(opened?.id ?? '', opened !== null && offers(opened).reader === 'markdown')

  const studiesRoom = layout.rooms.find(r => r.opens === 'studies')
  const studyLink = (study: string) => (studiesRoom ? roomLocation(studiesRoom.id, search, { study }) : null)

  const choose = (section: string) => put({ section, piece: '', q: '' })
  const open = (piece: string) => put({ piece })
  const people = <WorkingHere layout={layout} roomId={room.id} report={roster} />

  if (reply.failed) return <>{people}<p className="p-4 text-sm text-danger">The library didn't load: {reply.failed}</p></>
  if (!library) return <>{people}<p className="p-4 text-sm text-ink-muted">Loading the library…</p></>

  const view = shown(place)
  const section = place.section ? findSection(library, place.section) : null
  const back = view.kind === 'piece' ? {
    label: place.q.trim() ? `Back to what fits "${place.q.trim()}"` : section ? `Back to ${sectionName(section)}` : "Back to the library's map",
    go: () => put({ piece: '' }),
  } : null
  const fits = view.kind === 'search' ? narrow(ordered(library.pieces), view.q, library) : []
  const listed = view.kind === 'section' && section ? piecesOf(library, section) : []

  return (
    <div className="flex h-full min-h-0 flex-col">
      {people}
      <div className="flex min-h-0 flex-1 flex-wrap">
        <SectionList sections={sections(library)} chosen={view.kind === 'section' ? place.section : ''} typed={place.q}
          choose={choose} search={words => put({ q: words, piece: '' }, true)} />
        {/* a size container where it has a height of its own, so a paper's reader can be as tall as the shelf */}
        <section className="min-w-0 flex-1 overflow-auto p-4 md:h-full md:[container-type:size]" aria-label="The library's shelf">
          {view.kind === 'map' && <ShelfMap library={library} choose={choose} open={open} />}

          {view.kind === 'section' && !section && (
            <div className="space-y-2 text-sm text-ink">
              <p>The library has no section called "{place.section}".</p>
              <Button size="sm" onClick={() => put({ section: '' })}>The library's map</Button>
            </div>
          )}
          {view.kind === 'section' && section && (
            <div className="space-y-3 text-sm text-ink">
              <header className="space-y-1">
                {section.kind === 'area' && (
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">{section.field.name}</p>
                )}
                <h2 className="text-lg font-semibold">{sectionName(section)}</h2>
                <p className="max-w-3xl text-ink-muted">
                  {section.kind === 'area' ? section.area.summary
                    : section.kind === 'here' ? 'What the institute wrote itself: its papers, and in time its findings and guides.'
                      : 'Every piece on the shelf, newest first.'}
                </p>
              </header>
              {listed.length === 0 && <p className="text-ink-muted">Nothing is on this shelf yet.</p>}
              <Pieces pieces={listed} library={library} open={open} />
            </div>
          )}

          {view.kind === 'search' && (
            <div className="space-y-3 text-sm text-ink">
              <h2 className="text-lg font-semibold">
                {fits.length === 0 ? `No piece fits "${view.q.trim()}"`
                  : `${fits.length} piece${fits.length === 1 ? '' : 's'} fit${fits.length === 1 ? 's' : ''} "${view.q.trim()}"`}
              </h2>
              <p className="max-w-3xl text-ink-muted">
                A search reads titles, authors, kinds, dates, shelf notes and the names of areas: every word typed must
                start a word of one of them.
              </p>
              <Pieces pieces={fits} library={library} open={open} />
            </div>
          )}

          {view.kind === 'piece' && back && (
            <>
              {!named && <p className="text-sm text-ink-muted">Looking for "{place.piece}"…</p>}
              {named && isBrokenPiece(named) && (
                <div className="space-y-2 text-sm">
                  <Button size="sm" onClick={back.go}>{back.label}</Button>
                  <p className="text-danger">The file of {named.id} can't be read: {named.error}</p>
                </div>
              )}
              {opened && (
                <PieceSheetPanel piece={opened} library={library} sheet={sheet} text={text} back={back} choose={choose}
                  studyLink={studyLink} />
              )}
            </>
          )}
        </section>
      </div>
    </div>
  )
}
