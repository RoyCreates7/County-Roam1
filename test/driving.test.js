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

// A previous hinge offset projected the side glass out over the hood.
for (const [type, name] of models.entries())
  test(name + ' closed glass meets the roof and stays within the cabin', () => {
    const sim = new R.World({ x: 0, y: -9.81, z: 0 })
    const { g, driver } = vehicle(
      new T.Scene(),
      sim,
      R,
      type,
      0,
      0,
      0,
      0xff4220,
      true,
    )
    g.updateMatrixWorld(true)
    assert.ok(driver.visible)
    const panes = []
    g.traverse((m) => {
      if (!m.isMesh || !m.material.transparent || m.material.map) return
      const points = (
        m.geometry.index ? m.geometry.toNonIndexed() : m.geometry
      ).getAttribute('position')
      for (let i = 0; i < points.count; i++)
        panes.push(
          new T.Vector3()
            .fromBufferAttribute(points, i)
            .applyMatrix4(m.matrixWorld),
        )
    })
    assert.equal(panes.length, 36)
    for (const point of panes) {
      assert.ok(Math.abs(point.x) < 0.93 && point.z >= -1.31 && point.z < 1.95)
      assert.ok(panes.filter((p) => p.distanceTo(point) < 0.001).length >= 2)
    }
    const bottom = panes.filter((p) => p.y < 0.4)
    const upper = panes.filter((p) => p.y > 0.4)
    assert.ok(
      Math.min(...upper.map((p) => p.z)) > Math.min(...bottom.map((p) => p.z)),
    )
    assert.ok(
      Math.max(...upper.map((p) => p.z)) < Math.max(...bottom.map((p) => p.z)),
    )
    sim.free()
  })
