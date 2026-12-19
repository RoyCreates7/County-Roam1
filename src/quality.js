// Hysteresis keeps resolution stable around the target frame time.
export function qualityController(dpr) {
  const max = Math.min(dpr, 1.25)
  let scale = max,
    time = 0,
    frames = 0,
    headroom = 0,
    level = 0
  return {
    get ratio() {
      return scale
    },
    get level() {
      return level
    },
    measure(dt) {
      if (!(dt > 0 && dt <= 0.11)) return false
      time += dt
      frames++
      if (time < 1.2) return false
      const fps = frames / time
      frames = time = 0
      const old = level
      if (fps < 35) level = Math.min(4, level + (fps < 23 ? 2 : 1))
      headroom = fps > 52 ? headroom + 1 : 0
      if (headroom >= 5) {
        level = Math.max(0, level - 1)
        headroom = 0
      }
      scale = max * [1, 0.9, 0.8, 0.7, 0.6][level]
      return old !== level
    },
  }
}
