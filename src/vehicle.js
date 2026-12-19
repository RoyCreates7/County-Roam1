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
const tire = new T.CylinderGeometry(0.5, 0.5, 1, 22)
const wheels = new Parts()
  .add(tire, 0x15161b, 0, 0, 0, 0.72, 0.29, 0.72, 0, 0, Math.PI / 2)
  .add(tire, 0x454650, 0, 0, 0, 0.52, 0.3, 0.52, 0, 0, Math.PI / 2)
for (let k = 0; k < 5; k++)
  wheels.box(0x88919a, 0, 0, 0, 0.31, 0.48, 0.044, k * 0.628)
const wheel = wheels.bake()
export function vehicle(scene, sim, R, type, x, z, yaw, color, route) {
  const g = new T.Group()
  scene.add(g)
  const driver = route
    ? mesh(
        g,
        new Parts()
          .box(0x34516e, 0, 0, 0, 0.48, 0.53, 0.28)
          .add(ball, 0xbb7758, 0, 0.39, 0, 0.32, 0.38, 0.33)
          .bake(),
        colored,
        -0.44,
        0.29,
        0.15,
      )
    : null
  const suv = type === 2,
    h = [0.48, 0.59, 0.77][type],
    paint = standard(color, { metalness: 0.59, roughness: 0.215 }),
    dark = standard(0x151823),
    glass = standard(0x294358, {
      metalness: 0.45,
      roughness: 0.14,
      transparent: true,
      opacity: 0.73,
    })
  const brake = standard(0xdb1024, { emissive: 0xff0811 }),
    light = standard(0xfffee6, { emissive: 0xffe6be })
  const add = (mat, x, y, z, w, H, d, geo = box) =>
    mesh(g, geo, mat, x, y, z, w, H, d)
  add(paint, 0, 0.04, 0, 2, 0.59, 4.5, bodyShape)
  add(dark, 0, -0.21, 0, 2, 0.13, 4.54)
  add(paint, 0, 0.29, -1.53, 1.93, 0.14, 1.39, bodyShape).rotation.x = -0.075
  add(paint, 0, 0.29, 1.64, 1.96, 0.18, 1.14, bodyShape)
  add(paint, 0, 0.37 + h, 0.25, 1.68, 0.105, suv ? 2.8 : 1.62, bodyShape)
  add(
    glass,
    0,
    0.35 + h * 0.5,
    suv ? -1.22 : -0.894,
    1.68,
    suv ? 0.88 : Math.hypot(0.69, h),
    0.05,
  ).rotation.x = suv ? -0.26 : -Math.atan(0.69 / h)
  add(
    glass,
    0,
    0.35 + h * 0.5,
    suv ? 1.7 : 1.37,
    1.68,
    suv ? 0.85 : Math.hypot(0.62, h),
    0.06,
  ).rotation.x = suv ? 0.18 : Math.atan(0.62 / h)
  // Side window profiles and sloped body-coloured pillars.
  const front = suv ? -1.15 : -0.56,
    back = suv ? 1.65 : 1.06
  function pane(parent, j, start, end, bottomStart, bottomEnd, offset = 0) {
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          j * 0.94 + offset,
          0.35,
          bottomStart - offset * 0.89,
          j * 0.94 + offset,
          0.35,
          bottomEnd - offset * 0.89,
          j * 0.818 + offset,
          0.37 + h,
          end - offset * 0.89,
          j * 0.818 + offset,
          0.37 + h,
          start - offset * 0.89,
        ],
        3,
      ),
    )
    geo.setIndex([0, 1, 2, 0, 2, 3])
    geo.computeVertexNormals()
    glass.side = T.DoubleSide
    mesh(parent, geo, glass)
  }
  for (const j of [-1, 1]) {
    for (const [top, low] of [
      [front, suv ? -1.36 : -1.24],
      [back, suv ? 1.78 : 1.68],
    ]) {
      const pillar = add(
        paint,
        0.866 * j,
        0.36 + h * 0.5,
        (top + low) / 2,
        0.14,
        Math.hypot(h, top - low) + 0.06,
        0.125,
      )
      pillar.rotation.x = Math.atan((top - low) / h)
    }
    pane(g, j, 0.55, back, 0.55, suv ? 1.78 : 1.68)
  }
  const hinge = new T.Group()
  g.add(hinge)
  hinge.position.set(-0.99, 0, -0.88)
  mesh(hinge, box, paint, 0, 0.065, 0.72, 0.09, 0.56, 1.45)
  pane(hinge, -1, front, 0.55, suv ? -1.36 : -1.24, 0.55, 0.99)
  const trim = new Parts()
  for (const j of [-1, 1]) {
    if (j > 0) pane(g, j, front, 0.55, suv ? -1.36 : -1.24, 0.55)
    trim.box(0x171822, j * 0.9, 0.35 + h * 0.5, 0.62, 0.11, h, 0.14)
    trim.box(0x161721, j * 0.99, -0.2, 0, 0.11, 0.085, 2.4)
    trim.box(0x161922, j * 0.98, 0.27, 0.34, 0.13, 0.05, 0.26)
    trim.box(0x191c23, j * 1.075, 0.45, -0.72, 0.24, 0.135, 0.19)
    trim.box(0x151621, j * 0.48, 0.4, 0.53, 0.56, 0.66, 0.18)
    trim.box(0x17181d, j * 0.6, -0.13, 2.29, 0.32, 0.11, 0.08)
    add(brake, j * 0.62, 0.22, 2.246, 0.64, 0.115, 0.065)
    add(light, j * 0.65, 0.18, -2.244, 0.56, 0.145, 0.06)
  }
  trim.box(0x16171e, 0, 0.016, -2.25, 1.41, 0.24, 0.06)
  trim.box(0x202029, 0, 0.205, 2.23, 1.95, 0.21, 0.026)
  if (!type) trim.box(0x17191c, 0, 0.455, 2.16, 1.94, 0.07, 0.32)
  mesh(g, trim.bake(), colored)
  add(
    standard(0xffffff, { map: signTexture('MARLIN', '#fff7cc', '#18222a', 3) }),
    0,
    -0.024,
    2.248,
    0.49,
    0.16,
    0.01,
    flat,
  )
  // Collapse fixed panels while leaving the driver door, wheels and occupants independent.
  for (const material of [paint, glass, light, brake]) {
    const panels = g.children.filter((m) => m.material === material)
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
    for (const x of [-0.91, 0.91]) {
      const i = tires.length
      controller.addWheel(V(x, 0.09, z), V(0, -1, 0), V(1, 0, 0), 0.39, 0.36)
      controller.setWheelSuspensionStiffness(i, 34)
      controller.setWheelMaxSuspensionTravel(i, 0.22)
      controller.setWheelSuspensionCompression(i, 4)
      controller.setWheelSuspensionRelaxation(i, 5)
      controller.setWheelMaxSuspensionForce(i, 18000)
      tires.push(mesh(g, wheel, colored, x, -0.24, z))
    }
  let steer = 0
  return {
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
      const gas = input?.gas || 0,
        stop = input?.brake || 0
      const v = V().copy(body.linvel()).dot(heading(this.yaw))
      this.speed = v
      const braking =
        !input || (!input.drift && stop && v > 0.45) || (gas && v < -0.45)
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
            : gas * [3200, 2420, 2160][type] -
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
