// The jump box (APP-4, ROOM-10): type a room's name, or `go <room>`, and go there; `study <name>`,
// `library <words of a title>` and `lens show <name>` open a study, a piece in the library and a lens;
// `lens build` opens the lens workshop's new-lens panel.
// Ctrl+K (⌘K) reaches it from anywhere. Suggestions follow the typing and are chosen with the arrow keys and Enter; Enter
// on the text itself reads it (utils/jump.ts), which also answers for names it can't open. Built to
// the ARIA combobox pattern, so it reads as one to screen readers.
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { InstituteLayout, InstituteRoom } from '../../types/institute'
import { frameClient } from '../../api/client'
import { parseView, viewQuery } from '../../hooks/useViewState'
import { findLens, readJump, suggestRooms } from '../../utils/jump'
import { observatoryPath, roomLocation, roomPath, viewSearch, workshopPath } from '../../utils/rooms'
import { toggleOpen } from '../../utils/workshopPanels'

export default function JumpBox({ layout }: { layout: InstituteLayout | null }) {
  const [text, setText] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1) // the suggestion the arrow keys are on; -1 for the text
  const [choices, setChoices] = useState<InstituteRoom[] | null>(null) // the rooms an ambiguous name fits
  const [answer, setAnswer] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { search } = useLocation()
  const listId = useId()

  const options = useMemo(() => (layout ? choices ?? suggestRooms(text, layout) : []), [layout, text, choices])
  const shown = open && options.length > 0
  const optionId = (i: number) => `${listId}-${i}`

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        input.current?.focus()
        input.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const reset = () => { setText(''); setChoices(null); setAnswer(''); setActive(-1); setOpen(false) }
  const go = (room: InstituteRoom) => {
    navigate(roomLocation(room.id, search))
    reset()
    input.current?.blur()
  }

  // `lens show <name>`: that lens of the chosen capture, where it is read (the observatory, or the lens
  // workshop for a mass-mean lens); `lens`: what there is
  const openLens = (name: string) => {
    const view = parseView(new URLSearchParams(search))
    if (!view.session) { setAnswer('Choose a capture in the top bar first: lenses belong to a capture.'); setOpen(false); return }
    setAnswer('Looking…')
    frameClient.listLenses(view.session).then(lenses => {
      const found = findLens(name, lenses)
      if ('message' in found) { setAnswer(found.message); return }
      const chosen = { ...view, lens: found.lens.name, legacy: !!found.lens.legacy, sel: '', step: null }
      // a mass-mean lens has no nodes to read across layers: its results open in the lens workshop
      const [pathname, next] = found.place === 'workshop'
        ? [workshopPath(layout), { ...chosen, open: toggleOpen(view.open, 'results', true) }] : [observatoryPath(layout), chosen]
      navigate({ pathname, search: `?${viewQuery(next)}` })
      reset()
      input.current?.blur()
    }).catch(() => setAnswer("The capture's lenses didn't load."))
  }

  const submit = () => {
    if (!layout) return
    if (shown && active >= 0) { go(options[active]); return }
    const jump = readJump(text, layout)
    if (jump.kind === 'room') go(jump.room)
    else if (jump.kind === 'choose') { setChoices(jump.rooms); setAnswer(jump.message); setActive(-1); setOpen(true) }
    else if (jump.kind === 'answer') { setAnswer(jump.message); setOpen(false) }
    else if (jump.kind === 'lens') openLens(jump.name)
    else if (jump.kind === 'build') {
      const view = parseView(new URLSearchParams(search))
      navigate({ pathname: roomPath(jump.room.id), search: `?${viewQuery({ ...view, open: toggleOpen(view.open, 'build', true) })}` })
      reset()
      input.current?.blur()
    }
    else if (jump.kind === 'study') {
      const query = new URLSearchParams(viewSearch(search))
      query.set('study', jump.name)
      navigate({ pathname: roomPath(jump.room.id), search: `?${query}` })
      reset()
      input.current?.blur()
    }
    else if (jump.kind === 'library') {
      navigate(roomLocation(jump.room.id, search, { piece: jump.name })) // the library reads the words as a piece
      reset()
      input.current?.blur()
    }
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setOpen(true)
      setActive(a => Math.min(a + 1, options.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive(a => Math.max(a - 1, -1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      submit()
    } else if (e.key === 'Escape') {
      if (shown || answer) { setOpen(false); setAnswer(''); setActive(-1) } else reset()
    }
  }

  return (
    <div className="relative">
      <input ref={input} type="text" value={text} disabled={!layout}
        role="combobox" aria-label="Jump to a room" aria-expanded={shown} aria-controls={listId}
        aria-autocomplete="list" aria-activedescendant={shown && active >= 0 ? optionId(active) : undefined}
        placeholder="Jump to…  Ctrl+K" title={layout ? undefined : "The institute's layout hasn't loaded"}
        onChange={e => { setText(e.target.value); setChoices(null); setAnswer(''); setActive(-1); setOpen(true) }}
        onKeyDown={onKeyDown} onFocus={() => setOpen(true)} onBlur={() => { setOpen(false); setAnswer('') }}
        className="w-36 rounded-control border border-line bg-panel px-2 py-1 text-xs text-ink placeholder:text-ink-faint
          focus:border-focus focus:outline-none disabled:bg-panel-quiet" />
      <div hidden={!shown && !answer}
        className="absolute left-0 top-full z-50 mt-1 w-72 rounded-control border border-line bg-panel py-1 shadow-lg">
        {answer && <p className="px-2 py-1 text-xs text-ink">{answer}</p>}
        <ul id={listId} role="listbox" aria-label="Rooms" hidden={!shown} className="max-h-72 overflow-auto">
          {options.map((room, i) => (
            <li key={room.id} id={optionId(i)} role="option" aria-selected={i === active}
              onMouseDown={e => e.preventDefault()} onClick={() => go(room)} onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-2 py-1 text-xs text-ink ${i === active ? 'bg-line-soft' : ''}`}>
              {room.name}
            </li>
          ))}
        </ul>
      </div>
      <p role="status" className="sr-only">{answer}</p>
    </div>
  )
}
