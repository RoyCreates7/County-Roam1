import * as T from 'three'
import { Scenery, orb, random, pick, local, Parts, colored, mesh } from './art'
import { interiors } from './interiors'
export const roads = [-96, -48, 0, 48, 96]
export function world(scene, sim, R) {
  const s = new Scenery(scene),
    pi = Math.PI
  function solid(x, y, z, w, h, d, a = 0) {
    return sim.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(x, y, z)
        .setRotation({ x: 0, y: Math.sin(a / 2), z: 0, w: Math.cos(a / 2) }),
    )
  }
  const b = (...a) => s.block(...a)
  b(0x91ae54, 0, -0.26, 0, 230, 0.5, 230, 0, s.plaster, false)
  solid(0, -0.51, 0, 230, 1, 230)
  b(0x28b4be, 0, -1, 0, 900, 1, 900, 0, s.asphalt, false)
  const white = 0xfff6db
  for (let a of [0, pi / 2])
    for (let i of roads) {
      function line(c, x, z, w, d, y = 0.013, m = s.plain) {
        const [u, v] = local(0, 0, a, i + x, z)
        b(c, u, y - 0.01, v, w, 0.02, d, a, m, false)
      }
      line(0x494956, 0, 0, 12, 204, a ? 0.003 : 0.005, s.asphalt)
      for (let k of [-72, -24, 24, 72])
        for (let j of [-1, 1]) {
          line(0xffbd37, 0.15 * j, k, 0.105, 35)
          line(white, 5.72 * j, k, 0.13, 35)
          for (let l = -12; l <= 12; l += 6)
            line(white, 3.52 * j, k + l, 0.11, 2.7)
          if (Math.abs(i) < 90) {
            for (let l = -5; l <= 5; l++) line(white, l, k + j * 16, 0.5, 2.35)
            line(white, -j * 2.85, k + j * 14, 5.4, 0.32)
          }
        }
    }
  const p = new Parts()
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 6; j++) {
      const a = i * 2.4,
        t = j / 6,
        r = 0.3 + j * 0.56
      p.add(
        orb,
        pick([0x488839, 0x689936, 0x377640, 0x94ae3a]),
        Math.sin(a) * r,
        1.7 * Math.sin(t * 2.6) - t * t * 2 + ((i % 3) - 1) * t,
        Math.cos(a) * r,
        0.85 - 0.44 * t,
        0.24,
        1.38,
        -Math.atan(1.3 * Math.cos(t * 2.6) - 1.4 * t),
        a,
      )
    }
  const crown = p.bake()
  function palm(x, z, h = 6 + random() * 4) {
    s.pole(0x826348, x, h / 2, z, 0.32, h)
    for (let i = 0; i < 7; i++)
      s.pole(0x58432d, x, h - 0.22 * i, z, 0.44 - i * 0.014, 0.11)
    s.put(crown, 0xffffff, x, h, z, 1, 1, 1, random() * 6, colored)
    solid(x, h / 2, z, 0.34, h, 0.34)
  }
  for (let side of [-1, 1])
    for (let a of [0, pi / 2]) {
      const [u, v] = local(0, 0, a, 104 * side, 0)
      solid(u, 0.4, v, 0.2, 0.8, 206, a)
      b(0xafbec1, u, 0.67, v, 0.16, 0.27, 206, a, s.steel)
      for (let k = -102; k <= 102; k += 4)
        b(
          0x596062,
          ...[u + k * Math.sin(a), 0.35, v + k * Math.cos(a)],
          0.14,
          0.7,
          0.14,
        )
    }
  for (let x of [-72, -24, 24, 72])
    for (let z of [-72, -24, 24, 72]) {
      if (Math.abs(x) > 50 || Math.abs(z) > 50) {
        for (let n = 0; n < 18; n++) {
          const u = x + random() * 30 - 15,
            v = z + random() * 30 - 15,
            r = random() * 4 + 1
          s.put(
            orb,
            pick([0x467643, 0x658833, 0x779735]),
            u,
            r * 0.33,
            v,
            r * 1.6,
            r,
            r * 1.4,
            random() * 6,
          )
          if (n % 5 === 0) palm(u, v)
        }
        const m = mesh(
          scene,
          new T.SphereGeometry(1, 14, 8),
          s.plain.clone(),
          x,
          -0.6,
          z,
          17,
          4,
          17,
        )
        m.material.color.set(0x90ab55)
        const g = m.geometry.clone()
        m.updateMatrix()
        g.applyMatrix4(m.matrix)
        sim.createCollider(
          R.ColliderDesc.trimesh(
            g.attributes.position.array,
            new Uint32Array(g.index.array),
          ),
        )
        continue
      }
      b(0xd6c9b5, x, 0.034, z, 36, 0.09, 36, 0, s.plaster, false)
      solid(x, 0, z, 36, 0.15, 36)
      for (let t = -15; t <= 15; t += 3)
        for (let j of [-1, 1]) {
          b(
            0x968e81,
            x + j * 15.75,
            0.08,
            z + t,
            4.5,
            0.003,
            0.028,
            0,
            s.plain,
            false,
          )
          b(
            0x968e81,
            x + t,
            0.08,
            z + j * 15.75,
            0.028,
            0.003,
            4.5,
            0,
            s.plain,
            false,
          )
        }
      for (let j of [-1, 1]) {
        const e = x + j * 17
        for (let k of [-12, 11]) palm(e, z + k)
        s.pole(0x303839, e, 3, z + 2, 0.13, 6)
        b(0x313942, e - j * 0.75, 6, z + 2, 1.65, 0.12, 0.13)
        b(0xffefcf, e - j * 1.47, 5.9, z + 2, 0.72, 0.15, 0.34, 0, s.bulbs)
        solid(e, 3, z + 2, 0.15, 6, 0.15)
        b(0xdc5745, e + j * 0.88, 0.09, z - 12, 0.22, 0.04, 9)
        if (j > 0 && z > 0) {
          for (let k = -12; k <= 12; k += 2)
            b(0xede0cd, x + k, 0.65, z, 1.94, 1.2, 0.12)
          solid(x, 0.65, z, 26, 1.2, 0.12)
        }
      }
    }
  function shop(x, z, a, name, c, h = 5) {
    function piece(col, u, y, v, w, H, d, m = s.plain) {
      const [xx, zz] = local(x, z, a, u, v)
      b(col, xx, y, zz, w, H, d, a, m)
    }
    piece(name ? 0xdac49e : 0x77a54f, 0, 0.09, 1, 12, 0.04, 14, s.plaster)
    if (!name) piece(0xc4c0b4, 3, 0.13, 6, 3, 0.05, 6)
    piece(c, 0, h / 2, 0, 11, h, 9, s.plaster)
    solid(x, h / 2, z, 11, h, 9, a)
    piece(white, 0, h, 0, 11.55, 0.35, 9.6)
    for (let u of [-4, -2, 0, 2, 4]) {
      piece(white, u, 1.85, 4.56, 1.96, 2.62, 0.12)
      piece(0x284559, u, 1.85, 4.64, 1.8, 2.42, 0.08, s.window)
      piece(0xa3d6d2, u, 2.5, 4.7, 1.8, 0.06, 0.06)
    }
    for (let i = -10; i <= 10; i++)
      piece(i % 2 ? white : c, i * 0.51, 3.12, 5.2, 0.51, 0.33, 1.56)
    if (!name) {
      for (let j of [-1, 1])
        b(
          0x885644,
          x,
          h + 0.64,
          z + j * 2.4,
          11.9,
          0.23,
          5.3,
          0,
          s.plain,
          true,
          j * 0.29,
        )
    } else s.label(name, ...pos(0, 4.75), 8.7, 1.32, a, '#154e53')
    function pos(u, v) {
      let [X, Z] = local(x, z, a, u, v)
      return [X, 4, Z]
    }
  }
  shop(19, 17, -pi / 2, 'SUNSET DINER', 0xf36f53)
  shop(19, 30, -pi / 2, 'SURF CLUB', 0x4fb7af)
  shop(-19, 30, pi / 2, 'OCEAN SUPPLY', 0xffac51)
  shop(-30, 18, -pi / 2, 'TACO BAY', 0xf78868)
  shop(-30, 30, -pi / 2, 'MARINA', 0x519d99)
  shop(31, 30, pi / 2, 'PALMS MOTEL', 0xf49078)
  for (let x of [-30, -18, 18, 30])
    for (let z of [-30, -18]) {
      if (x === 18 && z === -18) continue
      shop(x, z, 0, '', pick([0xf6ba80, 0x72c1b5, 0x99b4ce]), 3.6)
    }
  // A roadside pylon, hedges and painted siding on the houses facing the junction.
  for (const side of [-1, 1]) {
    const x = side * 12.32
    for (let i = 0; i < 13; i++)
      s.put(orb, 0x508043, x, 0.43, -12 - i, 1.43, 1.16, 1.7)
    for (let y = 1; y < 3.5; y += 0.33)
      b(0xf9d9ac, side * 12.49, y, -18, 0.06, 0.038, 9)
    for (let z of [-16, -20]) {
      b(0xfbeccc, side * 12.44, 2, z, 0.13, 1.6, 2.3)
      b(0x26475a, side * 12.35, 2, z, 0.09, 1.42, 2.12)
      b(0xffeecc, side * 12.29, 2, z, 0.07, 1.5, 0.09)
    }
  }
  s.pole(0x465559, 9, 3.5, 11, 0.23, 7)
  b(0xe66241, 9, 6.35, 11, 4.5, 2.1, 0.36)
  s.label('SUNSET', 9, 6.35, 11.2, 4.4, 2, 0, '#e14b32', '#fff8c6', 'D I N E R')
  s.label(
    'SUNSET',
    9,
    6.35,
    10.8,
    4.4,
    2,
    pi,
    '#e14b32',
    '#fff8c6',
    'D I N E R',
  )
  solid(9, 3.5, 11, 0.23, 7, 0.23)
  const doors = interiors(scene, s, solid)
  return { s, solid, doors }
}
