// The layers at a glance: the flat plane of a layer, the turn onto the plot before, the grid of
// cells, the colours, the held-out scores, where a click leads, the chart and what an export holds.
import { describe, expect, it } from 'vitest'
import { MUTED, NEUTRAL, pointColor, type ColourSpec } from '../color/scheme'
import type { TrajectoryItem, Validation } from '../types/lens'
import { CELL_FOOT, CELL_GAP, CELL_HEAD, CELL_MAX, cellAt, eigenSymmetric3, flattenLayers, glanceColours, glanceExport, glanceGrid,
  glanceHover, glanceNote, glanceOption, glancePick, glanceScoreNote, glanceScores, nodeAt, scoreText, turnOnto, type FlatLayer,
  type Point2 } from './layerGlance'
import type { Point3 } from './trajectory3d'

const close = (a: number, b: number, digits = 6) => expect(a).toBeCloseTo(b, digits)
const dot = (a: number[], b: number[]) => a.reduce((sum, x, i) => sum + x * b[i], 0)
const distance = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]))

// A turn in 3-D about an axis that is none of the three, so every coordinate mixes
function turn3(point: Point3, angle: number): Point3 {
  const [x, y, z] = point
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const about = [x * c - y * s, x * s + y * c, z] // about z
  return [about[0], about[1] * c - about[2] * s, about[1] * s + about[2] * c] // then about x
}

// A lopsided flat cloud: no symmetry, so only one turn fits it onto itself
const CLOUD: Point2[] = [[0, 0], [4, 0], [4, 1], [1, 3], [-2, 1], [6, -2], [0.5, -1]]

describe('the eigenvectors of a symmetric 3 x 3 matrix', () => {
  it('finds the values largest first, each with its unit vector', () => {
    const matrix = [[4, 1, 2], [1, 3, 0], [2, 0, 5]]
    const { values, vectors } = eigenSymmetric3(matrix)
    expect(values[0]).toBeGreaterThanOrEqual(values[1])
    expect(values[1]).toBeGreaterThanOrEqual(values[2])
    close(values[0] + values[1] + values[2], 12) // the trace
    vectors.forEach((vector, i) => {
      close(dot(vector, vector), 1)
      matrix.forEach((row, r) => close(dot(row, vector), values[i] * vector[r]))
    })
    close(dot(vectors[0], vectors[1]), 0)
    close(dot(vectors[0], vectors[2]), 0)
  })

  it('leaves a diagonal matrix as it is, and survives equal values', () => {
    expect(eigenSymmetric3([[1, 0, 0], [0, 9, 0], [0, 0, 4]]).values).toEqual([9, 4, 1])
    const same = eigenSymmetric3([[2, 0, 0], [0, 2, 0], [0, 0, 2]])
    expect(same.values).toEqual([2, 2, 2])
    same.vectors.forEach(vector => close(dot(vector, vector), 1))
    expect(eigenSymmetric3([[0, 0, 0], [0, 0, 0], [0, 0, 0]]).values).toEqual([0, 0, 0])
  })
})

describe('turning a plot onto the one before', () => {
  const rotated = (angle: number) => CLOUD.map(([x, y]): Point2 => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)])

  it('undoes a rotation', () => {
    turnOnto(rotated(1.2), CLOUD).forEach((point, i) => { close(point[0], CLOUD[i][0]); close(point[1], CLOUD[i][1]) })
  })

  it('undoes a mirror image, which no rotation can', () => {
    const mirrored = rotated(-0.7).map(([x, y]): Point2 => [-x, y])
    turnOnto(mirrored, CLOUD).forEach((point, i) => { close(point[0], CLOUD[i][0]); close(point[1], CLOUD[i][1]) })
  })

  it('never stretches: every distance between points stays', () => {
    const other = CLOUD.map(([x, y]): Point2 => [y * 2 + 1, x - y])
    const turned = turnOnto(CLOUD, other)
    close(distance(turned[1], turned[4]), distance(CLOUD[1], CLOUD[4]))
    close(distance(turned[0], turned[5]), distance(CLOUD[0], CLOUD[5]))
  })

  it('leaves points alone when there is nothing to match', () => {
    const still: Point2[] = [[0, 0], [0, 0]]
    expect(turnOnto(still, CLOUD.slice(0, 2))).toBe(still)
  })
})

describe('flattening the layers', () => {
  // layer 0: the flat cloud tilted in 3-D; layer 1: the same cloud tilted another way
  const tilted = (angle: number) => CLOUD.map(([x, y]) => turn3([x, y, 0], angle))
  const points: Point3[][] = CLOUD.map((_, i) => [tilted(0.6)[i], tilted(-1.9)[i]])
  const flat = flattenLayers(points, [5, 6], [0.9, 1])

  it('keeps a flat cloud whole, whichever way it is tilted', () => {
    expect(flat.map(layer => layer.layer)).toEqual([5, 6])
    close(flat[0].share, 0.9) // all of what the three directions hold
    close(flat[1].share, 1)
    for (const layer of flat) {
      close(distance(layer.points[1], layer.points[4]), distance(CLOUD[1], CLOUD[4]))
      close(distance(layer.points[3], layer.points[5]), distance(CLOUD[3], CLOUD[5]))
    }
  })

  it('draws each layer the way the layer before is drawn', () => {
    flat[1].points.forEach((point, i) => { close(point[0], flat[0].points[i][0]); close(point[1], flat[0].points[i][1]) })
  })

  it('points the first plot toward its longer tails', () => {
    const cubes = [0, 1].map(d => flat[0].points.reduce((sum, p) => sum + p[d] ** 3, 0))
    expect(cubes[0]).toBeGreaterThan(0)
    expect(cubes[1]).toBeGreaterThan(0)
  })

  it('says how much of a thick cloud the plane keeps', () => {
    // spread 9, 4 and 1 along the three directions: the plane keeps 13 of 14
    const thick: Point3[][] = [[3, 0, 0], [-3, 0, 0], [0, 2, 0], [0, -2, 0], [0, 0, 1], [0, 0, -1]].map(p => [turn3(p as Point3, 0.4)])
    close(flattenLayers(thick, [0], [0.5])[0].share, 0.5 * 13 / 14)
  })

  it('draws the plane that keeps the most, not the frame seen from the front', () => {
    // a cloud spread along x and z: the frame's first two directions would show a line
    const edgeOn: Point3[][] = [[2, 0, 5], [-2, 0, -5], [3, 0, -4], [-3, 0, 4], [0, 0.1, 1]].map(p => [p as Point3])
    const [layer] = flattenLayers(edgeOn, [0], [1])
    expect(layer.share).toBeGreaterThan(0.99)
    close(distance(layer.points[0], layer.points[1]), distance(edgeOn[0][0], edgeOn[1][0]), 2)
  })

  it('has nothing to draw for no items', () => {
    expect(flattenLayers([], [0, 1], [1, 1])).toEqual([{ layer: 0, points: [], share: 1 }, { layer: 1, points: [], share: 1 }])
  })
})

describe('the grid of cells', () => {
  it('shares the plots evenly between as few rows as fit', () => {
    expect(glanceGrid(1200, 24)).toEqual({ columns: 8, rows: 3, cell: 143, foot: 0, height: 3 * (143 + CELL_HEAD) + 2 * CELL_GAP })
    expect(glanceGrid(950, 24)).toMatchObject({ columns: 8, rows: 3, cell: 111 })
    expect(glanceGrid(700, 24)).toMatchObject({ columns: 6, rows: 4, cell: 110 })
  })

  it('does not draw a few plots huge, and draws none in no room', () => {
    expect(glanceGrid(1200, 3)).toMatchObject({ columns: 3, rows: 1, cell: CELL_MAX })
    expect(glanceGrid(100, 24)).toEqual({ columns: 0, rows: 0, cell: 0, foot: 0, height: 0 })
    expect(glanceGrid(1200, 0)).toEqual({ columns: 0, rows: 0, cell: 0, foot: 0, height: 0 })
  })

  it('places each plot under its own line', () => {
    const grid = glanceGrid(1200, 24)
    expect(cellAt(grid, 0)).toEqual({ left: 0, top: CELL_HEAD })
    expect(cellAt(grid, 7)).toEqual({ left: 7 * (143 + CELL_GAP), top: CELL_HEAD })
    expect(cellAt(grid, 8)).toEqual({ left: 0, top: 143 + CELL_HEAD + CELL_GAP + CELL_HEAD })
  })

  it('keeps room under each plot for a line of its own, the plots as wide as without it', () => {
    const grid = glanceGrid(1200, 24, CELL_FOOT)
    expect(grid).toEqual({ columns: 8, rows: 3, cell: 143, foot: CELL_FOOT, height: 3 * (143 + CELL_HEAD + CELL_FOOT) + 2 * CELL_GAP })
    expect(cellAt(grid, 7)).toEqual({ left: 7 * (143 + CELL_GAP), top: CELL_HEAD })
    expect(cellAt(grid, 8)).toEqual({ left: 0, top: 143 + CELL_HEAD + CELL_FOOT + CELL_GAP + CELL_HEAD })
  })
})

describe('the held-out scores', () => {
  const entry = (label: number, register?: number) =>
    ({ heldout: { label: { kappa: label }, ...(register === undefined ? {} : { register: { kappa: register } }) } })
  const VALIDATION = {
    axes: { label: ['fish', 'army'], register: ['formal', 'casual'] },
    layers: { 3: { 4: entry(0.31, 0.02), 5: entry(0.62, -0.004) }, 4: { 5: entry(0.7, 0.11) } },
  } as unknown as Validation

  it("reads each layer's score at the version's k, on the colour axis", () => {
    expect(glanceScores(VALIDATION, [3, 4], [5, 5], 'label')).toEqual({ axis: 'label', kappa: [0.62, 0.7] })
    expect(glanceScores(VALIDATION, [3, 4], [4, 5], 'register')).toEqual({ axis: 'register', kappa: [0.02, 0.11] })
  })

  it('has no score where the validation has none: a k it did not score, a layer it lacks, no k', () => {
    expect(glanceScores(VALIDATION, [3, 4, 5], [12, undefined, 5], 'label')).toEqual({ axis: 'label', kappa: [undefined, undefined, undefined] })
  })

  it('falls back to the first axis the validation scored, and to nothing when it scored none', () => {
    expect(glanceScores(VALIDATION, [3], [5], 'structure')).toEqual({ axis: 'label', kappa: [0.62] })
    expect(glanceScores({ axes: {}, layers: {} } as unknown as Validation, [3], [5], 'label')).toBeNull()
  })

  it('writes a score to two places, with a true minus and no negative zero', () => {
    expect([0.6249, 0.005, 1, -0.0115, -0.004, -0.2].map(scoreText)).toEqual(['0.62', '0.01', '1.00', '−0.01', '0.00', '−0.20'])
  })

  it('says which axis the scores are on, and when they are not the whole truth', () => {
    const scores = { axis: 'label', kappa: [0.62] }
    expect(glanceScoreNote(scores, 'label', false))
      .toBe("Under each plot: how well the layer's nodes match label on held-out items (κ at this version's k, from the lens's validation).")
    expect(glanceScoreNote(scores, 'structure', false)).toMatch(/match label on held-out items.* The validation did not score structure\.$/)
    expect(glanceScoreNote(scores, 'label', true)).toMatch(/This lens was tuned.*its tuning's test scores are the honest ones\.$/)
  })
})

describe('where a click leads', () => {
  it("chooses the point's node, with the layer before its own first in view", () => {
    expect(glancePick([0, 1, 2, 3], 2, 4)).toEqual({ layer: 1, sel: 'L2C4' })
    expect(glancePick([6, 8, 10], 2, 0)).toEqual({ layer: 1, sel: 'L10C0' }) // the view counts columns, a node names its layer
  })

  it('starts at the first layer for a point of the first plot, and chooses nothing for a point with no node', () => {
    expect(glancePick([0, 1, 2], 0, 1)).toEqual({ layer: 0, sel: 'L0C1' })
    expect(glancePick([0, 1, 2], 1, undefined)).toEqual({ layer: 0, sel: '' })
  })
})

const item = (id: string, label: string | null, register?: string): TrajectoryItem =>
  ({ probe_id: id, label, categories: register ? { register } : {}, step: null, target_word: 'tank' })
const ITEMS = [item('a', 'fish', 'formal'), item('b', 'army', 'casual'), item('c', null)]
const SPEC: ColourSpec = { axis: 'label', values: ['fish', 'army', 'septic'], gradient: 'red-blue' }
const ASSIGNMENTS = { a: { 3: 0, 4: 1 }, b: { 3: 1, 4: 1 } }
const NODE_COLOURS = { L3C0: '#110000', L3C1: '#220000', L4C1: '#330000' }

describe('the colours', () => {
  it('gives each point its own colour on the axis, the same in every plot', () => {
    const colours = glanceColours(ITEMS, [3, 4], 'item', SPEC, NODE_COLOURS, ASSIGNMENTS)
    expect(colours[0]).toEqual([pointColor({ label: 'fish' }, SPEC), pointColor({ label: 'army' }, SPEC), NEUTRAL])
    expect(colours[1]).toEqual(colours[0])
  })

  it('reads a second axis sharing the colour', () => {
    const shared: ColourSpec = { ...SPEC, lightness: { axis: 'register', values: ['formal', 'casual'] } }
    const [own] = glanceColours(ITEMS, [3], 'item', shared, {}, undefined)
    expect(own[0]).toBe(pointColor({ label: 'fish', register: 'formal' }, shared))
    expect(own[0]).not.toBe(pointColor({ label: 'fish' }, SPEC))
  })

  it("gives each point its node's colour at that layer, and none where it has no node", () => {
    expect(glanceColours(ITEMS, [3, 4], 'node', SPEC, NODE_COLOURS, ASSIGNMENTS)).toEqual([
      ['#110000', '#220000', NEUTRAL], ['#330000', '#330000', NEUTRAL]])
    expect(glanceColours(ITEMS, [3], 'node', SPEC, NODE_COLOURS, undefined)).toEqual([[NEUTRAL, NEUTRAL, NEUTRAL]])
    expect(nodeAt(ASSIGNMENTS, ITEMS[0], 4)).toBe(1)
    expect(nodeAt(ASSIGNMENTS, ITEMS[2], 4)).toBeUndefined()
  })
})

const FLAT: FlatLayer[] = [
  { layer: 3, points: [[0, 0], [4, 1], [2, -1]], share: 0.914 },
  { layer: 4, points: [[1, 1], [1, 9], [2, 5]], share: 0.826 },
]

describe('the chart', () => {
  const grid = glanceGrid(300, 2)
  const colours = [['#aa0000', MUTED, '#00aa00'], ['#aa0000', '#0000aa', NEUTRAL]]
  const option = glanceOption({ flat: FLAT, grid, colours, ks: [5, undefined], describe: (li, i) => `layer ${li} item ${i}` })
  type Series = { xAxisIndex: number; yAxisIndex: number; data: number[][]; itemStyle: { color: (p: unknown) => string } }
  const series = option.series as Series[]
  const titles = option.title as { text: string; left: number; top: number }[]
  const axes = (which: 'xAxis' | 'yAxis') => option[which] as { gridIndex: number; min: number; max: number; show: boolean }[]

  it('draws a square per layer, with no axes', () => {
    expect(option.grid).toHaveLength(2)
    expect((option.grid as { left: number; top: number; width: number; height: number }[])[1])
      .toMatchObject({ left: grid.cell + CELL_GAP, top: CELL_HEAD, width: grid.cell, height: grid.cell })
    expect(axes('xAxis').map(axis => [axis.gridIndex, axis.show])).toEqual([[0, false], [1, false]])
    expect(series.map(s => [s.xAxisIndex, s.yAxisIndex])).toEqual([[0, 0], [1, 1]])
  })

  it('gives a unit the same length across as down, with the points inside', () => {
    for (const li of [0, 1]) {
      const [x, y] = [axes('xAxis')[li], axes('yAxis')[li]]
      close(x.max - x.min, y.max - y.min)
      for (const [px, py] of FLAT[li].points) {
        expect(px).toBeGreaterThan(x.min); expect(px).toBeLessThan(x.max)
        expect(py).toBeGreaterThan(y.min); expect(py).toBeLessThan(y.max)
      }
    }
  })

  it("names each plot by its layer and k, with the share it keeps in the corner", () => {
    expect(titles.map(title => title.text)).toEqual(['L3 · k 5', '91%', 'L4', '83%'])
    expect(titles[0].left).toBe(0)
    expect(titles[1]).toMatchObject({ left: grid.cell, textAlign: 'right' })
    for (const title of titles) { // inside its own line, clear of the chart's edge and of its plot
      expect(title.top).toBeGreaterThan(0)
      expect(title.top).toBeLessThan(CELL_HEAD - 10)
    }
  })

  it("writes a layer's held-out score under its plot, and nothing under a plot without one", () => {
    const tall = glanceGrid(300, 2, CELL_FOOT)
    const scored = glanceOption({ flat: FLAT, grid: tall, colours, ks: [5, undefined], scores: [undefined, -0.0115], describe: () => '' })
    const lines = scored.title as { text: string; left: number; top: number }[]
    expect(lines.map(title => title.text)).toEqual(['L3 · k 5', '91%', 'L4', '83%', 'held out κ −0.01'])
    const under = cellAt(tall, 1)
    expect(lines[4].left).toBe(under.left)
    expect(lines[4].top).toBeGreaterThan(under.top + tall.cell) // under its plot's frame
    expect(lines[4].top + 10).toBeLessThanOrEqual(under.top + tall.cell + CELL_FOOT) // and inside the room kept for it
    expect(titles).toHaveLength(4) // none without scores
  })

  it('shows a pointer over a point only when a click does something', () => {
    const cursors = (clickable?: boolean) =>
      (glanceOption({ flat: FLAT, grid, colours, clickable, describe: () => '' }).series as { cursor: string }[]).map(s => s.cursor)
    expect(cursors(true)).toEqual(['pointer', 'pointer'])
    expect(cursors(false)).toEqual(['default', 'default'])
    expect(cursors()).toEqual(['default', 'default'])
  })

  it("draws each point in its colour, the muted and the uncoloured under the rest", () => {
    expect(series[0].data.map(point => point[2])).toEqual([1, 0, 2]) // the muted one first
    expect(series[1].data.map(point => point[2])).toEqual([2, 0, 1]) // the uncoloured one first
    expect(series[0].data.map(point => series[0].itemStyle.color({ value: point }))).toEqual([MUTED, '#aa0000', '#00aa00'])
    expect(series[0].data[1].slice(0, 2)).toEqual([0, 0])
  })

  it('says what a point is on hover', () => {
    const formatter = (option.tooltip as { formatter: (p: unknown) => string }).formatter
    expect(formatter({ seriesIndex: 1, value: [1, 9, 1] })).toBe('layer 1 item 1')
    expect(formatter({})).toBe('')
  })
})

describe('what is said and saved', () => {
  it('says what the plots are and how much they keep', () => {
    expect(glanceNote(FLAT)).toContain('(83–91%)')
    expect(glanceNote(FLAT)).toContain('are not measures')
    expect(glanceNote([])).toBe('')
  })

  it("names a hovered point's item, layer, node and values, escaped", () => {
    const escape = (text: string) => text.replace('<', '&lt;')
    expect(glanceHover(item('a<1', 'fish', 'formal'), 3, 0, escape))
      .toBe('<strong>fish</strong> · a&lt;1<br/>L3 · node C0<br/>register: formal')
    expect(glanceHover(item('c', null), 4, undefined, escape)).toBe('<strong></strong> · c<br/>L4')
  })

  it('exports a row per item and layer, and a line per layer', () => {
    const { layers, rows } = glanceExport(FLAT, ITEMS, ASSIGNMENTS, [5, undefined])
    expect(layers).toEqual([{ layer: 3, k: 5, share: 0.914 }, { layer: 4, k: null, share: 0.826 }])
    expect(rows).toHaveLength(6)
    expect(rows[1]).toEqual({ layer: 3, item: 'b', label: 'army', node: 1, x: 4, y: 1, register: 'casual' })
    expect(rows[5]).toEqual({ layer: 4, item: 'c', label: null, node: null, x: 2, y: 5 })
  })

  it("adds each layer's held-out score to its line on a validated lens", () => {
    const { layers, rows } = glanceExport(FLAT, ITEMS, ASSIGNMENTS, [5, undefined], { axis: 'label', kappa: [0.62, undefined] })
    expect(layers).toEqual([{ layer: 3, k: 5, share: 0.914, heldout_kappa: 0.62 }, { layer: 4, k: null, share: 0.826, heldout_kappa: null }])
    expect(rows).toHaveLength(6)
  })
})
