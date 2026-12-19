import { neighborhood } from './neighborhood.js'
import { vegetation } from './vegetation.js'
import * as T from 'three'
import {
  V,
  photo,
  standard,
  random,
  pick,
  box,
  flat,
  canvasTexture,
} from './art.js'
import { roads, islands, radius, inland } from './county.js'
export function coast(scene, sim, R, s, solid, palm) {
  s.parking = []
  const b = (...args) => s.block(...args)
  function surface(vertices, indices, uv, material, collision = false) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const m = new T.Mesh(geo, material)
    m.receiveShadow = true
    scene.add(m)
    if (collision)
      sim.createCollider(
        R.ColliderDesc.trimesh(
          geo.attributes.position.array,
          new Uint32Array(indices),
        ),
      )
  }
  const lawn = standard(0xebe3b8, { map: photo('grass_ground') })
  const sand = standard(0xeac690, { map: photo('white_plaster_02') })
  for (const [x, z, w, h] of islands) {
    const pts = [x, -0.045, z],
      uv = [x / 5, z / 5],
      faces = [],
      shore = []
    for (let i = 0; i < 128; i++) {
      const a = (i * Math.PI) / 64,
        r = radius(a)
      const X = x + w * r * Math.cos(a),
        Z = z + h * r * Math.sin(a)
      pts.push(X, -0.045, Z)
      uv.push(X / 5, Z / 5)
      const j = i + 1,
        k = ((i + 1) % 128) + 1
      faces.push(0, k, j)
      shore.push(j, k, k + 128, j, k + 128, j + 128)
    }
    for (let i = 1; i <= 128; i++) {
      const X = x + (pts[i * 3] - x) * 1.14,
        Z = z + (pts[i * 3 + 2] - z) * 1.14
      pts.push(X, -2.6, Z)
      uv.push(X / 5, Z / 5)
    }
    surface(pts, faces, uv, lawn, true)
    surface(pts, shore, uv, sand, true)
  }
  const ripple = photo('normal').clone()
  ripple.repeat.set(105, 56)
  const water = new T.Mesh(
    new T.PlaneGeometry(1400, 1400),
    standard(0x158b96, {
      normalMap: ripple,
      normalScale: new T.Vector2(0.48, 0.18),
      roughness: 0.24,
      metalness: 0.24,
    }),
  )
  water.rotation.x = -Math.PI / 2
  water.position.y = -1.46
  water.onBeforeRender = () =>
    (ripple.offset.x = (performance.now() * 0.000024) % 1)
  scene.add(water)
  const asphalt = standard(0xffffff, {
    map: photo('asphalt_02'),
    normalMap: photo('normal'),
    normalScale: new T.Vector2(0.28, 0.28),
  })
  const white = standard(0xe6dfc7),
    yellow = standard(0xf5be57)
  b(0xffffff, 0, -0.1, 0, 14, 0.2, 14, 0, s.asphalt, false)
  solid(0, -0.1, 0, 14, 0.2, 14)
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    for (let j = -5; j <= 5; j++)
      b(
        0xf4ead3,
        8.1 * Math.sin(a) + j * Math.cos(a),
        0.015,
        8.1 * Math.cos(a) - j * Math.sin(a),
        0.5,
        0.01,
        2,
        a,
        s.plain,
        false,
      )
    b(
      0xeeeacf,
      10 * Math.sin(a) + 2.9 * Math.cos(a),
      0.015,
      10 * Math.cos(a) - 2.9 * Math.sin(a),
      5.6,
      0.01,
      0.3,
      a,
      s.plain,
      false,
    )
  }
  const { shrub, verge, contact } = vegetation(s)
  for (let x of [-11, 11])
    for (let z of [-32, -21, -12, 15, 26, 36]) {
      shrub(x, z, 4.7, 1.6)
      contact(x, z, 0.12, 5, 5)
      s.pole(0x624333, x, 1.5, z, 0.25, 3)
      for (let i = 0; i < 6; i++)
        shrub(
          x + random() - 0.5,
          z + random() * 3,
          1.2,
          0.11,
          i % 3 ? 0x647337 : 0xe94861,
        )
    }
  neighborhood(s, solid, palm, { shrub, verge, contact })
  for (const road of roads) {
    function strip(mat, offset, half, y, skip = 0) {
      const pts = [],
        uv = [],
        faces = []
      let dist = 0
      road.forEach(({ p, n, width }, i) => {
        if (i) dist += p.distanceTo(road[i - 1].p)
        for (let side of [1, -1]) {
          const d = offset(width) + half(width) * side
          pts.push(p.x + n.x * d, y, p.z + n.z * d)
          uv.push(d / 6, dist / 6)
        }
        const j = i * 2
        if (
          (mat === asphalt || !(p.x > 54 && p.x < 162 && p.z < -156)) &&
          i > skip &&
          i < road.length - skip
        )
          faces.push(j - 2, j, j - 1, j - 1, j, j + 1)
      })
      surface(pts, faces, uv, mat, mat === asphalt)
    }
    strip(
      asphalt,
      () => 0,
      (w) => w,
      0,
    )
    for (let sign of [-1, 1]) {
      strip(
        white,
        (w) => (w - 0.26) * sign,
        () => 0.066,
        0.011,
      )
      strip(
        yellow,
        () => sign * 0.145,
        () => 0.055,
        0.013,
        1,
      )
    }
    let prev
    road.forEach(({ p, n, f, width }, i) => {
      if (!i) return
      const before = road[i - 1].p,
        mid = p.clone().lerp(before, 0.5),
        len = p.distanceTo(before)
      const yaw = Math.atan2(p.x - before.x, p.z - before.z)
      const at = (d, v = 0) =>
        mid.clone().addScaledVector(n, d).addScaledVector(f, v)
      if (!inland(mid, 3)) {
        b(
          0xa59b88,
          mid.x,
          -0.29,
          mid.z,
          width * 2 + 0.45,
          0.55,
          len + 0.15,
          yaw,
        )
        if (i % 4 === 0) s.pole(0xa99d87, p.x, -1.72, p.z, 1.4, 3)
        for (const side of [-1, 1]) {
          const q = at(side * (width + 0.02))
          b(0xdfd9c4, q.x, 0.52, q.z, 0.24, 1.04, len + 0.24, yaw)
          b(0x878576, q.x, 1.12, q.z, 0.13, 0.12, len + 0.25, yaw)
          solid(q.x, 0.52, q.z, 0.28, 1.1, len + 0.24, yaw)
        }
        prev = null
        return
      }
      if (p.z < -131 && p.x > 40 && p.x < 178) {
        prev = null
        return
      }
      if (p.length() < 44) return
      if (i % 9 === 0) {
        const q = at(6.2)
        s.pole(0x694832, q.x, 4, q.z, 0.23, 8)
        b(0x493934, q.x, 7.54, q.z, 2.6, 0.12, 0.14, yaw)
        solid(q.x, 4, q.z, 0.24, 8, 0.24)
        if (prev)
          for (let j of [-1, 1]) {
            const start = prev.clone().addScaledVector(n, j),
              end = q.clone().addScaledVector(n, j)
            const angle = Math.atan2(end.x - start.x, end.z - start.z)
            for (let k = 0; k < 7; k++) {
              const pos = start.clone().lerp(end, (k + 0.5) / 7)
              const h = (t) => 7.65 - 0.68 * Math.sin((t * Math.PI) / 7)
              const d = start.distanceTo(end) / 7,
                dy = h(k + 1) - h(k)
              b(
                0x262024,
                pos.x,
                (h(k) + h(k + 1)) / 2,
                pos.z,
                0.036,
                0.036,
                Math.hypot(d, dy) + 0.02,
                angle,
                s.plain,
                false,
                -Math.atan2(dy, d),
              )
            }
          }
        prev = q
      }
      for (const side of [-1, 1]) {
        const q = at(side * (7 + random() * 5))
        if (!inland(q, 1)) continue
        const driveway = i % 11 === 4 && inland(at(23 * side), 8)
        if (!driveway && i % 11 === 9) {
          const trunk = at(side * (9 + random() * 3))
          s.pole(0x5b4835, trunk.x, 2.45, trunk.z, 0.39, 5)
          solid(trunk.x, 2.4, trunk.z, 0.38, 5, 0.38)
          for (let k = 0; k < 4; k++)
            shrub(
              trunk.x + random() * 3 - 1.5,
              trunk.z + random() * 3 - 1.5,
              3.4 + random() * 2,
              3 + random() * 2,
            )
        }
        if (!driveway) {
          const edge = at(side * (width + 0.65 + random() * 0.6))
          verge(edge.x, edge.z, yaw)
        }
        if (driveway) {
          if (i % 3 === 1 && side === 1)
            s.parking.push({
              q: at(9.5 * side),
              yaw: yaw - (side * Math.PI) / 2,
            })
        } else if (i % 10 === 0) palm(q.x, q.z)
        else if (i % 3 === 0) shrub(q.x, q.z, 1 + random() * 3)
        if (i % 11 !== 4 || !inland(at(23 * side), 8)) continue
        const home = at(17 * side)
        contact(home.x, home.z, -0.03, 16, 18)
        const paint = pick([0xebc49b, 0x92baae, 0xd3aea4, 0xcbcfb4])
        function part(col, u, y, v, w, h, d, mat = s.plain, tilt = 0) {
          const r = at(17 * side + u, v)
          b(col, r.x, y, r.z, w, h, d, yaw, mat, true, 0, tilt)
        }
        part(paint, 0, 1.8, 0, 8, 3.7, 11, s.plaster)
        solid(home.x, 1.8, home.z, 8, 3.7, 11, yaw)
        for (let j of [-1, 1]) {
          part(0xffffff, j * 2.25, 4.19, 0, 4.95, 0.25, 12, s.roof, j * 0.28)
          part(0xfff7de, -4 * side, 1.9, j * 3, 0.2, 1.8, 2.6)
          part(0x304655, -4.13 * side, 1.9, j * 3, 0.08, 1.53, 2.29, s.window)
          part(0xfff8ee, -4.2 * side, 1.9, j * 3, 0.09, 1.55, 0.08)
          part(0xffefdc, -6 * side, 1.32, j * 4.8, 0.18, 2.7, 0.18)
          for (let k = 0; k < 5; k++)
            part(0xdad3ba, -10 * side, 0.48, j * (2.6 + k * 1.6), 0.17, 1, 0.17)
          for (let h of [0.39, 0.86])
            part(0xf4e9df, -10 * side, h, j * 5.8, 0.1, 0.12, 6.6)
        }
        part(0x685541, -11 * side, 0.48, 2.31, 0.11, 1.1, 0.11)
        part(0x263848, -11 * side, 1.07, 2.31, 0.54, 0.26, 0.27)
        part(0xb33926, -11 * side, 1.17, 2.46, 0.14, 0.19, 0.04)
        part(0x334e44, -9.8 * side, 0.46, -2.37, 0.65, 1, 0.65)
        part(0x192e2b, -9.8 * side, 1, -2.37, 0.72, 0.09, 0.72)
        for (let j of [-1, 1]) {
          for (let k = 0; k < 9; k++)
            part(
              0x725c43,
              -4.24 * side,
              1.12 + k * 0.19,
              j * 4.44,
              0.11,
              0.135,
              0.5,
            )
          part(0xe8dac6, -4.28 * side, 2.97, j * 3, 0.53, 0.12, 3.3)
          part(0x4e5655, -4.33 * side, 1.14, j * 4.88, 0.3, 0.37, 0.24)
        }
        part(0x714735, -4 * side, 1.2, 0, 0.22, 2.45, 1.42)
        part(0xfaf1dd, -5 * side, 2.73, 0, 2.8, 0.19, 10.5)
        part(0xe0d3bc, -8.45 * side, 0.004, 0, 8.9, 0.034, 3.8, s.paving)
      }
    })
  }
}
