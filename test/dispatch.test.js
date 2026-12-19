import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dispatchState } from '../src/dispatch.js'
import { V } from '../src/art.js'
test('a civilian call records a snapshot and police lose track behind cover', () => {
  const ai = {},
    radio = dispatchState(ai),
    p = V(4, 0, 7)
  radio.call(2, p, null, 0.7)
  p.x = 33
  radio.update(0.5, p, null, false)
  assert.equal(ai.alert, 0)
  radio.update(0.3, p, null, false)
  assert.equal(ai.lastKnown.x, 4)
  radio.update(1, p, null, true)
  p.x = 100
  radio.update(2, p, null, false)
  assert.equal(ai.lastKnown.x, 33)
  assert.match(radio.status, /Search/)
})
test('changing cars only accelerates escape when unseen', () => {
  const p = V(),
    car = {},
    next = {}
  for (const visible of [true, false]) {
    const ai = {},
      radio = dispatchState(ai)
    radio.call(1, p, car, 0)
    if (visible) radio.update(0.1, p, next, true)
    for (let i = 0; i < 8; i++) radio.update(1, p, next, false)
    assert.equal(ai.alert, visible ? 1 : 0)
  }
})
