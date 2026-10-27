import { describe, expect, it } from 'vitest'
import { presetPage, presetView } from './labPreset'

describe("a lab room's preset", () => {
  it('opens in Build when the viewer is there, and in Layers from anywhere else, room pages included', () => {
    expect(presetPage('/build')).toBe('/build')
    expect(presetPage('/layers')).toBe('/layers')
    expect(presetPage('/rooms/entrance_hall')).toBe('/layers')
  })

  it("turns the preset's window into its first layer at zoom 6", () => {
    const view = presetView('s1', 'tank_polysemy_k6_n20', true, { window: 'w2', primary_axis: 'register', top_routes: 5 })
    expect(view).toMatchObject({ session: 's1', lens: 'tank_polysemy_k6_n20', legacy: true, layer: 11, zoom: 6, color: 'register', top: 5 })
  })
})
