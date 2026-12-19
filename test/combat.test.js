import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { combat } from '../src/combat.js'

await R.init()
test('cover stops shots, player health stays separate, and escape clears the alert', (t) => {
  const panel = {
    style: {},
    classList: { toggle() {}, remove() {} },
    querySelectorAll: () => [],
    querySelector: () => panel,
    firstElementChild: { style: {} },
  }
  globalThis.document = { getElementById: () => panel }
  const scene = new T.Scene()
  const sim = new R.World({ x: 0, y: -9.81, z: 0 })
  t.after(() => {
    sim.free()
    delete globalThis.document
  })
  const camera = new T.PerspectiveCamera()
  camera.position.set(0, 1.2, 2)
  const npc = { hp: 100, g: new T.Group() }
  npc.g.position.z = -6
  const actor = new T.Group()
  actor.aim = () => {}
  actor.gun = new T.Group()
  const hero = { actor }
  const input = { yaw: 0, pitch: 0 }
  const ai = { people: [npc], cars: [] }
  const game = combat(scene, sim, R, hero, ai, camera, input, () => {})
  const wall = sim.createCollider(
    R.ColliderDesc.cuboid(2, 2, 0.2).setTranslation(0, 1, -3),
  )
  const tick = (n = 1) => {
    for (let i = 0; i < n; i++) game.tick(1 / 60, actor.position, null, null)
  }
  sim.step()
  game.equip(1)
  input.fire = true
  tick()
  assert.equal(npc.hp, 100)
  sim.removeCollider(wall, true)
  sim.step()
  tick(24)
  input.fire = true
  tick()
  assert.equal(npc.hp, 55)
  assert.equal(hero.hp, 100)
  game.equip(2)
  tick(24)
  input.fire = true
  tick()
  assert.equal(npc.hp, 25)
  game.equip(3)
  tick(24)
  input.fire = true
  tick()
  assert.equal(npc.hp, 0)
  assert.ok(game.stars >= 2)
  tick(2000)
  assert.equal(game.stars, 0)
  assert.equal(ai.alert, 0)
})
