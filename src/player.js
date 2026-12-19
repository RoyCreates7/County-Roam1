import { cast } from './actors.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {
  ball,
  box,
  flat,
  tube,
  mesh,
  standard,
  blob,
  V,
  turn,
  damp,
  signTexture,
} from './art.js'
function contour(rows) {
  return new T.LatheGeometry(
    rows.map(([radius, y]) => new T.Vector2(radius, y)),
    12,
  )
}
const chest = contour([
  [0, -0.34],
  [0.23, -0.34],
  [0.215, -0.22],
  [0.224, -0.1],
  [0.25, 0.08],
  [0.25, 0.21],
  [0.21, 0.28],
  [0.096, 0.32],
  [0, 0.32],
])
const thigh = contour([
  [0, -0.44],
  [0.094, -0.44],
  [0.098, -0.37],
  [0.116, -0.16],
  [0.117, 0.035],
  [0, 0.075],
])
const shin = contour([
  [0, -0.38],
  [0.092, -0.38],
  [0.087, -0.33],
  [0.097, -0.3],
  [0.09, -0.25],
  [0.105, -0.12],
  [0.093, 0.02],
  [0, 0.05],
])
const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.22)
export function person(scene, shirt = 0x192235, hero = false, police = false) {
  const actor = cast(scene, shirt, hero, police)
  if (actor) return actor
  const g = new T.Group()
  scene.add(g)
  const skin = standard(0xb36e4e),
    top = standard(shirt),
    jean = standard(0x374257),
    black = standard(0x1b1a20),
    white = standard(0xfff5e2)
  mesh(g, rounded, jean, 0, 0.902, 0, 0.434, 0.176, 0.28)
  const torso = mesh(g, chest, top, 0, 1.19, 0, 1, 1, 0.64)
  mesh(g, tube, skin, 0, 1.53, 0, 0.18, 0.2, 0.18)
  mesh(g, ball, skin, 0, 1.72, 0, 0.263, 0.33, 0.283)
  mesh(g, ball, black, 0, 1.78, 0.065, 0.27, 0.28, 0.223)
  if (hero || police) {
    for (const j of [-1, 1])
      mesh(g, ball, black, j * 0.06, 1.732, -0.132, 0.035, 0.018, 0.013)
    mesh(g, ball, skin, 0, 1.69, -0.136, 0.048, 0.076, 0.058)
    mesh(g, ball, black, 0, 1.6, -0.045, 0.192, 0.086, 0.16)
  }
  if (police) {
    mesh(g, tube, black, 0, 1.858, 0, 0.302, 0.11, 0.32)
    mesh(g, ball, black, 0, 1.82, -0.137, 0.302, 0.037, 0.23)
    mesh(g, box, standard(0xffcd6b), -0.109, 1.351, -0.151, 0.059, 0.076, 0.018)
    mesh(g, tube, black, 0, 0.962, 0, 0.472, 0.095, 0.337)
  }
  if (hero) {
    mesh(g, ball, black, 0, 1.836, 0, 0.31, 0.198, 0.316)
    mesh(g, ball, black, 0, 1.807, 0.159, 0.278, 0.033, 0.228)
    for (const j of [-1, 1])
      mesh(g, ball, skin, j * 0.132, 1.72, 0, 0.065, 0.12, 0.08)
    mesh(
      g,
      flat,
      standard(0xffffff, {
        map: signTexture('ROAM', '#172036', '#ffcb73', 2, 'MARLIN COUNTY'),
      }),
      0,
      1.31,
      0.162,
      0.304,
      0.152,
      1,
      false,
    )
  }
  const limbs = [-1, 1].map((j) => {
    const arm = new T.Group(),
      leg = new T.Group(),
      knee = new T.Group()
    g.add(arm, leg)
    leg.add(knee)
    arm.position.set(j * 0.255, 1.416, 0)
    leg.position.set(j * 0.112, 0.91, 0)
    knee.position.y = -0.41
    mesh(arm, ball, top, 0, -0.09, 0, 0.172, 0.368, 0.22)
    if (hero && j === -1)
      mesh(arm, tube, black, 0, -0.494, 0, 0.115, 0.063, 0.115)
    mesh(arm, tube, skin, 0, -0.33, 0, 0.112, 0.38, 0.112)
    mesh(arm, ball, skin, 0, -0.57, -0.035, 0.103, 0.217, 0.131)
    mesh(leg, thigh, jean, 0, 0, 0, 1, 1, 1.17)
    mesh(knee, shin, jean, 0, 0, 0, 0.97, 1, 1.17)
    mesh(knee, rounded, white, 0, -0.416, -0.065, 0.184, 0.155, 0.323)
    return { j, leg, knee, arm }
  })
  if (hero || police) {
    const arm = limbs[1].arm
    g.gun = mesh(
      arm,
      rounded,
      standard(0x242b36, { metalness: 0.64 }),
      0,
      -0.68,
      -0.105,
      0.071,
      0.25,
      0.092,
    )
    g.gun.visible = police
    const handle = mesh(g.gun, box, black, 0, 0.29, 0.7, 0.85, 0.16, 1.7)
    const sight = mesh(g.gun, box, black, 0, 0.09, -0.67, 0.84, 0.24, 0.49)
    g.aim = (pitch, slot) => {
      handle.scale.y = 0.065 / g.gun.scale.y
      sight.visible = slot !== 1
      if (slot !== 1) {
        limbs[0].arm.rotation.x = 1.51 - pitch
        limbs[0].arm.rotation.z = 0.59
      }
      arm.rotation.x = Math.PI / 2 - pitch
      arm.rotation.z = -0.16

      g.gun.position.y = -0.55 - g.gun.scale.y * 0.29
    }
  }
  const sh = blob(g, 1.36, 0.91)
  let phase = 0
  g.animate = (dt, speed, jump = false, sit = false) => {
    phase += dt * (speed * 1.4 + 2)
    const stride = Math.min(speed * 0.23, 1)
    torso.position.y =
      1.19 + 0.012 * Math.sin(phase) + stride * 0.04 * Math.abs(Math.sin(phase))
    sh.visible = !sit && !jump
    for (const { j, leg, knee, arm } of limbs) {
      const swing = j * Math.sin(phase) * stride
      leg.rotation.x = sit ? 1.45 : jump ? 0.6 + j * 0.4 : swing
      knee.rotation.x = sit
        ? -1.32
        : jump
          ? -0.81
          : Math.min(0, -j * Math.cos(phase) * stride)
      arm.rotation.z = j * 0.087
      arm.rotation.x = sit ? 1.35 : jump ? -0.76 : -swing * 0.84 + 0.055
    }
  }
  return g
}
export function player(scene, sim, R) {
  const actor = person(scene, undefined, true)
  actor.rotation.y = -0.52
  const body = sim.createRigidBody(
    R.RigidBodyDesc.kinematicPositionBased().setTranslation(
      90.2,
      0.96,
      -168.95,
    ),
  )
  const col = sim.createCollider(R.ColliderDesc.capsule(0.6, 0.32), body)
  const ctrl = sim.createCharacterController(0.013)
  ctrl.enableAutostep(0.24, 0.15, false)
  ctrl.enableSnapToGround(0.27)
  const vel = V()
  let grounded = true,
    stride = 0
  return {
    actor,
    body,
    col,
    walk(dt, input, yaw) {
      const move = V(input.x, 0, -input.y)
        .clampLength(0, 1)
        .applyAxisAngle(V(0, 1, 0), yaw)
        .multiplyScalar(input.fast ? 6.35 : 2.1)
      vel.x = damp(vel.x, move.x, 9, dt)
      vel.z = damp(vel.z, move.z, 9, dt)
      if (move.lengthSq() > 0.01)
        actor.rotation.y = turn(
          actor.rotation.y,
          Math.atan2(-move.x, -move.z),
          14,
          dt,
        )
      vel.y = input.jump && grounded ? 6 : grounded ? -0.7 : vel.y - 17 * dt
      input.jump = false
      ctrl.computeColliderMovement(col, vel.clone().multiplyScalar(dt))
      grounded = ctrl.computedGrounded()
      const next = V().copy(body.translation()).add(ctrl.computedMovement())
      body.setNextKinematicTranslation(next)
      actor.position.copy(next)
      actor.position.y -= 0.92
      const movement = ctrl.computedMovement()
      const distance = Math.hypot(movement.x, movement.z)
      if (grounded) {
        stride += distance
        if (stride > (input.fast ? 1.38 : 0.81)) {
          stride = 0
          this.footstep?.()
        }
      }
      actor.animate(dt, distance / dt, !grounded)
    },
  }
}
