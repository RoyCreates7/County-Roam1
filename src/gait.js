import clips from './stride.json' with { type: 'json' }

export function sampleStride(phase, speed, out) {
  const mix = Math.min(1, Math.max(0, (speed - 2) / 2.6))
  for (let c = 0; c < 2; c++) {
    const clip = clips[c],
      cursor = (phase % 1) * clip.length,
      i = Math.floor(cursor)
    const a = clip[i],
      b = clip[(i + 1) % clip.length]
    for (let k = 0; k < 12; k++) {
      const v = a[k] + (b[k] - a[k]) * (cursor - i)
      out[k] = c ? out[k] + (v - out[k]) * mix : v
    }
  }
}
