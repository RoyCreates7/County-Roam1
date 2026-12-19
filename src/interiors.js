import { box, mesh, standard, V, damp } from './art'
export function interiors(scene, s, solid) {
  return [
    [-18, 17, 'PALM MART', 0xeb7048],
    [30, 17, 'KEYS AUTO', 0x389999],
    [18, -18, 'BAY HOUSE', 0xf6b258],
  ].map(([x, z, name, c], i) => {
    const f = z - 5,
      W = 0xffefce
    function b(col, u, y, v, w, h, d, collide = true) {
      s.block(col, x + u, y, z + v, w, h, d)
      if (collide) solid(x + u, y, z + v, w, h, d)
    }
    for (let j of [-1, 1]) {
      b(c, j * 5.5, 2, 0, 0.24, 4, 10)
      b(c, j * 3.4, 2, -5, 4.4, 4, 0.22)
      b(0x255064, j * 3.4, 1.8, -5.13, 3.6, 2, 0.06, false)
      b(W, j * 3.4, 1.8, -5.19, 0.09, 2, 0.08, false)
    }
    b(c, 0, 2, 5, 11, 4, 0.25)
    b(W, 0, 4, 0, 11.6, 0.3, 10.6)
    b(c, 0, 3.5, -5, 2.4, 1, 0.24)
    b(0xd8ad81, 0, 0.09, 0, 11, 0.04, 10, false)
    s.label(name, x, 3.48, f - 0.17, 8, 0.92, Math.PI, '#125365')
    b(W, 0, 2.91, -5.6, 11.4, 0.15, 1.6, false)
    if (!i) {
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
      b(0x49a196, 0, 0.6, 3, 4, 1, 1)
    } else if (i === 1) {
      for (let n = 0; n < 4; n++)
        s.pole(0x202331, x + 4, 0.4 + n * 0.43, z + 3, 1.3, 0.4)
      b(0xba3327, -3, 0.8, 2, 3, 1.4, 1)
      for (let n = 0; n < 5; n++)
        b(W, -3, 0.35 + n * 0.25, 1.48, 2, 0.06, 0.1, false)
      for (let j of [-1, 1]) b(0x437399, j * 2, 1.6, 0, 0.4, 3, 0.4)
    } else {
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
