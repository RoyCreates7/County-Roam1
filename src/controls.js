import { clamp } from './art.js'
export function controls(interact, pause, wheel) {
  const keys = new Set(),
    state = { x: 0, y: 0, yaw: -0.49, pitch: 0.155, fast: false, last: 0 }
  const held = new Map()
  let stick,
    look,
    run = false,
    ox,
    oy,
    dx = 0,
    dy = 0,
    px,
    py
  const pad = document.querySelector('#pad')
  function action(k) {
    if (k === 'KeyQ') wheel()
    if (k === 'KeyF') state.fire = true
    if (k === 'KeyE') interact()
    if (k === 'Space') state.jump = true
    if (k === 'Sprint') {
      run = !run
      document.querySelector('#run').classList.toggle('active', run)
    }
    if (k === 'Escape') pause()
  }
  window.onkeydown = (e) => {
    if (
      document.querySelector('dialog[open]') &&
      !['Escape', 'KeyQ'].includes(e.code)
    )
      return
    if (e.code === 'Escape') e.preventDefault()
    keys.add(e.code)
    if (!e.repeat) action(e.code)
  }
  window.onkeyup = (e) => keys.delete(e.code)
  window.onpointerdown = (e) => {
    const id = e.pointerId,
      k = e.target.closest('button')?.dataset.key
    if (k) {
      held.set(id, k)
      action(k)
      return
    }
    if (e.target.closest('button,dialog')) return
    if (e.pointerType === 'touch' && e.clientX < innerWidth / 2) {
      stick = id
      ox = e.clientX
      oy = e.clientY
      pad.style.left = ox + 'px'
      pad.style.top = oy + 'px'
    } else {
      if (
        e.pointerType === 'mouse' &&
        e.button === 0 &&
        !document.getElementById('aim').hidden
      ) {
        held.set(id, 'KeyF')
        state.fire = true
      }
      look = id
      px = e.clientX
      py = e.clientY
    }
  }
  window.onpointermove = (e) => {
    if (e.pointerId === look) {
      state.yaw -= (e.clientX - px) * 0.005
      state.pitch = clamp(state.pitch + (e.clientY - py) * 0.004, -0.32, 1)
      state.last = performance.now()
      px = e.clientX
      py = e.clientY
    }
    if (e.pointerId === stick) {
      dx = (e.clientX - ox) / 48
      dy = (oy - e.clientY) / 48
      const len = Math.max(1, Math.hypot(dx, dy))
      dx /= len
      dy /= len
      pad.firstElementChild.style.transform =
        'translate(' + dx * 40 + 'px,' + -dy * 40 + 'px)'
    }
  }
  function end(id) {
    held.delete(id)
    if (id === stick) {
      stick = null
      dx = dy = 0
      pad.removeAttribute('style')
      pad.firstElementChild.removeAttribute('style')
    }
    if (id === look) look = null
  }
  window.onpointerup = window.onpointercancel = (e) => end(e.pointerId)
  window.onblur = () => {
    state.fire = false
    keys.clear()
    held.clear()
    end(stick)
    end(look)
  }
  for (let name of ['touchmove', 'gesturestart', 'contextmenu'])
    document.addEventListener(name, (e) => e.preventDefault(), {
      passive: false,
    })
  const down = (k) => Number(keys.has(k) || [...held.values()].includes(k))
  state.read = () => {
    state.x = dx || down('KeyD') - down('KeyA')
    state.y = dy || down('KeyW') - down('KeyS')
    state.fast = run || down('ShiftLeft')
    state.fire ||= !!down('KeyF')
    state.gas = down('KeyW')
    state.brake = down('KeyS')
    state.drift = down('Space') || !!(state.gas && state.brake)
  }
  return state
}
export function engine() {
  let ctx, osc, gain, siren, sirenGain
  function unlock() {
    if (!window.AudioContext) return
    if (!ctx) {
      ctx = new AudioContext()
      gain = ctx.createGain()
      gain.gain.value = 0
      gain.connect(ctx.destination)
      osc = ctx.createOscillator()
      osc.type = 'triangle'
      osc.connect(gain)
      osc.start()
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {})
  }
  addEventListener('pointerdown', unlock)
  addEventListener('keydown', unlock)
  // Touch activation on Safari can arrive on release.
  addEventListener('pointerup', unlock)
  function update(car, gas, volume = 0) {
    if (!ctx) return
    if (volume && !siren) {
      siren = ctx.createOscillator()
      sirenGain = ctx.createGain()
      sirenGain.gain.value = 0
      siren.connect(sirenGain)
      sirenGain.connect(ctx.destination)
      siren.start()
    }
    if (siren) {
      sirenGain.gain.setTargetAtTime(volume * 0.043, ctx.currentTime, 0.14)
      siren.frequency.setTargetAtTime(
        805 + 260 * Math.sin(ctx.currentTime * 5),
        ctx.currentTime,
        0.075,
      )
    }
    gain.gain.setTargetAtTime(
      car ? 0.075 + gas * 0.05 : 0,
      ctx.currentTime,
      0.1,
    )
    osc.frequency.setTargetAtTime(
      43 + Math.abs(car?.speed || 0) * 4 + gas * 19,
      ctx.currentTime,
      0.09,
    )
  }
  let foot
  update.step = () => {
    if (!ctx) return
    if (!foot) {
      foot = ctx.createBuffer(
        1,
        Math.floor(ctx.sampleRate * 0.13),
        ctx.sampleRate,
      )
      const a = foot.getChannelData(0)
      let low = 0
      for (let i = 0; i < a.length; i++) {
        const t = i / ctx.sampleRate
        low = 0.91 * low + 0.09 * (Math.random() - 0.5)
        a[i] = (0.5 * low + 0.046 * Math.sin(520 * t)) * Math.exp(-t * 32)
      }
    }
    const source = ctx.createBufferSource()
    source.buffer = foot
    source.playbackRate.value = 0.87 + Math.random() * 0.24
    source.connect(ctx.destination)
    source.start()
  }
  update.shot = (slot) => {
    if (!ctx) return
    const n = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * 0.16),
      ctx.sampleRate,
    )
    const a = n.getChannelData(0)
    for (let i = 0; i < a.length; i++)
      a[i] = (Math.random() - 0.5) * 0.65 * Math.exp((-i / a.length) * 6)
    const source = ctx.createBufferSource()
    source.buffer = n
    source.playbackRate.value = slot === 3 ? 0.68 : 1
    source.connect(ctx.destination)
    source.start()
  }
  return update
}
