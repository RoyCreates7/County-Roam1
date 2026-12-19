import { V, heading, random } from './art.js'

// Match lane centres at the edges of a junction. The control point is where
// the two lane tangents intersect, so cars enter and leave without snapping.
export function approach(position, forward, target = null) {
  forward = V(Math.round(forward.x), 0, Math.round(forward.z))
  const right = V(-forward.z, 0, forward.x)
  const node = position
    .clone()
    .addScaledVector(forward, 7)
    .addScaledVector(right, -2)
  const x = Math.round(node.x / 48) * 48,
    z = Math.round(node.z / 48) * 48
  if (Math.hypot(node.x - x, node.z - z) > 0.16) return null
  const centre = V(x, position.y, z)
  let best = -Infinity,
    exit
  for (const dir of [forward, right, right.clone().negate()]) {
    const next = centre.clone().addScaledVector(dir, 48)
    if (Math.max(Math.abs(next.x), Math.abs(next.z)) > 96) continue
    const score = target
      ? -next.distanceTo(target)
      : random() + (dir === forward ? 0.39 : 0)
    if (score > best) {
      best = score
      exit = dir
    }
  }
  const end = centre
    .clone()
    .addScaledVector(exit, 7)
    .add(V(-exit.z * 2, 0, exit.x * 2))
  const start = centre
    .clone()
    .addScaledVector(forward, -7)
    .addScaledVector(right, 2)
  const length = exit === forward ? 7 : end.clone().sub(start).dot(forward)
  return {
    start,
    control: start.clone().addScaledVector(forward, length),
    end,
    t: 0,
  }
}
export function advance(turn, distance) {
  const { start, control, end } = turn
  const tangent = control
    .clone()
    .sub(start)
    .lerp(end.clone().sub(control), turn.t)
  turn.t = Math.min(1, turn.t + distance / (2 * tangent.length()))
  const a = start.clone().lerp(control, turn.t),
    b = control.clone().lerp(end, turn.t)
  const yaw = Math.atan2(a.x - b.x, a.z - b.z)
  return {
    position: a.lerp(b, turn.t),
    rotation: { x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) },
  }
}
