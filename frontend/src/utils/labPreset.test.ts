import { describe, expect, it } from 'vitest'
import { DEFAULT_VIEW, parseView, viewQuery } from '../hooks/useViewState'
import { LAB_LENSES, LAB_REPLY } from '../test/instituteReplies'
import { keepsView, labView, presetView } from './labPreset'

describe("a lab room's preset", () => {
  it("turns the preset's window into its first layer at zoom 6", () => {
    const view = presetView('s1', 'tank_polysemy_k6_n20', true, { window: 'w2', primary_axis: 'register', top_routes: 5 })
    expect(view).toMatchObject({ session: 's1', lens: 'tank_polysemy_k6_n20', legacy: true, layer: 11, zoom: 6, color: 'register', top: 5 })
  })

  it("opens the lab's capture and the lens its preset names, with the preset's settings", () => {
    const view = labView(LAB_REPLY, LAB_LENSES)
    expect(view).toEqual({ ...DEFAULT_VIEW, session: 'session_1434a9be', lens: 'tank-k5-n15', legacy: false,
      layer: 0, zoom: 6, color: 'label', gradient: 'red-blue', top: 10 })
    expect(parseView(viewQuery(view))).toEqual(view) // it survives the address
    expect(String(viewQuery(view))).toBe('session=session_1434a9be&lens=tank-k5-n15')
  })

  it('knows a legacy schema from the list, and asks for an unlisted lens as a lens', () => {
    const old = { ...LAB_REPLY, lens: 'tank_polysemy_k6_n20' } // the capture's legacy schema, by the list
    expect(labView(old, LAB_LENSES)).toMatchObject({ lens: 'tank_polysemy_k6_n20', legacy: true })
    expect(labView(old, [])).toMatchObject({ lens: 'tank_polysemy_k6_n20', legacy: false }) // the list didn't load
    expect(labView({ ...LAB_REPLY, lens: null }, LAB_LENSES)).toMatchObject({ session: 'session_1434a9be', lens: '', legacy: false })
    expect(labView({ ...LAB_REPLY, viz_preset: { window: 'w3', primary_axis: 'register' } }, LAB_LENSES))
      .toMatchObject({ lens: 'tank-k5-n15', layer: 17, color: 'register', top: DEFAULT_VIEW.top })
  })

  it("keeps an address's view only on the lab's own capture with a lens named", () => {
    const own = labView(LAB_REPLY, LAB_LENSES)
    expect(keepsView(LAB_REPLY, own)).toBe(true)
    expect(keepsView(LAB_REPLY, { ...own, lens: 'tank-k5-pca50', color: 'register', layer: 12 })).toBe(true) // a lens chosen there
    expect(keepsView(LAB_REPLY, { ...own, lens: '' })).toBe(false)
    expect(keepsView(LAB_REPLY, { ...own, session: 'session_673360a5', lens: 'framing-k4-auto-levels' })).toBe(false)
    expect(keepsView(LAB_REPLY, DEFAULT_VIEW)).toBe(false) // arriving with nothing chosen
  })
})
