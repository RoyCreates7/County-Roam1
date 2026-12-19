import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
const bodies = []
export async function loadFleet() {
  const loader = new GLTFLoader()
  await Promise.all(
    models.map(async (_, i) => {
      const { scene } = await loader.loadAsync(
        import.meta.env.BASE_URL + 'media/car' + i + '.glb',
      )
      bodies[i] = scene
    }),
  )
}
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {
  box,
  tube,
  flat,
  ball,
  standard,
  mesh,
  Parts,
  colored,
  blob,
  V,
  damp,
  clamp,
  heading,
  signTexture,
} from './art.js'
export const models = ['Veloce GT', 'Crest Sedan', 'Summit SUV']
const bodyShape = new RoundedBoxGeometry(1, 1, 1, 2, 0.13)
const tire = new T.CylinderGeometry(0.5, 0.5, 1, 28)
const wheels = new Parts()
for (const [color, d, w] of [
  [0x101115, 0.72, 0.239],
  [0x37393c, 0.55, 0.245],
  [0x101318, 0.493, 0.25],
  [0x62656a, 0.34, 0.251],
  [0x1e2126, 0.115, 0.28],
]) {
  wheels.add(tire, color, 0, 0, 0, d, w, d, 0, 0, Math.PI / 2)
}
for (let k = 0; k < 5; k++)
  for (let edge of [-1, 1]) {
    const angle = k * Math.PI * 0.4 + edge * 0.113
    wheels.box(
      0xa3a7ab,
      0,
      0.14 * Math.cos(angle),
      0.14 * Math.sin(angle),
      0.263,
      0.22,
      0.027,
      angle,
    )
  }
const wheel = wheels.bake()
const classic = new Parts()
for (const [d, w, col] of [
  [0.72, 0.238, 0x171517],
  [0.609, 0.245, 0xe8e1d3],
  [0.47, 0.25, 0x272626],
  [0.442, 0.258, 0x969995],
  [0.38, 0.267, 0x34373b],
  [0.348, 0.278, 0xcacbc6],
  [0.18, 0.288, 0x777981],
  [0.118, 0.295, 0xece1cb],
])
  classic.add(tire, col, 0, 0, 0, d, w, d, 0, 0, Math.PI / 2)
const whitewall = classic.bake()
export function vehicle(scene, sim, R, type, x, z, yaw, color, route) {
  const g = new T.Group()
  scene.add(g)
  const driver = route
    ? mesh(
        g,
        new Parts()
          .box(0x34516e, 0, 0, 0, 0.48, 0.53, 0.28)
          .add(ball, 0xbb7758, 0, 0.38, 0, 0.288, 0.336, 0.31)
          .add(ball, 0x29201a, 0, 0.491, 0.022, 0.31, 0.17, 0.31)
          .bake(),
        colored,
        -0.44,
        [0.185, 0.238, 0.32][type],
        0.15,
      )
    : null
  const suv = type === 2,
    h = [0.51, 0.61, 0.73][type],
    paint = standard(color, { metalness: 0.59, roughness: 0.215 }),
    dark = standard(0x151823),
    glass = standard(0x294358, {
      metalness: 0.45,
      roughness: 0.14,
      transparent: true,
      opacity: 0.52,
      side: T.DoubleSide,
      depthWrite: false,
    })
  const chrome = standard(0xede7db, { roughness: 0.15, metalness: 0.79 })
  const cream = standard(0xffeacc, { roughness: 0.29, metalness: 0.21 })
  const brake = standard(0xdb1024, { emissive: 0xff0811 }),
    light = standard(0xfffee6, { emissive: 0xffe6be })
  const add = (mat, x, y, z, w, H, d, geo = box) =>
    mesh(g, geo, mat, x, y, z, w, H, d)
  const hinge = new T.Group()
  g.add(hinge)
  hinge.position.set(-0.987, 0, -0.95)
  add(
    standard(0xffffff, { map: signTexture('MARLIN', '#fff7cc', '#18222a', 3) }),
    0,
    -0.024,
    2.265,
    0.49,
    0.16,
    0.01,
    flat,
  )
  const materials = { paint, glass, dark, light, brake, chrome, cream, colored }
  if (bodies[type]) {
    bodies[type].traverse((m) => {
      if (!m.isMesh) return
      const child = mesh(
        m.parent.name === 'hinge' ? hinge : g,
        m.geometry,
        materials[m.material.name],
      )
      child.position.copy(m.position)
      child.quaternion.copy(m.quaternion)
      child.scale.copy(m.scale)
    })
  } else {
    // Loft a curved hood, shoulder and rocker panel around the suspension openings.
    const stations = [
      -2.26, -2.24, -2.21, -2.12, -2.04, -1.98, 1.98, 2.04, 2.12, 2.21, 2.24,
      -2.17, -1.93, -0.78, 0, 0.75, 1.94, 2.16, 2.26,
    ]
    for (const axle of [-1.43, 1.43])
      for (let i = 0; i <= 14; i++)
        stations.push(axle - 0.422 * Math.cos((i * Math.PI) / 14))
    const sections = stations
      .sort((a, b) => a - b)
      .map((z) => {
        const edge = Math.max(0, Math.abs(z) - 1.92)
        const arc = Math.sqrt(
          Math.max(0, 0.422 ** 2 - (Math.abs(z) - 1.43) ** 2),
        )
        const w =
          0.978 + arc * 0.125 - edge * edge * 1.16 + 0.012 * Math.cos(z * 3)
        const y =
          0.365 -
          Math.max(0, -z - 1.18) ** 2 * (type === 0 ? 0.116 : 0.082) +
          Math.max(0, z - 1) * 0.036 -
          edge ** 2 * 0.44
        const bottom = -0.23 + arc
        const half = [
          [w - 0.07, bottom],
          [w - 0.014, bottom + 0.037],
          [w, bottom + (y - bottom) * 0.55],
          [w + 0.005, y - 0.127],
          [w, y - 0.096],
          [w - 0.026, y - 0.052],
          [w - 0.095, y - 0.01],
          [w * 0.76, y + 0.006],
          [w * 0.63, y + 0.019],
          [w * 0.51, y + 0.026],
          [w * 0.21, y + 0.037],
        ]
        return [
          ...half,
          ...half
            .slice()
            .reverse()
            .map(([x, y]) => [-x, y]),
        ].map(([x, y]) => [x, y, z])
      })
    const shell = new T.BufferGeometry(),
      indices = [],
      n = sections[0].length
    for (let i = 0; i < sections.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = i * n + k,
          b = i * n + ((k + 1) % n)
        indices.push(a, b, b + n, a, b + n, a + n)
      }
    for (let i = 1; i < n - 1; i++) {
      const a = (sections.length - 1) * n
      indices.push(0, i + 1, i, a, a + i, a + i + 1)
    }
    shell.setAttribute(
      'position',
      new T.Float32BufferAttribute(sections.flat(2), 3),
    )
    shell.setIndex(indices)
    shell.computeVertexNormals()
    add(paint, 0, 0, 0, 1, 1, 1, shell)
    add(dark, 0, -0.226, 0, 1.52, 0.08, 4.42, bodyShape)
    const front = [-0.49, -0.68, -1][type],
      back = [0.84, 1.12, 1.69][type],
      nose = -1.29,
      tail = suv ? 1.91 : 1.69
    const roof = 0.37 + h
    const canopy = new RoundedBoxGeometry(
      1.65,
      0.108,
      back - front + 0.14,
      3,
      0.05,
    )
    const vertex = canopy.attributes.position
    for (let i = 0; i < vertex.count; i++) {
      const x = vertex.getX(i),
        z = vertex.getZ(i)
      vertex.setY(
        i,
        vertex.getY(i) +
          0.082 *
            (1 - (x / 0.825) ** 2) *
            (1 - (z / ((back - front + 0.14) / 2)) ** 2),
      )
    }
    canopy.computeVertexNormals()
    add(type ? paint : cream, 0, roof, (front + back) / 2, 1, 1, 1, canopy)
    const trim = new Parts()
    // Shared corners keep all glass flush. Convert to hinge coordinates only for the moving window.
    function pane(parent, ...points) {
      const geo = new T.BufferGeometry()
      const vertices = points.map((v) =>
        V(...v)
          .sub(parent === hinge ? hinge.position : V())
          .toArray(),
      )
      geo.setAttribute(
        'position',
        new T.Float32BufferAttribute(vertices.flat(), 3),
      )
      geo.setIndex([0, 1, 2, 0, 2, 3])
      geo.computeVertexNormals()
      mesh(parent, geo, glass)
    }
    function pillar(a, b, w, mat) {
      const delta = V(...b).sub(V(...a)),
        center = V(...a).lerp(V(...b), 0.5)
      const m = add(
        mat,
        center.x,
        center.y,
        center.z,
        w,
        delta.length() + 0.04,
        w,
      )
      m.quaternion.setFromUnitVectors(V(0, 1, 0), delta.normalize())
    }
    const base = (j, z) => [j * 0.895, 0.345, z],
      top = (j, z) => [j * 0.782, roof - 0.016, z]
    for (const [low, high] of [
      [nose, front],
      [tail, back],
    ]) {
      pane(g, base(-1, low), base(1, low), top(1, high), top(-1, high))
      for (const j of [-1, 1])
        pillar(
          base(j, low),
          top(j, high),
          low === tail ? 0.149 : 0.088,
          type ? paint : chrome,
        )
    }
    trim.box(0x141925, 0, 0.395, 0.173, 1.745, 0.045, 2.72)
    trim.box(0x262d33, 0, 0.494, -0.89, 1.66, 0.18, 0.34)
    const split = type === 0 ? 0.53 : 0.28
    mesh(
      hinge,
      box,
      paint,
      0,
      0.058,
      (split + 0.95) / 2,
      0.055,
      0.54,
      split + 0.95,
    )
    for (const j of [-1, 1]) {
      pane(
        j < 0 ? hinge : g,
        base(j, nose),
        base(j, split),
        top(j, split),
        top(j, front),
      )
      pane(g, base(j, split), base(j, tail), top(j, back), top(j, split))
      pillar(base(j, split), top(j, split), 0.082, dark)
      trim.box(0x121921, j * 0.9, 0.368, 0.19, 0.042, 0.042, 3.02)
      for (const z of [-1.43, 1.43])
        trim.add(
          tire,
          0x101216,
          j * 0.736,
          -0.209,
          z,
          0.875,
          0.18,
          0.875,
          0,
          0,
          Math.PI / 2,
        )
      trim.box(0x161721, j * 0.99, -0.2, 0, 0.09, 0.078, 2.01)
      trim.box(0x161922, j * 0.98, 0.23, split - 0.16, 0.13, 0.05, 0.26)
      trim.box(0x191c23, j * 1.075, 0.4, -0.77, 0.24, 0.135, 0.19)
      trim.box(0x151621, j * 0.48, 0.486, 0.53, 0.56, 0.39, 0.18)
      trim.box(0x161b22, j * 0.48, 0.705, 0.56, 0.32, 0.195, 0.15)
      trim.box(0x17181d, j * 0.6, -0.13, 2.29, 0.32, 0.11, 0.08)
      for (const axle of [-1.43, 1.43]) {
        const points = Array.from({ length: 21 }, (_, k) => {
          const t = (k * Math.PI) / 20
          return V(
            j * (0.988 + 0.058 * Math.sin(t)),
            -0.217 + 0.437 * Math.sin(t),
            axle + 0.432 * Math.cos(t),
          )
        })
        add(
          type ? dark : chrome,
          0,
          0,
          0,
          1,
          1,
          1,
          new T.TubeGeometry(
            new T.CatmullRomCurve3(points),
            20,
            0.017,
            5,
            false,
          ),
        )
      }
      add(chrome, j * 1.047, 0.238, split - 0.16, 0.022, 0.027, 0.214, ball)
      add(chrome, j * 1.075, 0.41, -0.676, 0.18, 0.094, 0.013, ball)
      add(dark, j * 0.58, -0.174, 2.282, 0.123, 0.092, 0.13, ball)
      if (suv) {
        add(
          chrome,
          j * 0.659,
          roof + 0.122,
          0.26,
          0.066,
          0.068,
          2.43,
          bodyShape,
        )
        for (const end of [-0.81, 1.3])
          add(dark, j * 0.659, roof + 0.09, end, 0.089, 0.107, 0.16)
      }
      if (type) {
        add(chrome, j * 0.57, 0.217, 2.278, 0.59, 0.115, 0.035, bodyShape)
        add(chrome, j * 0.6, -0.076, 2.28, 0.49, 0.035, 0.05)
        for (let k = 0; k < 4; k++)
          add(chrome, 0, -0.1 + k * 0.046, -2.29, 1.03, 0.014, 0.026)
      }
      if (!type) {
        add(chrome, j * 0.898, 0.368, 0.17, 0.046, 0.046, 3.02, bodyShape)
        add(
          chrome,
          j * 0.915,
          0.357,
          1.88,
          0.14,
          0.116,
          0.74,
          bodyShape,
        ).rotation.x = -0.17
        add(chrome, j * 0.798, 0.214, 2.218, 0.25, 0.25, 0.167, ball)
        add(brake, j * 0.798, 0.214, 2.285, 0.181, 0.181, 0.125, ball)
        add(chrome, j * 0.755, 0.104, -2.225, 0.29, 0.29, 0.16, ball)
        add(light, j * 0.755, 0.104, -2.279, 0.228, 0.228, 0.14, ball)
        add(cream, j * 0.999, -0.022, 0, 0.035, 0.345, 1.91, bodyShape)
        add(chrome, j * 1.024, 0.16, 0, 0.032, 0.038, 1.98)
        for (const end of [-1, 1]) {
          add(
            chrome,
            j * 0.62,
            -0.095,
            2.316 * end,
            0.09,
            0.21,
            0.09,
            bodyShape,
          )
        }
        continue
      }
      add(brake, j * 0.56, 0.225, 2.298, 0.52, 0.065, 0.033, bodyShape)
      add(light, j * 0.555, 0.106, -2.261, 0.52, 0.066, 0.038, bodyShape)
    }
    trim.box(0x16171e, 0, -0.061, -2.25, 1.47, 0.165, 0.06)
    if (type) trim.box(0x202029, 0, 0.219, 2.25, 1.66, 0.139, 0.03)
    if (!type) {
      for (const j of [-1, 1])
        add(chrome, 0, -0.14, 2.255 * j, 1.95, 0.123, 0.17, bodyShape)
      for (let i = 0; i < 5; i++)
        add(chrome, 0, -0.08 + i * 0.043, -2.286, 1.16, 0.019, 0.025)
      add(chrome, 0, 0.201, 2.266, 1.48, 0.033, 0.025)
    }
    mesh(g, trim.bake(), colored)
    // Collapse fixed panels while leaving the driver door, wheels and occupants independent.
    for (const material of [paint, glass, dark, light, brake, chrome, cream]) {
      const panels = g.children.filter((m) => m.material === material)
      if (!panels.length) continue
      const geometry = mergeGeometries(
        panels.map((m) => {
          m.updateMatrix()
          const geo = m.geometry.index
            ? m.geometry.toNonIndexed()
            : m.geometry.clone()
          geo.deleteAttribute('uv')
          return geo.applyMatrix4(m.matrix)
        }),
      )
      g.remove(...panels)
      mesh(g, geometry, material)
    }
    hinge.name = 'hinge'
    for (const [key, material] of Object.entries(materials)) material.name = key
  }
  const shadow = blob(g, 3.5, 6.6, -0.57)
  const body = sim.createRigidBody(
    (route
      ? R.RigidBodyDesc.kinematicPositionBased()
      : R.RigidBodyDesc.dynamic()
    )
      .setTranslation(x, 0.61, z)
      .setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) })
      .setAngularDamping(1.9)
      .setLinearDamping(0.22)
      .setCcdEnabled(true),
  )
  sim.createCollider(
    R.ColliderDesc.cuboid(0.99, 0.28, 2.21).setMass(1250),
    body,
  )
  sim.createCollider(
    R.ColliderDesc.cuboid(0.82, 0.23, 1)
      .setTranslation(0, 0.54, 0.16)
      .setMass(65),
    body,
  )
  const controller = sim.createVehicleController(body)
  controller.indexUpAxis = 1
  controller.setIndexForwardAxis = 2
  const tires = []
  for (const z of [-1.43, 1.43])
    for (const x of [-0.9, 0.9]) {
      const i = tires.length
      controller.addWheel(V(x, 0.09, z), V(0, -1, 0), V(1, 0, 0), 0.39, 0.36)
      controller.setWheelSuspensionStiffness(i, [38, 33, 30][type])
      controller.setWheelMaxSuspensionTravel(i, 0.22)
      controller.setWheelSuspensionCompression(i, [4.6, 4.2, 4][type])
      controller.setWheelSuspensionRelaxation(i, [5.7, 5.3, 5][type])
      controller.setWheelMaxSuspensionForce(i, 18000)
      tires.push(mesh(g, type ? wheel : whitewall, colored, x, -0.24, z))
    }
  let steer = 0,
    throttle = 0
  return {
    hp: 300,
    driverHp: 100,
    driver,
    g,
    body,
    type,
    route,
    yaw,
    speed: 0,
    door: 0,
    controller,
    drive(dt, input) {
      if (this.route || (!input && body.isSleeping())) return
      const gas = this.hp > 0 ? input?.gas || 0 : 0,
        stop = input?.brake || 0
      throttle = damp(throttle, gas, gas ? 7 : 18, dt)
      const v = V().copy(body.linvel()).dot(heading(this.yaw))
      this.speed = v
      const braking =
        !this.hp ||
        !input ||
        (!input.drift && stop && v > 0.45) ||
        (gas && v < -0.45)
      steer = damp(
        steer,
        (-(input?.x || 0) * 0.53) / (1 + Math.abs(v) * 0.053),
        8,
        dt,
      )
      for (let i = 0; i < 4; i++) {
        controller.setWheelSteering(i, i < 2 ? steer : 0)
        controller.setWheelFrictionSlip(i, i > 1 && input?.drift ? 0.68 : 3.4)
        controller.setWheelEngineForce(
          i,
          braking
            ? 0
            : throttle * [3200, 2420, 2160][type] -
                (v > -9 ? (input?.drift ? 0 : stop) * 1650 : 0),
        )
        controller.setWheelBrake(
          i,
          braking ? 70 : input?.drift && i > 1 ? 29 : gas || stop ? 0 : 2,
        )
      }
      if (input) body.wakeUp()
      controller.updateVehicle(
        dt,
        R.QueryFilterFlags.EXCLUDE_DYNAMIC,
        undefined,
        (col) => col.parent()?.handle !== body.handle,
      )
      this.braking = braking && !!input
    },
    sync(dt, night) {
      g.position.copy(body.translation())
      g.quaternion.copy(body.rotation())
      const f = V(0, 0, -1).applyQuaternion(g.quaternion)
      this.yaw = Math.atan2(-f.x, -f.z)
      hinge.rotation.y = damp(hinge.rotation.y, -this.door * 1.18, 14, dt)
      brake.emissiveIntensity = this.braking ? 4 : night ? 1 : 0.1
      light.emissiveIntensity = night ? 4 : 0
      shadow.position.y = -Math.min(0.58, g.position.y - 0.023)
      tires.forEach((m, i) => {
        if (!this.route)
          m.position.y = 0.09 - controller.wheelSuspensionLength(i)
        m.rotation.order = 'YXZ'
        m.rotation.y = i < 2 ? steer : 0
        m.rotation.x -= (this.speed * dt) / 0.36
      })
    },
  }
}
