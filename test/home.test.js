import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { starterHome } from '../src/home.js'
import { roads } from '../src/county.js'
await R.init()
test('Banyan Lane meets the driveways and stays clear of house lots', () => {
  const street = roads[0].filter(({ p }) => p.z < -156 && p.x > 67 && p.x < 149)
  assert.ok(street.length > 29)
  for (const { p, width } of street) {
    assert.ok(Math.abs(p.z + 163) < 0.05)
    assert.ok(width < 4.3)
  }
})
test('home door clears the passage, stays open around a player, and blocks again when closed', (t) => {
  const sim = new R.World({ x: 0, y: -9.81, z: 0 })
  t.after(() => sim.free())
  const s = {
    scene: new T.Scene(),
    roomLight: new T.PointLight(),
    block() {},
    pole() {},
    put() {},
  }
  function solid(x, y, z, w, h, d) {
    return sim.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z),
    )
  }
  const door = starterHome(s, solid, 0, 0)
  const step = (z) => {
    for (let i = 0; i < 40; i++) {
      door.update(1 / 60, new T.Vector3(0, 0, z))
      sim.step()
    }
  }
  const clear = () =>
    !sim.castRay(
      new R.Ray({ x: 0, y: 1.5, z: 1 }, { x: 0, y: 0, z: -1 }),
      2,
      true,
    )
  step(2)
  assert.equal(clear(), false)
  step(0.9)
  assert.equal(clear(), true)
  door.open = false
  step(0.1)
  assert.equal(clear(), true)
  step(-3)
  assert.ok(s.roomLight.intensity > 0)
  door.open = false
  step(-2)
  assert.equal(clear(), false)
})
