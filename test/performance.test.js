import test from 'node:test'
import assert from 'node:assert/strict'
import { qualityController } from '../src/quality.js'
import { sampleStride } from '../src/gait.js'
test('quality backs off under sustained load and only restores after steady headroom', () => {
  const q = qualityController(3)
  assert.equal(q.ratio, 1.25)
  for (let i = 0; i < 60; i++) q.measure(1 / 20)
  assert.equal(q.level, 4)
  for (let i = 0; i < 300; i++) q.measure(1 / 40)
  assert.equal(q.level, 4)
  for (let i = 0; i < 1800; i++) q.measure(1 / 60)
  assert.equal(q.level, 0)
})
test('walking and running loops are continuous at wrap', () => {
  for (const v of [1, 2.1, 3, 6.35]) {
    const a = [],
      b = []
    sampleStride(0.999999, v, a)
    sampleStride(0, v, b)
    assert.equal(a.length, 12)
    a.forEach((x, i) => assert.ok(Math.abs(x - b[i]) < 0.001))
  }
})

import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
test('each shipped car has a movable door, glazing, body, headlights and brakes', async () => {
  for (let i = 0; i < 3; i++) {
    const file = await readFile(
      new URL('../public/media/car' + i + '.glb', import.meta.url),
    )
    const { scene } = await new GLTFLoader().parseAsync(
      Uint8Array.from(file).buffer,
      '',
    )
    const hinge = scene.getObjectByName('hinge')
    assert.deepEqual(hinge.children.map((m) => m.material.name).sort(), [
      'glass',
      'paint',
    ])
    const panels = new Set()
    scene.traverse((m) => {
      if (m.isMesh) {
        panels.add(m.material.name)
        m.geometry.computeBoundingSphere()
        assert.ok(Number.isFinite(m.geometry.boundingSphere.radius))
      }
    })
    for (const key of ['paint', 'glass', 'brake', 'light', 'dark', 'chrome'])
      assert.ok(panels.has(key))
  }
})
