// The charts' sideways position and the address's first layer in view, kept in step (APP-18).
//
// Two hands move the charts. The room brings them to the layer the address names, with a glide; the
// reader scrolls them, and where they come to rest becomes the address's layer. Which hand it was is
// told by the reader's own input in the charts' area (a wheel, a press, a key), never by timing: the
// room's glide makes the same scroll events as a reader's scrolling, and on a slow page it can stand
// still for longer than any pause chosen to tell the two apart.
//
// So from the reader's first touch until the room next moves the charts, a resting place is the
// reader's, and is written to the address. At any other time a resting place away from the address's
// layer is nobody's choice (a glide cut short by another scroll the page made, a draw that moved the
// charts), and the room brings the charts back.
import { useCallback, useEffect, useRef, type RefObject } from 'react'

const REST = 150 // ms without a scroll event before the charts count as resting

interface LayerWindow {
  layer: number // the address's first layer in view
  first: number // that layer, or the furthest one the charts can start at
  spacing: number // pixels from one column to the next
  live: boolean // there is something to scroll: a chart is open and its area has been measured
  onLayer: (layer: number) => void // the reader's scrolling came to rest on another layer
}

export function useLayerWindow(scroller: RefObject<HTMLElement | null>, { layer, first, spacing, live, onLayer }: LayerWindow) {
  const touched = useRef(false) // the reader has had a hand on the charts since the room last moved them
  const wrote = useRef<number | null>(null) // the layer the reader's scrolling last put in the address
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const now = useRef({ layer, first, spacing, live, onLayer }) // as of the latest draw, for what runs later
  now.current = { layer, first, spacing, live, onLayer }

  // The room moves the charts to the address's layer; from here on they are the room's to hold
  const bring = useCallback(() => {
    touched.current = false
    scroller.current?.scrollTo({ left: now.current.first * now.current.spacing, behavior: 'smooth' })
  }, [scroller])

  // The charts brought back when they are not at the address's layer and the reader's hand is not on
  // them. Asked again, a glide that moves nothing makes no scroll event, so this cannot go round
  const hold = useCallback(() => {
    const element = scroller.current
    if (!element || !now.current.live || touched.current) return
    if (Math.round(element.scrollLeft / now.current.spacing) !== now.current.first) bring()
  }, [scroller, bring])

  // The address's first layer brings that column into view: when the address or the columns' spacing
  // changes, and when a chart opens where none was (folded, the area had nothing to scroll and stood
  // at its start). Not when the reader's own scrolling set the layer: the charts stay where they left them
  useEffect(() => {
    if (!live) return
    const own = wrote.current === layer
    wrote.current = null // used once: a later change to the same layer still scrolls
    if (!own) bring()
  }, [first, spacing, layer, live, bring])

  // Once the scrolling rests, read when the timer runs and not when it was set: a glide passes through
  // other layers, and a busy page can let the timer run half-way
  const onScroll = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      const element = scroller.current
      if (!element || !now.current.live) return
      if (!touched.current) return hold()
      const at = Math.round(element.scrollLeft / now.current.spacing)
      if (at === now.current.layer) return
      wrote.current = at
      now.current.onLayer(at)
    }, REST)
  }, [scroller, hold])
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  const touch = useCallback(() => { touched.current = true }, [])

  return {
    hold, // for after a scroll the page itself makes in the same area, which cuts a glide short
    handlers: { onScroll, onWheel: touch, onPointerDown: touch, onKeyDown: touch }, // for the scrolling element
  }
}
