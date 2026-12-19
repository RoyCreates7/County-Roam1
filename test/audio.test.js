import test from 'node:test'
import assert from 'node:assert/strict'
import { engine } from '../src/controls.js'

test('engine waits for a gesture, responds to speed and throttle, then fades out', (t) => {
  const listeners = {}
  const levels = [],
    pitches = []
  const node = (param, events) => ({
    [param]: {
      setTargetAtTime(value) {
        events.push(value)
      },
    },
    connect() {},
    start() {},
  })
  globalThis.window = globalThis
  globalThis.addEventListener = (key, fn) => {
    listeners[key] = fn
  }
  globalThis.AudioContext = class {
    state = 'running'
    currentTime = 0
    createGain() {
      return node('gain', levels)
    }
    createOscillator() {
      return node('frequency', pitches)
    }
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.addEventListener
    delete globalThis.AudioContext
  })
  const update = engine()
  update({ speed: 0 }, 0)
  assert.equal(levels.length, 0)
  listeners.pointerup()
  update({ speed: 0 }, 0)
  update({ speed: 10 }, 1)
  update(null, 0)
  assert.ok(levels[0] > 0 && levels[1] > levels[0])
  assert.ok(pitches[1] > pitches[0])
  assert.equal(levels[2], 0)
})
