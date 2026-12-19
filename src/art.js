import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
export const { clamp, lerp, damp } = T.MathUtils
export const TAU = Math.PI * 2
export const angleDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))
export const turn = (a, b, s, dt) =>
  a + angleDiff(a, b) * (1 - Math.exp(-s * dt))
export const heading = (yaw) => V(-Math.sin(yaw), 0, -Math.cos(yaw))
export const local = (x, z, yaw, dx, dz) => [
  x + Math.cos(yaw) * dx + Math.sin(yaw) * dz,
  z - Math.sin(yaw) * dx + Math.cos(yaw) * dz,
]
export function seeded(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const random = seeded(932)
export const pick = (arr) => arr[Math.floor(random() * arr.length)]
export const box = new T.BoxGeometry()
export const tube = new T.CylinderGeometry(0.5, 0.5, 1, 9)
export const orb = new T.IcosahedronGeometry(0.5, 0)
export const ball = new T.SphereGeometry(0.5, 12, 9)
export const flat = new T.PlaneGeometry()
export const standard = (color, opts = {}) =>
  new T.MeshStandardMaterial({ color, ...opts })
export function mesh(
  parent,
  geo,
  mat,
  x = 0,
  y = 0,
  z = 0,
  w = 1,
  h = 1,
  d = 1,
  shadow = true,
) {
  const m = new T.Mesh(geo, mat)
  m.position.set(x, y, z)
  m.scale.set(w, h, d)
  m.castShadow = shadow
  m.receiveShadow = true
  parent.add(m)
  return m
}
export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

// Shared luma, height derivatives and roughness, tiled in world units on static boxes.
export function grain(amount, scale) {
  const n = 128,
    rand = seeded(411)
  const heights = Float32Array.from({ length: n * n }, () => rand() * 2 - 1)
  // Tileable broad mottling keeps distant surfaces from losing all variation to mipmaps.
  const cloud = (x, y) =>
    Math.sin(x * 6.283 + Math.sin(y * 12.566)) * Math.cos(y * 12.566) +
    0.5 * Math.sin((x + y) * 37.699)
  const mapData = new Uint8Array(n * n * 4),
    normals = mapData.slice()
  for (let i = 0; i < n * n; i++) {
    let v = heights[i]
    const light = clamp(
      219 +
        24 * cloud((i % n) / n, Math.floor(i / n) / n) +
        v * amount +
        heights[(i + 1) % heights.length] * amount * 0.32,
      0,
      255,
    )
    mapData.set([light, light, light, 255], 4 * i)
    normals.set(
      [
        128 + (v - heights[(i + 1) % heights.length]) * 38,
        128 + (v - heights[(i + n) % heights.length]) * 38,
        240,
        255,
      ],
      4 * i,
    )
  }
  function tex(data) {
    const t = new T.DataTexture(data, n, n)
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.magFilter = T.LinearFilter
    t.minFilter = T.LinearMipmapLinearFilter
    t.generateMipmaps = true
    t.needsUpdate = true
    return t
  }
  const map = tex(mapData)
  const mat = standard(0xffffff, {
    map,
    roughnessMap: map,
    roughness: 0.96,
    normalMap: tex(normals),
    normalScale: new T.Vector2(amount / 220, amount / 220),
  })
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_INSTANCING
        vec3 extent = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 p=position * extent;
        vMapUv=(abs(normal.y)>.5 ? p.xz : (abs(normal.z)>.5 ? p.xy : p.zy)) * ${scale.toFixed(3)};
        vNormalMapUv=vMapUv; vRoughnessMapUv=vMapUv;
      #endif`,
    )
  }
  mat.customProgramCacheKey = () => 'surface' + scale
  return mat
}

let blobMaterial
export function blob(parent, w, d, y = 0.016) {
  if (!blobMaterial)
    blobMaterial = new T.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      map: canvasTexture(64, 64, (c) => {
        const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
        g.addColorStop(0, 'rgba(12,10,25,.72)')
        g.addColorStop(0.52, 'rgba(18,16,25,.4)')
        g.addColorStop(1, 'rgba(24,20,28,0)')
        c.fillStyle = g
        c.fillRect(0, 0, 64, 64)
      }),
    })
  const m = mesh(parent, flat, blobMaterial, 0, y, 0, w, d, 1, false)
  m.rotation.x = -Math.PI / 2
  return m
}

// Bake each rigid assembly into one draw call with vertex colours.
export class Parts {
  geos = []
  add(geom, color, x, y, z, w = 1, h = 1, d = 1, rx = 0, ry = 0, rz = 0) {
    const g = geom.index ? geom.toNonIndexed() : geom.clone()
    const m = new T.Matrix4().compose(
      V(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')),
      V(w, h, d),
    )
    g.applyMatrix4(m)
    const a = new Float32Array(g.attributes.position.count * 3),
      c = new T.Color(color)
    for (let i = 0; i < a.length; i += 3) c.toArray(a, i)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    this.geos.push(g)
    return this
  }
  box(...args) {
    return this.add(box, ...args)
  }
  bake() {
    return mergeGeometries(this.geos)
  }
}
export const colored = standard(0xffffff, { vertexColors: true })
export function signTexture(label, bg, ink, aspect = 5, accent = '') {
  return canvasTexture(512, Math.round(512 / aspect), (c, w, h) => {
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.strokeStyle = ink
    c.lineWidth = Math.max(2, h * 0.025)
    c.strokeRect(6, 6, w - 12, h - 12)
    c.fillStyle = ink
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font =
      'italic 900 ' +
      Math.floor(h * (accent ? 0.56 : 0.76)) +
      'px Barlow, sans-serif'
    c.fillText(label, w / 2, h * (accent ? 0.38 : 0.47), w * 0.89)
    if (accent) {
      c.font = 'bold ' + Math.round(h * 0.17) + 'px sans-serif'
      c.fillText(accent, w / 2, h * 0.8, w * 0.88)
    }
  })
}

const temp = new T.Object3D()
export class Scenery {
  batches = new Map()
  plain = standard(0xffffff)
  plaster = finish('white_plaster_02', 0.24)
  paving = finish('asphalt_04', 0.21)
  shingles = finish('grey_roof_01', 0.25)
  boards = finish('weathered_planks', 0.32)
  drive = finish('cracked_concrete_diff_1k', 0.25)
  yard = finish('leafy_grass_diff_1k', 0.25)
  roof = finish('roof_tiles_14', 0.22)
  wood = finish('laminate_floor_02', 0.22)
  asphalt = finish('asphalt_02', 0.16)
  steel = standard(0xffffff, { metalness: 0.52, roughness: 0.48 })
  window = standard(0xffffff, {
    roughness: 0.2,
    metalness: 0.46,
    envMapIntensity: 1.35,
  })
  bulbs = new T.MeshStandardMaterial({ emissive: 0xffd195 })
  signs = new Map()
  constructor(scene) {
    this.scene = scene
  }
  put(
    geo,
    color,
    x,
    y,
    z,
    w,
    h,
    d,
    yaw = 0,
    mat = this.plain,
    cast = true,
    rx = 0,
    rz = 0,
  ) {
    const key = [
      geo.id,
      mat.id,
      cast,
      Math.floor((x + 32) / 64),
      Math.floor((z + 32) / 64),
    ].join(',')
    if (!this.batches.has(key))
      this.batches.set(key, { geo, mat, cast, data: [] })
    temp.position.set(x, y, z)
    temp.scale.set(w, h, d)
    temp.rotation.set(rx, yaw, rz, 'YXZ')
    temp.updateMatrix()
    this.batches.get(key).data.push([temp.matrix.clone(), new T.Color(color)])
  }
  block(...args) {
    this.put(box, ...args)
  }
  pole(color, x, y, z, w, h) {
    this.put(tube, color, x, y, z, w, h, w)
  }
  label(
    text,
    x,
    y,
    z,
    w,
    h,
    yaw,
    bg = '#116265',
    ink = '#fff5d4',
    accent = '',
  ) {
    const key = [text, bg, ink, accent, w / h].join('|')
    if (!this.signs.has(key))
      this.signs.set(
        key,
        standard(0xffffff, {
          map: signTexture(text, bg, ink, w / h, accent),
          roughness: 0.6,
        }),
      )
    this.put(flat, 0xffffff, x, y, z, w, h, 1, yaw, this.signs.get(key), false)
  }
  detail = []
  finish() {
    for (const { geo, mat, cast, data } of this.batches.values()) {
      const m = new T.InstancedMesh(geo, mat, data.length)
      data.forEach(([matrix, color], i) => {
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, color)
      })
      m.receiveShadow = true
      m.castShadow = cast
      m.computeBoundingSphere()
      if (mat.userData.detail) this.detail.push(m)
      this.scene.add(m)
    }
    this.batches.clear()
  }
}

const textures = new Map()
export function photo(name) {
  if (!textures.has(name)) {
    const map = new T.TextureLoader().load(
      import.meta.env.BASE_URL + 'media/' + name + '.webp',
    )
    map.wrapS = map.wrapT = T.RepeatWrapping
    if (name !== 'normal') map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    textures.set(name, map)
  }
  return textures.get(name)
}
function finish(name, scale) {
  const m = grain(35, scale)
  m.map = photo(name)
  return m
}
