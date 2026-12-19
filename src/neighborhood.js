import { starterHome } from './home.js'
import * as T from 'three'
import { flat, photo, standard, seeded, canvasTexture } from './art.js'

const trim = 0xeee4cf
export function neighborhood(s, solid, palm, { shrub, verge, contact }) {
  const rng = seeded(104)
  const plants = ['island_tree_01', 'tree_small_02', 'wild_rooibos_bush'].map(
    (name) =>
      standard(0xffffff, {
        map: photo(name),
        side: T.DoubleSide,
        alphaTest: 0.39,
        roughness: 0.95,
      }),
  )
  function plant(x, z, h, index) {
    const w = h * (index === 2 ? 1.23 : 1)
    for (let i = 0; i < 2; i++)
      s.put(
        flat,
        index === 2 ? 0xb3e679 : 0xffffff,
        x,
        h * 0.488 - 0.08,
        z,
        w,
        h,
        1,
        i * 1.57 + 0.21,
        plants[index],
        true,
      )
    contact(x, z, -0.001, h * 0.88, h * 0.58)
    if (index !== 2) solid(x, h * 0.26, z, 0.36, h * 0.54, 0.36)
  }
  // Closed triangular gable, shared by the roof ends of every building.
  const face = new T.Shape()
  face.moveTo(-0.5, 0)
  face.lineTo(0.5, 0)
  face.lineTo(0, 1)
  face.closePath()
  const flower = new T.IcosahedronGeometry(0.5, 0)
  const newMailbox = new T.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(
    Math.PI / 2,
  )
  const triangle = new T.ShapeGeometry(face)
  const gable = standard(0xffffff, { side: T.DoubleSide })
  const blinds = standard(0xffffff, {
    map: canvasTexture(128, 256, (c) => {
      c.fillStyle = '#1c2426'
      c.fillRect(0, 0, 128, 256)
      for (let i = 0; i < 256; i += 9) {
        c.fillStyle = 'rgba(166,162,133,' + (0.27 + rng() * 0.18) + ')'
        c.fillRect(0, i, 128, 6)
      }
    }),
    roughness: 0.09,
    metalness: 0.12,
    envMapIntensity: 2.4,
  })
  function lot(x, side, setback, style, wall, accent) {
    const a = side === 1 ? 0 : Math.PI
    const Z = (v) => -163 + side * (v - setback),
      X = (u) => x + side * u
    function b(color, u, y, v, w, h, d, m = s.plain, rz = 0, cast = true) {
      s.block(color, X(u), y, Z(v), w, h, d, a, m, cast, 0, rz)
    }
    const col = (u, y, v, w, h, d) => solid(X(u), y, Z(v), w, h, d, a)
    const front = setback - 4.12
    const porch = style === 1 ? 2.55 : 1.96
    const edge = style === 2 ? 3.35 : 3.11
    const main = style === 0 ? 1.5 : 0
    const span = style === 0 ? 11.8 : 13.4
    const drive = style === 0 ? -8 : -8.7
    b(0xa4b891, 0, -0.043, front - 10.5, 23.96, 0.028, 20.99, s.yard, 0, false)
    b(
      0xeee6df,
      drive,
      -0.003,
      front / 2 - 0.25,
      style === 0 ? 5.85 : 3.66,
      0.044,
      front + 0.7,
      s.drive,
      0,
      false,
    )
    for (let j = 1; j < 4; j++)
      b(
        0x68615a,
        drive,
        0.021,
        (front * j) / 4,
        style === 0 ? 5.85 : 3.66,
        0.006,
        0.019,
        s.plain,
        0,
        false,
      )
    for (let k = 0; k < 10; k++) {
      const v = porch + 0.37 + k * 0.76
      if (v < front)
        b(0xd3c8b7, main, 0.008, v, 1.42, 0.054, 0.69, s.paving, 0, false)
    }
    function roof(u, v, w, d, y, rise, tint) {
      const half = w / 2 + 0.48,
        len = Math.hypot(half, rise),
        tilt = Math.atan2(rise, half)
      for (const j of [-1, 1]) {
        s.put(triangle, tint, X(u), y, Z(v + (j * d) / 2), w, rise, 1, a, gable)
        for (let k = 0; k < 6; k++)
          b(
            0x887e6e,
            u,
            y + 0.14 + k * 0.183,
            v + j * (d / 2 + 0.012),
            w * (1 - (0.14 + k * 0.183) / rise),
            0.016,
            0.016,
            s.plain,
            0,
            false,
          )
        b(
          0xd9d3c5,
          u + (j * half) / 2,
          y + rise / 2,
          v,
          len + 0.05,
          0.135,
          d + 1.04,
          s.shingles,
          -j * tilt,
        )
        b(
          trim,
          u + (j * half) / 2,
          y + rise / 2 - 0.032,
          v + d / 2 + 0.53,
          len + 0.12,
          0.205,
          0.09,
          s.plain,
          -j * tilt,
        )
        b(0xbcb5a7, u + j * half, y - 0.065, v, 0.133, 0.21, d + 1.09)
        b(
          0x9b9385,
          u + j * (w / 2 - 0.17),
          y * 0.5,
          v + d / 2 + 0.06,
          0.09,
          y,
          0.09,
        )
      }
      b(0x574e47, u, y + rise + 0.07, v, 0.19, 0.12, d + 1.12)
      for (let n = 0; n < 6; n++)
        b(
          accent,
          u,
          y + rise * 0.43 + n * 0.066,
          v + d / 2 + 0.047,
          0.83 - n * 0.055,
          0.047,
          0.055,
        )
    }
    function window(u, v, y, w, h) {
      b(trim, u, y, v + 0.038, w + 0.2, h + 0.2, 0.1)
      b(0xfff7e2, u, y, v + 0.101, w, h, 0.033, blinds)
      b(trim, u, y, v + 0.13, 0.043, h, 0.047)
      b(trim, u, y, v + 0.13, w, 0.055, 0.047)
      b(trim, u, y - h / 2 - 0.095, v + 0.112, w + 0.34, 0.113, 0.218)
      for (let j of [-1, 1]) {
        const q = u + j * (w / 2 + 0.318)
        b(accent, q, y, v + 0.074, 0.382, h + 0.16, 0.097)
        for (let k = 0; k < 10; k++)
          b(
            0x273831,
            q,
            y - h * 0.42 + k * h * 0.093,
            v + 0.127,
            0.301,
            0.028,
            0.024,
            s.plain,
            0,
            false,
          )
      }
    }
    // Ground contact under the facade, hedge and porch.
    for (let i = -4; i <= 4; i++) {
      contact(X(main + i * 1.39), Z(0.08), -0.018, 3.9, 2.91)
    }
    const home = x === 96 && side === 1
    if (home) {
      s.home = starterHome(s, solid, X(main), Z(0))
      for (const j of [-1, 1])
        for (let i = 0; i < 16; i++) {
          b(wall, main + j * 3.32, 0.5 + i * 0.163, 0.009, 5.16, 0.155, 0.036)
          b(
            0x8c806e,
            main + j * 3.32,
            0.42 + i * 0.163,
            0.022,
            5.16,
            0.012,
            0.026,
            s.plain,
            0,
            false,
          )
        }
    } else {
      b(wall, main, edge / 2, -4.4, span, edge, 8.8, s.plaster)
      col(main, edge / 2, -4.4, span, edge, 8.8)
      b(0x90877a, main, 0.19, -4.39, span + 0.14, 0.45, 8.9, s.paving)
      if (style !== 2)
        for (let i = 0; i < 16; i++) {
          b(wall, main, 0.5 + i * 0.163, 0.009, span, 0.155, 0.036)
          b(
            0x8c806e,
            main,
            0.42 + i * 0.163,
            0.022,
            span,
            0.012,
            0.026,
            s.plain,
            0,
            false,
          )
        }
    }
    roof(main, -4.4, span, 8.88, edge, style === 1 ? 2.28 : 1.65, wall)
    if (style !== 0) {
      // Drive ends at a small covered parking pad, set off the porch.
      const post = -8.7
      b(0x807c71, post, 2.81, -0.41, 3.94, 0.175, 7.13, s.shingles)
      b(trim, post, 2.72, 3.13, 4, 0.23, 0.14)
      b(0xb2a893, post, 0.004, 1.29, 3.78, 0.041, 9.3, s.drive)
      for (const end of [-3.74, 2.97]) {
        b(trim, post - 1.72, 1.37, end, 0.14, 2.78, 0.14)
        col(post - 1.72, 1.37, end, 0.14, 2.78, 0.14)
      }
    }
    if (style === 0) {
      b(wall, -7.85, 1.47, -2.49, 6.76, 2.99, 8.4, s.plaster)
      col(-7.85, 1.47, -2.49, 6.76, 2.99, 8.4)
      roof(-7.85, -2.47, 6.8, 8.43, 2.96, 1.28, wall)
      b(trim, -7.85, 1.29, 1.77, 5.84, 2.65, 0.14)
      b(0x534e49, -7.85, 1.24, 1.85, 5.56, 2.5, 0.04)
      for (let k = 0; k < 5; k++)
        for (let j = 0; j < 7; j++) {
          const u = -10.2 + j * 0.783,
            y = 0.25 + k * 0.49
          b(0xd4cabe, u, y, 1.887, 0.78, 0.476, 0.05)
          b(k === 4 ? 0x37474a : 0xc3b9aa, u, y, 1.92, 0.653, 0.33, 0.014)
          if (k !== 4) b(0xe7e0ce, u, y, 1.936, 0.576, 0.26, 0.025)
        }
      for (let j of [-1, 1])
        b(0x292a25, -7.85 + j * 0.14, 1.05, 1.99, 0.05, 0.26, 0.073)
    }
    const aw = style === 1 ? 11.9 : style === 2 ? 5.32 : 4.37
    b(0xccb39b, main, 0.102, porch / 2, aw, 0.24, porch, s.paving)
    col(main, 0.079, porch / 2, aw, 0.213, porch)
    b(0xbba786, main, 0.053, porch + 0.18, 1.95, 0.119, 0.38, s.paving)
    col(main, 0.053, porch + 0.18, 1.95, 0.119, 0.38)
    b(trim, main, 2.74, porch / 2, aw + 0.42, 0.2, porch + 0.54)
    if (style !== 1) roof(main, porch / 2, aw + 0.14, porch, 2.87, 1.16, wall)
    else
      b(
        0xbabab3,
        main,
        2.93,
        porch / 2,
        aw + 0.71,
        0.17,
        porch + 0.74,
        s.shingles,
      )
    for (let j of [-1, 1]) {
      const u = main + j * (aw / 2 - 0.23)
      b(trim, u, 1.46, porch - 0.17, 0.21, 2.58, 0.21)
      col(u, 1.46, porch - 0.17, 0.21, 2.58, 0.21)
      for (const y of [0.42, 2.51])
        b(trim, u, y, porch - 0.17, 0.32, 0.32, 0.32)
      b(
        trim,
        u - j * 0.29,
        2.37,
        porch - 0.17,
        0.9,
        0.099,
        0.104,
        s.plain,
        j * 0.75,
      )
      window(
        main + j * (style === 2 ? 4.2 : 3.45),
        0,
        1.68,
        style === 2 ? 2.55 : 1.83,
        1.61,
      )
      b(0x393832, main + j * 1.09, 2.01, 0.18, 0.18, 0.37, 0.24)
      b(0xffdf9f, main + j * 1.09, 2.02, 0.228, 0.14, 0.24, 0.19, s.bulbs)
      if (style === 1) {
        b(trim, main + j * 3.44, 1.07, porch - 0.17, 4.6, 0.088, 0.12)
        for (let k = 0; k < 19; k++)
          b(
            trim,
            main + j * (1.18 + k * 0.246),
            0.62,
            porch - 0.17,
            0.052,
            0.82,
            0.052,
          )
      }
    }
    if (!home) {
      b(trim, main, 1.38, 0.09, 1.5, 2.45, 0.12)
      b(accent, main, 1.345, 0.175, 1.25, 2.25, 0.098)
      for (let j of [-1, 1])
        for (let y of [0.76, 1.83])
          b(
            y > 1 ? 0x384842 : 0x313e3b,
            main + j * 0.261,
            y,
            0.24,
            0.435,
            0.82,
            0.039,
          )
      b(0xcaab64, main + 0.47, 1.21, 0.31, 0.089, 0.187, 0.115, s.steel)
    }
    s.label(
      String(300 + x),
      X(main - 1.13),
      1.47,
      Z(0.17),
      0.63,
      0.24,
      a,
      '#293430',
    )
    // Individual boundary fences and a gate opening at the path.
    for (const j of [-1, 1]) {
      const u = j * 11.68
      for (let i = 0; i < 16; i++)
        b(0xbbad90, u, 1.12, -3 + i * 0.17, 0.07, 2.3, 0.164, s.boards)
    }
    for (let q = -11.75; q < 11.9; q += 0.34) {
      if (Math.abs(q - drive) < 3.25 || Math.abs(q - main) < 1.2) continue
      if (style === 0) continue
      const height = 0.78 + 0.098 * Math.cos(q * 2.15)
      b(
        style === 1 ? trim : 0x95836a,
        q,
        height / 2,
        front - 2.3,
        0.225,
        height,
        0.076,
      )
      col(q, 0.38, front - 2.3, 0.31, 0.79, 0.09)
    }
    for (let k = 0; k < 66; k++) {
      const u = rng() * 22 - 11
      if (Math.abs(u - drive) < 3.1 || Math.abs(u - main) < 1.4) continue
      const v = k % 2 === 0 ? front - 2.8 - rng() : 0.7 + rng() * 1.7
      const h = 0.3 + rng() * 0.81
      plant(X(u), Z(v), h, 2)
      if (k % 3 === 0) {
        shrub(X(u), Z(v), h * 0.8, 0)
        for (let n = 0; n < 14; n++)
          s.put(
            flower,
            style === 1 ? 0xffb39c : 0xdc3562,
            X(u) + rng() * 0.49 - 0.24,
            h * (0.54 + rng() * 0.37),
            Z(v) + rng() * 0.45 - 0.2,
            0.082,
            0.072,
            0.082,
          )
      }
    }
    for (let k = 0; k < 32; k++) {
      const u = rng() * 23 - 11.5
      if (Math.abs(u - drive) > 3.25 && Math.abs(u - main) > 1.6)
        verge(X(u), Z(1.1 + rng() * (front - 1.5)), rng() * 3)
    }
    for (let k = 0; k < 8; k++) {
      const u = -10.4 + k * 2.96
      if (Math.abs(u - drive) > 3.15 && Math.abs(u - main) > 1.45)
        verge(X(u), Z(front - 0.23), 0)
    }
    const mail = drive - 3.25
    b(0xb7aa97, mail, 0.53, front - 1.61, 0.123, 1.09, 0.126, s.boards)
    b(0x374146, mail, 1.11, front - 1.61, 0.33, 0.213, 0.54)
    s.put(
      newMailbox,
      0x47555c,
      X(mail),
      1.206,
      Z(front - 1.61),
      0.32,
      0.225,
      0.539,
      a,
      s.steel,
    )
    b(0x202228, mail, 1.099, front - 1.329, 0.298, 0.187, 0.025)
    b(0xaca8a5, mail, 1.17, front - 1.302, 0.054, 0.03, 0.049, s.steel)
    b(0xc74932, mail + 0.174, 1.28, front - 1.57, 0.026, 0.204, 0.054)
    for (const j of [0, 1]) {
      const u = main + 6.6 + j * 0.82
      b(j ? 0x394747 : 0x345644, u, 0.47, 2.17, 0.735, 0.98, 0.69)
      b(0x202d31, u, 1.004, 2.17, 0.78, 0.081, 0.74)
    }
    plant(X(9.9), Z(front - 4.41), 9.55 + 2 * rng(), style % 2)
    palm(X(6.46), Z(3.2), 7.5 + rng() * 3)
    for (let k = 0; k < 6; k++)
      plant(X(rng() * 26 - 13), Z(-10 - rng() * 5), 9 + rng() * 7, k % 2)
  }
  const themes = [
    [0xe6d4ad, 0x385c59],
    [0x98b7b4, 0x3a535d],
    [0xce927c, 0x50403c],
    [0xdde0ce, 0x53614a],
  ]
  for (const side of [1, -1]) {
    for (let i = 0; i < 4; i++) {
      const k = side === 1 ? [1, 0, 2, 3][i] : [2, 3, 1, 0][i]
      lot(72 + 24 * i, side, [14.6, 15.2, 13.3, 16][i], k % 3, ...themes[k])
    }
  }
  plant(83, -167.98, 12, 0)
  plant(94, -156, 13, 0)
  plant(132, -168, 11, 1)
  // Cypress poles, service drops and sagging distribution wires.
  const z = -157.3
  for (let x = 59; x <= 155; x += 24) {
    s.pole(0x594533, x, 4.41, z, 0.225, 8.9)
    solid(x, 4.41, z, 0.225, 8.9, 0.225)
    s.block(0x4c4032, x, 8.27, z, 0.154, 0.141, 2.64)
    s.pole(0x8a8881, x, 7.36, z + 0.32, 0.44, 0.91)
    for (const dz of [-1.1, 0, 1.1]) {
      s.pole(0x263431, x, 8.43, z + dz, 0.109, 0.31)
      if (x === 155) continue
      const y = (t) => 8.54 - 0.74 * Math.sin(Math.PI * t)
      for (let k = 0; k < 10; k++) {
        const dy = y((k + 1) / 10) - y(k / 10)
        s.block(
          0x242624,
          x + k * 2.4 + 1.2,
          (y((k + 1) / 10) + y(k / 10)) / 2,
          z + dz,
          2.432,
          0.033,
          0.033,
          0,
          s.plain,
          false,
          0,
          Math.atan2(dy, 2.4),
        )
      }
    }
  }
}
