import { CatmullRomCurve3 } from 'three'
import { V } from './art.js'
const paths = [
  [
    [0, -7],
    [0, -29],
    [0, -46],
    [10, -78],
    [33, -125],
    [48, -156],
    [57, -163],
    [68, -163],
    [84, -163],
    [115, -163],
    [147, -163],
    [158, -163],
    [171, -158],
    [180, -141],
    [165, -99],
    [114, -38],
    [75, -6],
    [44, 0],
    [24, 0],
    [7, 0],
  ],
  [
    [0, 7],
    [0, 28],
    [0, 45],
    [-18, 88],
    [-68, 111],
    [-128, 145],
    [-184, 113],
    [-176, 60],
    [-110, 15],
    [-55, 0],
    [-25, 0],
    [-7, 0],
  ],
]
export const roads = paths.map((list) => {
  const curve = new CatmullRomCurve3(list.map(([x, z]) => V(x, 0, z)))
  return curve
    .getSpacedPoints(Math.ceil(curve.getLength() / 2.6))
    .map((p, i, all) => {
      const f = all[Math.min(i + 1, all.length - 1)]
        .clone()
        .sub(all[Math.max(0, i - 1)])
        .normalize()
      return {
        p,
        f,
        n: V(-f.z, 0, f.x),
        width: 4.15 + 1.85 * Math.min(1, Math.max(0, (58 - p.length()) / 17)),
      }
    })
})
export const lanes = roads.flatMap((road) =>
  [1, -1].map((sign) => {
    const points = road.map(({ p, n }) =>
      p.clone().addScaledVector(n, sign * 2),
    )
    if (sign < 0) points.reverse()
    const curve = new CatmullRomCurve3(points)
    curve.arcLengthDivisions = 800
    return {
      curve,
      length: curve.getLength(),
      start: points[0],
      end: points.at(-1),
    }
  }),
)
export function laneAt(endpoint) {
  return lanes.find(
    (l) => Math.hypot(l.start.x - endpoint.x, l.start.z - endpoint.z) < 0.2,
  )
}
export function sample(lane, d) {
  const t = Math.min(1, d / lane.length)
  const p = lane.curve.getPointAt(t),
    f = lane.curve.getTangentAt(t)
  p.y = 0.61
  return { p, f, yaw: Math.atan2(-f.x, -f.z) }
}
export const islands = [
  [0, 0, 64, 63],
  [113, -144, 97, 85],
  [-124, 90, 81, 68],
  [164, 29, 33, 19],
  [-78, -96, 44, 22],
]
export function radius(a) {
  return (
    1 +
    0.045 * Math.cos(7 * a) +
    0.03 * Math.sin(5 * a) +
    0.016 * Math.sin(19 * a)
  )
}
export function inland({ x, z }, margin = 0) {
  return islands.some(([u, v, w, h]) => {
    const a = (x - u) / w,
      b = (z - v) / h
    return Math.hypot(a, b) < radius(Math.atan2(b, a)) - margin / Math.min(w, h)
  })
}
