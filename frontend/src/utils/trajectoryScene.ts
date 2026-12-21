// What the 3-D view draws beside the items (DESIGN.md E5, ROOM-29): where each node sits at each
// layer in view, and how far back the camera stands so the scene fills its panel. Also the view's
// settings and a node's mark, which the panel and its chart share. Pure, so it is unit-tested.
import type { Point3 } from './trajectory3d'

// How the scene is drawn; the panel owns these, so they outlive a fold or a fill of the room
export interface SpaceSettings {
  spacing: number // the gap between layers, as a factor on the gap that keeps clouds apart
  scale: number // each cloud's size, the same on all three axes
  pointSize: number
  lines: boolean // the trajectories' lines
  marks: boolean // each node's mark
}

// A node as the 3-D view marks it: its colour in the Sankey, and its summary for the hover
export interface NodeMark {
  id: string
  colour: string
  summary: string[] // first its name and size, then what it holds
}

export interface NodeCentre {
  node: number
  centre: Point3 // the mean of its members' frame points at that layer
  count: number
}

/**
 * Each node's centre at each layer in view.
 * points: the items' frame points, [item][layer in view]
 * nodes: each item's node at that layer (undefined: none), [item][layer in view]
 * Returns one list per layer in view, its nodes in order.
 */
export function nodeCentres(points: Point3[][], nodes: (number | undefined)[][]): NodeCentre[][] {
  const layerCount = points[0]?.length ?? 0
  return Array.from({ length: layerCount }, (_, li) => {
    const sums = new Map<number, { sum: Point3; count: number }>()
    points.forEach((item, i) => {
      const node = nodes[i]?.[li]
      if (node === undefined) return
      const entry = sums.get(node) ?? { sum: [0, 0, 0] as Point3, count: 0 }
      const p = item[li]
      entry.sum = [entry.sum[0] + p[0], entry.sum[1] + p[1], entry.sum[2] + p[2]]
      entry.count += 1
      sums.set(node, entry)
    })
    return [...sums.entries()].sort((a, b) => a[0] - b[0]).map(([node, { sum, count }]) =>
      ({ node, count, centre: [sum[0] / count, sum[1] / count, sum[2] / count] as Point3 }))
  })
}

export interface SceneBox { boxWidth: number; boxHeight: number; boxDepth: number }
export interface CameraAngles { alpha: number; beta: number } // degrees: the camera's height above the scene, and its turn around it
type Range = [number, number]

/**
 * A drawn point in the scene's own space, as echarts-gl's grid3D lays it out around the camera's
 * centre: x along the box's width, the drawn z upright (the box's height), the drawn y into the
 * depth with its smallest value nearest the front.
 */
export function scenePoint(point: Point3, ranges: { x: Range; y: Range; z: Range }, box: SceneBox): Point3 {
  const along = (value: number, [low, high]: Range) => (high > low ? (value - low) / (high - low) - 0.5 : 0)
  return [box.boxWidth * along(point[0], ranges.x), box.boxHeight * along(point[2], ranges.z), box.boxDepth * (0 - along(point[1], ranges.y))]
}

const FOV = 50 // degrees from top to bottom: echarts-gl's perspective camera
const HALF_FOV = Math.tan((FOV / 2) * Math.PI / 180)
const rad = (degrees: number) => degrees * Math.PI / 180

// The camera's own axes at `angles` (echarts-gl's orbit: alpha above the scene, beta around it):
// toward the camera, to its right, and up
function cameraAxes(angles: CameraAngles): { toward: Point3; right: Point3; up: Point3 } {
  const [a, b] = [rad(angles.alpha), rad(angles.beta)]
  return {
    toward: [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)],
    right: [Math.cos(b), 0, -Math.sin(b)],
    up: [-Math.sin(a) * Math.sin(b), Math.cos(a), -Math.sin(a) * Math.cos(b)],
  }
}
const dot = (u: Point3, v: Point3) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2]
type Panel = { width: number; height: number }
const aspectOf = (panel: Panel) => Math.max(0.2, panel.width / Math.max(1, panel.height))

// How far back the camera stands for points given in its own axes (right, up, toward it), looking
// at `at` in the same axes: every point in view, the outermost `fill` of the way to the panel's edge
function distanceFor(seen: Point3[], at: Point3, aspect: number, fill: number): number {
  let distance = 0
  for (const [x, y, z] of seen) {
    distance = Math.max(distance,
      z - at[2] + Math.abs(x - at[0]) / (fill * HALF_FOV * aspect),
      z - at[2] + Math.abs(y - at[1]) / (fill * HALF_FOV))
  }
  return distance
}

/**
 * The camera's distance from the scene's centre at which every point is in view and the outermost
 * reaches `fill` of the way from the panel's centre to its edge. The camera looks at the centre
 * from `angles`; `points` are in the scene's own space (scenePoint).
 */
export function fitDistance(points: Point3[], panel: Panel, angles: CameraAngles, fill = 0.92): number {
  const { toward, right, up } = cameraAxes(angles)
  return distanceFor(points.map(p => [dot(p, right), dot(p, up), dot(p, toward)]), [0, 0, 0], aspectOf(panel), fill)
}

const ROUNDS = 16 // of working out the look-at point and the distance in turn; each closes about half of what is left
const HALVINGS = 24 // of the range searched for a balance

// The offset along one of the camera's axes (0 right, 1 up) that leaves the points balanced on the
// panel: as far out on one side as on the other. Nearer points are drawn larger, so this isn't the
// middle of their places. The camera stands `distance` back from depth `at`.
function balance(seen: Point3[], axis: 0 | 1, distance: number, at: number): number {
  let [low, high] = [Infinity, -Infinity]
  for (const point of seen) {
    low = Math.min(low, point[axis])
    high = Math.max(high, point[axis])
  }
  for (let step = 0; step < HALVINGS; step++) {
    const offset = (low + high) / 2
    let [least, most] = [Infinity, -Infinity]
    for (const point of seen) {
      const drawn = (point[axis] - offset) / Math.max(distance - (point[2] - at), 1e-6)
      least = Math.min(least, drawn)
      most = Math.max(most, drawn)
    }
    if (most + least > 0) low = offset
    else high = offset
  }
  return (low + high) / 2
}

export interface Framing { distance: number; centre: Point3 } // how far back the camera stands, and what it looks at

/**
 * The camera's place for a scene seen from `angles`: looking at the point that puts the scene in
 * the middle of the panel, from as close as shows every point (the outermost `fill` of the way to
 * the edge). Seen from the side a long scene's near end is drawn larger than its far end, so its
 * middle on the panel isn't the scene's own centre: the look-at point and the distance are worked
 * out in turn, each round from the other's last answer, and the closest round is kept.
 */
export function frameScene(points: Point3[], panel: Panel, angles: CameraAngles, fill = 0.92): Framing {
  if (!points.length) return { distance: 0, centre: [0, 0, 0] }
  const { toward, right, up } = cameraAxes(angles)
  const aspect = aspectOf(panel)
  const seen = points.map((p): Point3 => [dot(p, right), dot(p, up), dot(p, toward)])
  let [front, back] = [-Infinity, Infinity]
  for (const [, , z] of seen) {
    front = Math.max(front, z)
    back = Math.min(back, z)
  }
  const at: Point3 = [0, 0, (front + back) / 2] // the scene's middle in depth
  let best: Framing | null = null
  for (let round = 0; round < ROUNDS; round++) {
    const distance = distanceFor(seen, at, aspect, fill)
    if (!best || distance < best.distance) {
      best = { distance, centre: [0, 1, 2].map(i => at[0] * right[i] + at[1] * up[i] + at[2] * toward[i]) as Point3 }
    }
    at[0] = balance(seen, 0, distance, at[2])
    at[1] = balance(seen, 1, distance, at[2])
  }
  return best as Framing
}

// Whether the camera was zoomed or moved sideways by hand since it was last placed (turning it
// doesn't count). A camera held by hand stays where it is when the scene's proportions change; one
// that wasn't follows the scene, so a spread never runs off the panel.
export function heldByHand(camera: { distance?: number; center?: number[] } | undefined, placed: Framing | null): boolean {
  if (!placed || camera?.distance === undefined) return false
  const slack = 0.01 * placed.distance
  const moved = (camera.center ?? placed.centre).some((part, i) => Math.abs(part - placed.centre[i]) > slack)
  return moved || Math.abs(camera.distance - placed.distance) > slack
}

// Whether the camera was turned since it was last placed at `angles`: by half a degree or more, so
// the last of a turn's glide doesn't count. A scene seen from a new side sits elsewhere on the
// panel, and the camera follows it there.
export function turnedSince(camera: Partial<CameraAngles> | undefined, angles: CameraAngles | null): boolean {
  if (!angles || camera?.alpha === undefined || camera.beta === undefined) return false
  return Math.abs(camera.alpha - angles.alpha) >= 0.5 || Math.abs(camera.beta - angles.beta) >= 0.5
}
