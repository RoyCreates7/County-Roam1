import * as T from 'three'
import { standard, seeded, flat, canvasTexture } from './art.js'
export function vegetation(s) {
  const rng = seeded(98721)
  // Compose a dense branch atlas once, preserving small leaves at lower mip levels.
  const cluster = canvasTexture(512, 512, () => {})
  const paint = (image) => {
    const ctx = cluster.image.getContext('2d'),
      r = seeded(199)
    for (let i = 0; i < 74; i++) {
      ctx.save()
      const a = r() * 6.28,
        d = Math.sqrt(r()) * 140
      ctx.translate(256 + d * Math.cos(a), 255 + d * Math.sin(a))
      ctx.rotate(a + 1.57 + r() * 0.9)
      const h = 118 + r() * 147
      ctx.drawImage(
        image,
        i % 2 ? 12 : 415,
        10,
        359,
        970,
        -h * 0.21,
        -h * 0.5,
        h * 0.42,
        h,
      )
      ctx.restore()
    }
    cluster.needsUpdate = true
  }
  new T.ImageLoader().load(
    import.meta.env.BASE_URL + 'media/leaves.webp',
    paint,
  )
  const leaves = standard(0xffffff, {
    side: T.DoubleSide,
    alphaTest: 0.37,
    map: cluster,
    vertexColors: true,
  })
  const g = new T.BufferGeometry(),
    verts = [],
    uv = [],
    colors = [],
    indices = []
  // Distribute cut-out stems in rings. Lower layers receive less sky light.
  for (let k = 0; k < 13; k++) {
    const a = k * 2.39996,
      t = k / 13,
      r = 0.24 * Math.sin(t * Math.PI),
      height = t * 0.57 - 0.1
    const u = 0
    for (let j = 0; j < 4; j++) {
      const high = j >= 2
      const d = r + (high ? 0.165 : 0)
      const w = (j % 2 ? 1 : -1) * 0.39
      verts.push(
        Math.cos(a) * d - Math.sin(a) * w,
        height + (high ? 0.71 : 0) + w * Math.sin(a) * 0.54,
        Math.sin(a) * d + Math.cos(a) * w,
      )
      uv.push(u + (j % 2), high ? 0.99 : 0.04)
      const c = 0.75 + 0.7 * t + (high ? 0.78 : 0)
      colors.push(c, c, c)
    }
    const i = k * 4
    indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2)
  }
  for (const [key, data, size] of [
    ['position', verts, 3],
    ['uv', uv, 2],
    ['color', colors, 3],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, size))
  g.setIndex(indices)
  g.computeVertexNormals()
  const shadow = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    opacity: 0.56,
    map: canvasTexture(64, 64, (c) => {
      const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32)
      gradient.addColorStop(0, '#0b0804')
      gradient.addColorStop(1, 'rgba(10,5,2,0)')
      c.fillStyle = gradient
      c.fillRect(0, 0, 64, 64)
    }),
  })
  const grass = standard(0xffffff, {
    side: T.DoubleSide,
    alphaTest: 0.5,
    map: canvasTexture(192, 64, (c) => {
      for (let i = 0; i < 245; i++) {
        const x = rng() * 192
        c.fillStyle =
          'hsl(' + (48 + rng() * 33) + ',32%,' + (22 + rng() * 34) + '%)'
        c.beginPath()
        c.moveTo(x, 64)
        c.lineTo(x + 3, 64)
        c.lineTo(x + rng() * 27 - 13, rng() * 53)
        c.fill()
      }
    }),
  })
  grass.userData.detail = true
  function contact(x, z, y, w, d) {
    s.put(flat, 0xffffff, x, y, z, w, d, 1, 0, shadow, false, -Math.PI / 2)
  }
  function shrub(x, z, h, y = 0.1, tint = 0xffffff) {
    s.put(
      g,
      tint === 0xe94861 ? 0xff7885 : 0xffffff,
      x,
      y,
      z,
      h * 1.26,
      h,
      h * 1.26,
      rng() * 6,
      leaves,
    )
    if (y < 1) contact(x, z, y + 0.012, h * 2, h * 1.7)
  }
  function verge(x, z, yaw) {
    for (let i = 0; i < 3; i++)
      s.put(
        flat,
        0xfbf2e2,
        x,
        -0.045 + 0.15,
        z,
        2.65,
        0.35 + rng() * 0.26,
        1,
        yaw + 1.57 + i * 0.3,
        grass,
        false,
      )
  }
  return { shrub, verge, contact }
}
