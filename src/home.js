import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { V, damp, mesh, box, standard, ball } from './art.js'

// The starter home uses the same street coordinates and physics world as its porch.
export function starterHome(s, solid, x, z) {
  const wood = 0x855538,
    linen = 0xe1d5bf,
    ink = 0x292e30,
    teal = 0x34514f
  function piece(c, u, y, v, w, h, d, collide = false, m = s.plain) {
    s.block(c, x + u, y, z + v, w, h, d, 0, m)
    if (collide) solid(x + u, y, z + v, w, h, d)
  }
  const b = piece
  b(0xffe6cb, 0, 0.097, -4.4, 11.8, 0.22, 8.8, true, s.wood)
  b(linen, 0, 3, -4.4, 11.8, 0.2, 8.8, true)
  b(0xf6ebd1, 0, 1.55, -8.72, 11.8, 3.1, 0.18, true, s.plaster)
  for (const j of [-1, 1]) {
    b(linen, j * 5.81, 1.55, -4.4, 0.18, 3.1, 8.8, true, s.plaster)
    b(0xefe0c4, j * 3.31, 1.55, -0.09, 5.18, 3.1, 0.18, true)
    b(linen, j * 0.76, 1.38, 0.067, 0.13, 2.46, 0.14)
    b(wood, j * 5.69, 0.28, -4.4, 0.075, 0.15, 8.55)
    b(wood, j * 3.28, 0.28, -0.21, 5.05, 0.15, 0.07)
    b(0xede5d7, j * 5.67, 2.83, -4.4, 0.12, 0.13, 8.6)
  }
  b(linen, 0, 2.79, -0.032, 1.55, 0.68, 0.24, true)
  b(0x745137, 0, 0.22, -0.63, 1.24, 0.025, 0.74)
  // Soft furnishings share bevels and a single material.
  const cushion = new RoundedBoxGeometry(1, 1, 1, 2, 0.18)
  function soft(c, u, y, v, w, h, d, collide = false) {
    s.put(cushion, c, x + u, y, z + v, w, h, d)
    if (collide) solid(x + u, y, z + v, w, h, d)
  }
  // Slatted media unit, framed wall art and seating.
  b(0x9d5642, -2.93, 0.224, -3.72, 4.35, 0.023, 3.98)
  for (const j of [-1, 1]) {
    b(0xe4b487, -2.93, 0.239, -3.72 + j * 1.73, 4.1, 0.01, 0.074)
    b(0xe4b487, -2.93 + j * 1.99, 0.239, -3.72, 0.071, 0.01, 3.46)
  }
  b(wood, -5.16, 0.53, -3.74, 0.78, 0.59, 3.21, true)
  b(ink, -5.37, 1.51, -3.74, 0.13, 1.28, 2.43)
  b(0x172333, -5.286, 1.51, -3.74, 0.046, 1.19, 2.34, false, s.window)
  for (let n = 0; n < 30; n++)
    b(0x533927, -4.76, 0.54, -5.2 + n * 0.1, 0.038, 0.48, 0.034)
  soft(0x3d5859, -1.46, 0.51, -3.75, 1.04, 0.58, 3.12, true)
  soft(teal, -1.02, 0.95, -3.75, 0.23, 0.68, 3.05, true)
  for (let i = -1; i < 2; i++) {
    soft(0x66817b, -1.54, 0.83, -3.75 + i * 0.98, 0.77, 0.18, 0.94)
    soft(
      i ? 0xdca666 : 0xabb498,
      -1.29,
      1.11,
      -3.75 + i * 0.93,
      0.24,
      0.54,
      0.6,
    )
  }
  b(wood, -3.14, 0.646, -3.8, 1.07, 0.094, 1.85, true, s.wood)
  for (const j of [-1, 1])
    for (const k of [-1, 1])
      b(ink, -3.14 + j * 0.4, 0.426, -3.8 + k * 0.79, 0.066, 0.42, 0.066)
  b(linen, -3.07, 0.726, -3.45, 0.3, 0.06, 0.44)
  s.pole(0x3c5956, x - 3.2, 0.788, z - 4.11, 0.125, 0.19)
  // Kitchen, breakfast bar and stools.
  b(0x334848, 2.18, 0.66, -8.17, 5.92, 0.94, 0.88, true)
  b(linen, 2.18, 1.16, -8.17, 6.04, 0.08, 0.94)
  for (let i = 0; i < 8; i++) {
    const u = -0.38 + i * 0.73
    b(0x43615b, u, 2.39, -8.134, 0.604, 0.792, 0.048)
    b(teal, u, 2.39, -8.38, 0.711, 0.93, 0.46)
    b(0x597670, u, 0.68, -7.71, 0.692, 0.78, 0.053)
    for (const h of [0.85, 2.19])
      b(0xd9bc81, u + 0.22, h, h > 1 ? -8.12 : -7.66, 0.038, 0.146, 0.033)
  }
  // Backsplash, cooker hood, sink and counter clutter.
  for (let k = 0; k < 5; k++)
    for (let j = 0; j < 20; j++)
      b(
        [0xe3ded1, 0xc0cec3, 0xd3dbcf][(j + 3 * k) % 3],
        -0.62 + 0.296 * j,
        1.278 + k * 0.134,
        -8.607,
        0.29,
        0.128,
        0.042,
      )
  b(ink, 2.2, 1.76, -8.238, 1.37, 0.18, 0.77, false, s.steel)
  b(0xb9a575, 2.2, 1.682, -7.86, 1.27, 0.024, 0.04)
  b(0x3a3b38, 4.31, 1.211, -8.09, 1.04, 0.025, 0.55, false, s.steel)
  s.pole(ink, x + 4.32, 1.414, z - 8.41, 0.045, 0.42)
  b(ink, 4.32, 1.614, -8.28, 0.047, 0.048, 0.29)
  for (let i = 0; i < 3; i++) {
    s.pole(
      [0x354832, 0xece2c9, 0x694024][i],
      x - 0.36 + i * 0.205,
      1.35,
      z - 8.15,
      0.16,
      0.31,
    )
    s.pole(wood, x - 0.36 + i * 0.205, 1.52, z - 8.15, 0.166, 0.041)
  }
  s.pole(linen, x + 2.75, 1.27, z - 5.63, 0.51, 0.095)
  for (let i = 0; i < 7; i++) {
    const angle = i * 1.047
    s.put(
      ball,
      i % 2 ? 0xcc6a18 : 0x92a245,
      x + 2.75 + 0.14 * Math.cos(angle),
      i === 6 ? 1.422 : 1.343,
      z - 5.63 + 0.14 * Math.sin(angle),
      0.14,
      0.14,
      0.14,
    )
  }
  b(ink, 2.23, 1.213, -8.11, 1.14, 0.032, 0.6)
  b(0x96989a, -1.54, 1.33, -8.01, 1.31, 2.26, 1.18, true, s.steel)
  b(ink, -1.55, 1.72, -7.406, 1.31, 0.027, 0.038)
  b(ink, -2.03, 1.23, -7.37, 0.055, 0.75, 0.069)
  b(wood, 2.4, 0.68, -5.73, 3.2, 0.94, 0.94, true, s.wood)
  b(linen, 2.4, 1.18, -5.73, 3.47, 0.095, 1.18)
  for (let i = 0; i < 3; i++) {
    const u = 1.23 + i * 1.13
    s.pole(ink, x + u, 0.57, z - 4.75, 0.1, 0.75)
    s.pole(ink, x + u, 0.242, z - 4.75, 0.42, 0.06)
    solid(x + u, 0.601, z - 4.75, 0.41, 0.79, 0.41)
    s.pole(wood, x + u, 0.926, z - 4.75, 0.48, 0.129)
    s.pole(ink, x + u, 2.63, z - 5.73, 0.023, 0.54)
    s.put(ball, 0xffd499, x + u, 2.29, z - 5.73, 0.36, 0.29, 0.36, 0, s.bulbs)
  }
  for (let i = 0; i < 3; i++) {
    const u = -4.66 + i * 1.16
    b(wood, u, 1.82, -8.59, 1.06, 1.52, 0.066)
    b([0x639499, 0xce8b61, 0xd8caba][i], u, 1.82, -8.54, 0.95, 1.4, 0.05)
    s.put(ball, 0xefd797, x + u, 2.02, z - 8.505, 0.47, 0.47, 0.035)
    b(teal, u, 1.42, -8.485, 0.94, 0.49, 0.04)
  }
  for (const j of [-1, 1]) {
    b(wood, 5.62, 1.38, -3.6 + j * 1.96, 0.14, 2.3, 0.11)
    b(linen, 5.66, 1.44, -3.6 + j * 1.94, 0.14, 1.91, 0.56)
    for (let i = 0; i < 10; i++)
      b(0xb6a897, 5.58, 1.43, -3.6 + j * 1.72 + i * 0.046, 0.066, 1.86, 0.02)
  }
  b(0x8aacae, 5.69, 1.41, -3.6, 0.08, 1.89, 3.2, false, s.window)
  b(wood, 5.59, 1.41, -3.6, 0.1, 1.99, 0.05)
  b(linen, 5.54, 0.46, -3.6, 0.35, 0.08, 3.54)
  const pivot = new T.Group()
  s.scene.add(pivot)
  pivot.position.set(x - 0.72, 0, z)
  mesh(pivot, box, standard(teal), 0.72, 1.342, 0, 1.44, 2.275, 0.093)
  for (const j of [-1, 1])
    for (const h of [0.78, 1.83])
      mesh(
        pivot,
        box,
        standard(h > 1 ? 0x243942 : 0x263e38),
        0.72 + j * 0.29,
        h,
        0,
        0.48,
        0.81,
        0.12,
      )
  mesh(pivot, ball, standard(0xd4ae6b), 1.258, 1.23, 0, 0.115, 0.116, 0.233)
  const panel = solid(x, 1.34, z, 1.44, 2.28, 0.1)
  return {
    pos: V(x, 0.2, z),
    name: 'Banyan House',
    open: false,
    update(dt, p) {
      if (Math.abs(p.x - x) < 0.99 && Math.abs(p.z - z) < 1.12) this.open = true
      pivot.rotation.y = damp(
        pivot.rotation.y,
        this.open ? Math.PI / 2 : 0,
        8,
        dt,
      )
      panel.setEnabled(pivot.rotation.y < 1.23)
      if (Math.abs(p.x - x) < 5.8 && p.z < z + 0.12 && p.z > z - 8.8) {
        s.roomLight.position.set(x, 2.71, z - 4.53)
        s.roomLight.color.set(0xffdcab)
        s.roomLight.intensity = 26
      }
    },
  }
}
