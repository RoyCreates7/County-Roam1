import { PointLight } from 'three'
import { box, mesh, standard, V, damp } from './art'
export function interiors(scene, s, solid) {
  const light = new PointLight(0xffecd3, 0, 8, 1.4)
  scene.add(light)
  s.roomLight = light
  const fixtures = standard(0xffffff, {
    emissive: 0xfff7e5,
    emissiveIntensity: 2,
  })
  return [
    [-18, 17, 'PALM MART', 0xeb7048],
    [30, 17, 'KEYS AUTO', 0x389999],
    [18, -18, 'BAY HOUSE', 0xf6b258],
  ].map(([x, z, name, c], i) => {
    const f = z - 5,
      W = 0xffefce
    function b(col, u, y, v, w, h, d, collide = true) {
      s.block(col, x + u, y, z + v, w, h, d, 0, col === c ? s.plaster : s.plain)
      if (collide) solid(x + u, y, z + v, w, h, d)
    }
    for (let j of [-1, 1]) {
      b(c, j * 5.5, 2, 0, 0.24, 4, 10)
      b(c, j * 3.4, 2, -5, 4.4, 4, 0.22)
      b(0x255064, j * 3.4, 1.8, -5.13, 3.6, 2, 0.06, false)
      b(W, j * 3.4, 1.8, -5.19, 0.09, 2, 0.08, false)
    }
    b(c, 0, 2, 5, 11, 4, 0.25)
    if (i === 2) {
      for (const j of [-1, 1]) {
        s.block(
          0xfff5ec,
          x,
          4.83,
          z + j * 2.64,
          12,
          0.22,
          5.68,
          0,
          s.roof,
          true,
          j * 0.286,
        )
        b(W, j * 4.81, 1.53, 6.32, 0.18, 3.04, 0.18, false)
        b(W, j * 4.81, 1.56, 5.14, 0.36, 3.14, 0.13, false)
        b(W, j * 3.03, 1.81, 5.18, 2.12, 2.14, 0.12, false)
        s.block(
          0x476273,
          x + j * 3.03,
          1.81,
          z + 5.27,
          1.92,
          1.97,
          0.09,
          0,
          s.window,
        )
        b(W, j * 3.03, 1.81, 5.33, 0.06, 2, 0.06, false)
        b(W, j * 3.03, 1.81, 5.33, 2, 0.06, 0.06, false)
        for (const side of [-1, 1])
          for (let k = 0; k < 11; k++)
            b(
              0x295956,
              j * 3.03 + side * 1.29,
              0.88 + k * 0.18,
              5.23,
              0.44,
              0.15,
              0.14,
              false,
            )
        b(W, j * 2.95, 0.9, 6.3, 3.7, 0.08, 0.11, false)
        for (let k = 0; k < 12; k++)
          b(W, j * (1.16 + k * 0.32), 0.48, 6.3, 0.048, 0.81, 0.048, false)
      }
      b(0x265651, 0, 1.34, 5.19, 1.42, 2.57, 0.18, false)
      b(W, 0, 3.19, 5.72, 10.55, 0.23, 1.95, false)
      b(0xb1a690, 0, 0.14, 5.78, 10, 0.16, 1.59)
      solid(x, 1, z + 6.31, 9.8, 2, 0.12)
    }
    b(W, 0, 4, 0, 11.6, 0.3, 10.6)
    b(c, 0, 3.5, -5, 2.4, 1, 0.24)
    s.block(
      i === 2 ? 0xffecd1 : 0xffffff,
      x,
      0.09,
      z,
      11,
      0.04,
      10,
      0,
      i === 2 ? s.wood : s.paving,
      false,
    )
    for (const j of [-1, 1]) {
      for (const k of [-3, 0, 3]) {
        b(0x424344, j * 2.45, 3.76, k, 0.42, 0.12, 2.5, false)
        for (const off of [-0.1, 0.1])
          s.block(
            0xffffff,
            x + j * 2.45 + off,
            3.688,
            z + k,
            0.08,
            0.045,
            2.34,
            0,
            fixtures,
            false,
          )
      }
      for (let k = -3; k <= 3; k += 3) {
        b(W, j * 5.64, 1.99, k, 0.09, 1.93, 2.27, false)
        s.block(0x334855, x + j * 5.7, 2, z + k, 0.07, 1.71, 2.07, 0, s.window)
        b(W, j * 5.76, 2, k, 0.07, 1.72, 0.066, false)
        b(W, j * 5.76, 3, k, 0.52, 0.08, 2.6, false)
      }
    }
    s.label(name, x, 3.48, f - 0.17, 8, 0.92, Math.PI, '#125365')
    b(W, 0, 2.91, -5.6, 11.4, 0.15, 1.6, false)
    if (!i) {
      for (let k = -5; k <= 5; k++) {
        b(0x959590, k, 3.842, 0, 0.023, 0.023, 10, false)
        b(0x959590, 0, 3.842, k, 11, 0.023, 0.023, false)
      }
      for (const j of [-1, 1]) {
        b(0x127364, j * 5.35, 3.1, 0, 0.08, 0.43, 10, false)
        b(0xcf4130, j * 5.35, 2.79, 0, 0.08, 0.13, 10, false)
      }
      b(0x127364, 0, 3.1, 4.84, 10.7, 0.43, 0.06, false)
      b(0xce3f31, 0, 2.79, 4.84, 10.7, 0.13, 0.06, false)
      for (let j = -3; j <= 3; j++) {
        const u = j * 1.43
        b(0x1f3038, u, 1.4, 4.42, 1.4, 2.55, 0.86)
        s.label(
          ['COLD BREW', 'CITRUS', 'SODA', 'FRESH', 'DAIRY', 'WATER', 'ICE'][
            j + 3
          ],
          x + u,
          2.46,
          z + 3.96,
          1.34,
          0.34,
          Math.PI,
          j % 2 ? '#a4312c' : '#196960',
        )
        for (const k of [-1, 1])
          s.block(
            W,
            x + u + k * 0.63,
            1.25,
            z + 3.96,
            0.033,
            2.1,
            0.03,
            0,
            fixtures,
            false,
          )
        for (let r = 0; r < 5; r++) {
          b(W, u, 0.34 + r * 0.38, 3.94, 1.26, 0.043, 0.2, false)
          for (let n = -3; n <= 3; n++) {
            const X = x + u + n * 0.16,
              Y = 0.49 + r * 0.38
            s.pole(
              [0xfecd53, 0xb83922, 0x2a9668, 0x4e9aca][(r + j + 5) % 4],
              X,
              Y,
              z + 3.935,
              0.128,
              0.26,
            )
            s.pole(W, X, Y + 0.04, z + 3.935, 0.133, 0.077)
          }
        }
      }
      for (let j of [-3, 3]) {
        b(0x375662, j, 0.9, 0, 1, 1.8, 5)
        for (let k = 0; k < 4; k++)
          for (let n = 0; n < 12; n++)
            b(
              [0xfb6644, W, 0x80be64][(n + k) % 3],
              j,
              0.42 + k * 0.41,
              n * 0.39 - 2.2,
              1.15,
              0.3,
              0.28,
              false,
            )
      }
      b(0x49a196, 0, 0.6, 2.6, 4, 1, 1)
      b(0xe3d6c5, 0, 1.13, 2.6, 4.15, 0.095, 1.1, false)
      b(0x202222, 1, 1.32, 2.65, 0.58, 0.34, 0.46, false)
      b(0x405f62, 1, 1.56, 2.5, 0.49, 0.27, 0.07, false)
      s.label('PALM MART', x, 0.74, z + 2.08, 2.4, 0.51, Math.PI, '#1a6254')
    } else if (i === 1) {
      for (let n = 0; n < 4; n++)
        s.pole(0x202331, x + 4, 0.4 + n * 0.43, z + 3, 1.3, 0.4)
      s.label('SERVICE   •   TIRES', x, 3, z + 4.8, 6, 0.83, Math.PI, '#25364b')
      b(0x32373c, -3, 2.3, 3, 3.4, 1.3, 0.11)
      for (let k = 0; k < 9; k++)
        b(
          0xbfc8ca,
          -4.3 + k * 0.31,
          2.33,
          2.91,
          0.085,
          0.49 + (k % 3) * 0.18,
          0.064,
          false,
        )
      b(0xba3327, -3, 0.8, 2, 3, 1.4, 1)
      for (let n = 0; n < 5; n++)
        b(W, -3, 0.35 + n * 0.25, 1.48, 2, 0.06, 0.1, false)
      for (let j of [-1, 1]) b(0x437399, j * 2, 1.6, 0, 0.4, 3, 0.4)
    } else {
      for (const j of [-1, 1]) {
        b(0x306667, j * 1.8, 0.81, 2, 0.43, 0.57, 1.44, false)
        b(0xe4cf90, j * 1.2, 0.99, 2.2, 0.67, 0.56, 0.24, false)
        b(0x644531, j * 2.35, 1.95, 4.79, 2.6, 1.62, 0.08, false)
        b(0x478e9e, j * 2.35, 2, 4.72, 2.38, 1.35, 0.08, false)
        b(0xefd9b6, j * 2.35, 1.55, 4.66, 2.38, 0.44, 0.06, false)
      }
      b(0x428586, 0, 0.42, 2, 4, 0.7, 1.5)
      b(0x397172, 0, 1, 2.7, 4, 1, 0.45)
      b(0x734631, 0, 0.36, -0.3, 2, 0.56, 1)
      b(0x283242, 4, 1, 0, 1, 2, 4)
      b(0xd07e46, 0, 0.13, 0, 5, 0.02, 5, false)
    }
    const panel = mesh(scene, box, standard(0x294759), x, 1.5, f, 2.42, 3, 0.13)
    const col = solid(x, 1.5, f, 2.4, 3, 0.14)
    return {
      name,
      pos: V(x, 0, f),
      open: false,
      update(dt, p) {
        if (!i) light.intensity = 0
        if (Math.abs(x - p.x) < 5.5 && Math.abs(z - p.z) < 5.35) {
          light.position.set(x, 3.35, z)
          light.intensity = i === 2 ? 10 : 21
          light.color.set(i === 2 ? 0xffcb91 : 0xecfcff)
        }
        if (this.pos.distanceTo(p) < 1.2) this.open = true
        panel.position.x = damp(
          panel.position.x,
          x + (this.open ? 2.48 : 0),
          9,
          dt,
        )
        col.setEnabled(panel.position.x - x < 1.6)
      },
    }
  })
}
