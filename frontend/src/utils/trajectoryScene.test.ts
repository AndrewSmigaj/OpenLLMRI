import { describe, expect, it } from 'vitest'
import type { Point3 } from './trajectory3d'
import { fitDistance, frameScene, heldByHand, nodeCentres, scenePoint, turnedSince } from './trajectoryScene'

describe("the 3-D view's node centres", () => {
  it("puts each node at the mean of its members' points, layer by layer", () => {
    const points: Point3[][] = [
      [[0, 0, 0], [10, 0, 0]],
      [[2, 2, 0], [10, 4, 0]],
      [[9, 9, 9], [0, 0, 6]],
    ]
    const nodes = [[0, 1], [0, 1], [1, 0]]
    const [first, second] = nodeCentres(points, nodes)
    expect(first).toEqual([{ node: 0, count: 2, centre: [1, 1, 0] }, { node: 1, count: 1, centre: [9, 9, 9] }])
    expect(second).toEqual([{ node: 0, count: 1, centre: [0, 0, 6] }, { node: 1, count: 2, centre: [10, 2, 0] }])
  })

  it('leaves out items with no node at a layer, and answers nothing for no items', () => {
    const points: Point3[][] = [[[1, 1, 1]], [[3, 3, 3]]]
    expect(nodeCentres(points, [[undefined], [2]])).toEqual([[{ node: 2, count: 1, centre: [3, 3, 3] }]])
    expect(nodeCentres([], [])).toEqual([])
  })
})

const half = Math.tan(25 * Math.PI / 180) // the camera sees 50 degrees from top to bottom
// a box's eight corners, around the scene's centre
const corners = (w: number, h: number, d: number): Point3[] => [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z =>
  [x * w / 2, y * h / 2, z * d / 2] as Point3)))

describe("the 3-D view's scene and camera distance", () => {
  const front = { alpha: 0, beta: 0 }

  it("places a drawn point in the box: width along x, the drawn z upright, the smallest drawn y at the front", () => {
    const ranges = { x: [0, 10] as [number, number], y: [0, 4] as [number, number], z: [-1, 1] as [number, number] }
    const box = { boxWidth: 500, boxHeight: 100, boxDepth: 80 }
    expect(scenePoint([0, 0, -1], ranges, box)).toEqual([-250, -50, 40])
    expect(scenePoint([10, 4, 1], ranges, box)).toEqual([250, 50, -40])
    expect(scenePoint([5, 2, 0], ranges, box)).toEqual([0, 0, 0])
    expect(scenePoint([3, 2, 0], { ...ranges, x: [3, 3] }, box)[0]).toBe(0) // a flat range sits at the centre
  })

  it("fits a wide scene to the panel's width and a tall one to its height", () => {
    // seen from the front, the nearest face is half the depth toward the camera
    expect(fitDistance(corners(800, 100, 50), { width: 1000, height: 250 }, front, 1)).toBeCloseTo(25 + 400 / (half * 4))
    expect(fitDistance(corners(100, 100, 50), { width: 1000, height: 250 }, front, 1)).toBeCloseTo(25 + 50 / half)
  })

  it('stands further back to leave a margin, and when the camera is raised or turned', () => {
    const box = corners(400, 100, 100)
    const panel = { width: 800, height: 400 }
    const exact = fitDistance(box, panel, front, 1)
    expect(fitDistance(box, panel, front, 0.9)).toBeGreaterThan(exact)
    expect(fitDistance(box, panel, { alpha: 20, beta: 0 }, 1)).toBeGreaterThan(exact)
    expect(fitDistance(box, panel, { alpha: 0, beta: 30 }, 1)).toBeGreaterThan(exact)
  })

  it('stands closer for points that leave the corners of their box empty', () => {
    const panel = { width: 900, height: 300 }
    const angles = { alpha: 20, beta: 0 }
    const diamond: Point3[] = [[-250, 0, 0], [250, 0, 0], [0, 50, 0], [0, -50, 0], [0, 0, 40], [0, 0, -40]]
    expect(fitDistance(diamond, panel, angles)).toBeLessThan(fitDistance(corners(500, 100, 80), panel, angles))
  })

  it('keeps every point inside the panel, the outermost at its edge', () => {
    const points = corners(500, 100, 80)
    const angles = { alpha: 20, beta: 25 }
    const distance = fitDistance(points, { width: 900, height: 300 }, angles, 1)
    const [a, b] = [angles.alpha, angles.beta].map(d => d * Math.PI / 180)
    const toward = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]
    const right = [Math.cos(b), 0, -Math.sin(b)]
    const up = [-Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)]
    const dot = (u: number[], v: number[]) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
    let widest = 0
    for (const point of points) {
      const depth = distance - dot(point, toward)
      const x = Math.abs(dot(point, right)) / (depth * half * 3)
      const y = Math.abs(dot(point, up)) / (depth * half)
      expect(x).toBeLessThanOrEqual(1 + 1e-9)
      expect(y).toBeLessThanOrEqual(1 + 1e-9)
      widest = Math.max(widest, x, y)
    }
    expect(widest).toBeCloseTo(1) // no closer fit exists
  })
})

describe("the camera's framing", () => {
  const panel = { width: 900, height: 300 }
  // where a point is drawn: its place across and up the panel, 1 at the edge
  const drawnAt = (point: Point3, { distance, centre }: { distance: number; centre: Point3 }, angles: { alpha: number; beta: number }) => {
    const [a, b] = [angles.alpha, angles.beta].map(d => d * Math.PI / 180)
    const toward = [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)]
    const right = [Math.cos(b), 0, -Math.sin(b)]
    const up = [-Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)]
    const from = point.map((part, i) => part - centre[i])
    const along = (axis: number[]) => from[0] * axis[0] + from[1] * axis[1] + from[2] * axis[2]
    const depth = distance - along(toward)
    return [along(right) / (depth * half * 3), along(up) / (depth * half)]
  }

  it("looks at a balanced scene's own centre", () => {
    const framing = frameScene(corners(500, 100, 2), panel, { alpha: 0, beta: 0 }, 1)
    framing.centre.forEach(part => expect(part).toBeCloseTo(0))
    expect(framing.distance).toBeCloseTo(1 + 250 / (half * 3)) // from the middle in depth: the front corners are 1 nearer
  })

  it('follows a scene that sits off the centre, from no farther', () => {
    const moved = corners(500, 100, 80).map((p): Point3 => [p[0] + 120, p[1] - 60, p[2]])
    const angles = { alpha: 20, beta: 0 }
    const framing = frameScene(moved, panel, angles)
    expect(framing.centre[0]).toBeCloseTo(120, 0)
    expect(framing.distance).toBeLessThan(fitDistance(moved, panel, angles) * 0.8)
  })

  it('seen from a turned camera, puts a long scene in the middle of the panel and closer than its own centre allows', () => {
    const points = corners(700, 120, 90)
    const angles = { alpha: 25, beta: 60 }
    const framing = frameScene(points, panel, angles, 1)
    expect(framing.distance).toBeLessThan(fitDistance(points, panel, angles, 1))
    const drawn = points.map(p => drawnAt(p, framing, angles))
    for (const axis of [0, 1]) {
      const [low, high] = [Math.min(...drawn.map(d => d[axis])), Math.max(...drawn.map(d => d[axis]))]
      expect(low).toBeGreaterThanOrEqual(-1 - 1e-6)
      expect(high).toBeLessThanOrEqual(1 + 1e-6)
      expect(low + high).toBeCloseTo(0, 2) // as far out on one side as on the other
    }
    expect(Math.max(...drawn.flat().map(Math.abs))).toBeCloseTo(1, 3) // the outermost at the edge
  })

  it('has nothing to frame without points', () => {
    expect(frameScene([], panel, { alpha: 20, beta: 0 })).toEqual({ distance: 0, centre: [0, 0, 0] })
  })
})

describe('a camera held by hand', () => {
  const placed = { distance: 300, centre: [10, 0, 0] as Point3 }

  it('is one zoomed or moved sideways since it was placed; a turn alone is not', () => {
    expect(heldByHand({ distance: 300, center: [10, 0, 0] }, placed)).toBe(false)
    expect(heldByHand({ distance: 301, center: [10.5, 0, 0] }, placed)).toBe(false) // within a hundredth: rounding
    expect(heldByHand({ distance: 180, center: [10, 0, 0] }, placed)).toBe(true) // zoomed in
    expect(heldByHand({ distance: 300, center: [10, 12, 0] }, placed)).toBe(true) // moved sideways
  })

  it('is never one before the camera was first placed', () => {
    expect(heldByHand(undefined, placed)).toBe(false)
    expect(heldByHand({ distance: 180 }, null)).toBe(false)
  })
})

describe('a camera turned by hand', () => {
  const angles = { alpha: 20, beta: 0 }

  it('is one whose angle differs from where it was placed by half a degree or more', () => {
    expect(turnedSince({ alpha: 20, beta: 0 }, angles)).toBe(false)
    expect(turnedSince({ alpha: 20.2, beta: -0.3 }, angles)).toBe(false) // the last of a glide
    expect(turnedSince({ alpha: 20, beta: 35 }, angles)).toBe(true)
    expect(turnedSince({ alpha: 48, beta: 0 }, angles)).toBe(true)
  })

  it('is never one before the camera was first placed', () => {
    expect(turnedSince(undefined, angles)).toBe(false)
    expect(turnedSince({ alpha: 48, beta: 10 }, null)).toBe(false)
  })
})
