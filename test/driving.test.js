import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { vehicle, models } from '../src/vehicle.js'

// Only the label and contact shadow need a canvas. Exercise the actual WASM simulation.
globalThis.document = {
  createElement: () => ({
    getContext: () => ({
      createRadialGradient: () => ({ addColorStop() {} }),
      fillRect() {},
      strokeRect() {},
      fillText() {},
    }),
  }),
}
await R.init()
for (const [type, name] of models.entries())
  test(name + ' suspension, forward, steer, brake and reverse', () => {
    const sim = new R.World({ x: 0, y: -9.81, z: 0 })
    sim.createCollider(
      R.ColliderDesc.cuboid(200, 1, 200).setTranslation(0, -1, 0),
    )
    const car = vehicle(new T.Scene(), sim, R, type, 0, 0, 0, 0xff4220)
    function run(n, gas, x = 0, brake = 0) {
      for (let i = 0; i < n; i++) {
        car.drive(1 / 60, { gas, x, brake })
        sim.step()
        car.sync(1 / 60, false)
      }
    }
    run(65, 0)
    assert.ok(car.g.position.y > 0.52 && car.g.position.y < 0.67)
    for (let j = 0; j < 4; j++) assert.ok(car.controller.wheelIsInContact(j))
    run(110, 1)
    assert.ok(car.speed > 7 && car.g.position.z < -6)
    run(32, 1, 1)
    assert.ok(car.yaw < -0.1 && car.g.position.x > 0.15)
    const speed = car.speed
    run(15, 0, 0, 1)
    assert.ok(car.speed < speed)
    run(140, 0, 0, 1)
    assert.ok(car.speed < -2)
    sim.free()
  })
