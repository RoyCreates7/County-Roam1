import { test } from 'node:test'
import assert from 'node:assert/strict'
import { V, heading } from '../src/art.js'
import { approach, advance } from '../src/routes.js'

test('all boundary intersections lead back onto the county road grid', () => {
  for (let x = -96; x <= 96; x += 48)
    for (let z = -96; z <= 96; z += 48)
      for (let k = 0; k < 4; k++) {
        const dir = heading((k * Math.PI) / 2)
        const node = V(x, 0.6, z)
        const prev = node.clone().addScaledVector(dir, -48)
        if (Math.abs(prev.x) > 96.001 || Math.abs(prev.z) > 96.001) continue
        const start = node
          .clone()
          .addScaledVector(dir, -7)
          .add(V(-dir.z * 2, 0, dir.x * 2))
        const turn = approach(start, dir)
        let last = start
        for (let i = 0; i < 200 && turn.t < 1; i++) {
          const { position } = advance(turn, 0.1)
          assert.ok(position.distanceTo(last) < 0.11)
          assert.ok(
            Math.max(Math.abs(position.x), Math.abs(position.z)) <= 98.001,
          )
          last = position
        }
        assert.equal(turn.t, 1)
      }
})
test('patrol takes the lane toward a reported incident', () => {
  const turn = approach(V(2, 0.6, 7), V(0, 0, -1), V(42, 0, 1))
  assert.deepEqual(turn.end.toArray(), [7, 0.6, 2])
})
import { lanes, laneAt, sample } from '../src/county.js'
test('coastal lanes connect at the stop lines and remain continuous for a full circuit', () => {
  for (const lane of lanes) {
    let prev = sample(lane, 0).p
    for (let d = 0.5; d < lane.length; d += 0.5) {
      const { p } = sample(lane, d)
      assert.ok(p.distanceTo(prev) < 0.55)
      prev = p
    }
    const { p, f } = sample(lane, lane.length)
    for (const next of lanes) {
      const turn = approach(p, f, next.start)
      assert.ok(turn)
      assert.ok(laneAt(turn.end))
    }
  }
})
