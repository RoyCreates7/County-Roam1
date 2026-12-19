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
} from './art'
const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.22)
export function person(scene, shirt = 0x192235, hero = false) {
  const g = new T.Group()
  scene.add(g)
  const skin = standard(0xb36e4e),
    top = standard(shirt),
    jean = standard(0x374257),
    black = standard(0x1b1a20),
    white = standard(0xfff5e2)
  const torso = mesh(g, rounded, top, 0, 1.19, 0, 0.51, 0.64, 0.32)
  mesh(g, tube, skin, 0, 1.53, 0, 0.18, 0.2, 0.18)
  mesh(g, ball, skin, 0, 1.72, 0, 0.34, 0.41, 0.36)
  mesh(g, ball, black, 0, 1.78, 0.065, 0.35, 0.32, 0.31)
  if (hero) {
    mesh(g, ball, black, 0, 1.88, 0, 0.39, 0.235, 0.405)
    mesh(g, ball, black, 0, 1.83, 0.18, 0.38, 0.046, 0.31)
    for (const j of [-1, 1])
      mesh(g, ball, skin, j * 0.16, 1.72, 0, 0.065, 0.12, 0.08)
    mesh(
      g,
      flat,
      standard(0xffffff, {
        map: signTexture('ROAM', '#172036', '#ffcb73', 2, 'MARLIN COUNTY'),
      }),
      0,
      1.31,
      0.162,
      0.42,
      0.21,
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
    arm.position.set(j * 0.32, 1.43, 0)
    leg.position.set(j * 0.147, 0.91, 0)
    knee.position.y = -0.41
    mesh(arm, ball, top, 0, -0.09, 0, 0.24, 0.395, 0.34)
    if (hero && j === -1)
      mesh(arm, tube, black, 0, -0.494, 0, 0.162, 0.085, 0.162)
    mesh(arm, tube, skin, 0, -0.33, 0, 0.147, 0.38, 0.147)
    mesh(arm, ball, skin, 0, -0.57, -0.035, 0.145, 0.29, 0.16)
    mesh(leg, rounded, jean, 0, -0.19, 0, 0.248, 0.48, 0.298)
    mesh(knee, rounded, jean, 0, -0.17, 0, 0.23, 0.414, 0.26)
    mesh(knee, rounded, white, 0, -0.416, -0.065, 0.25, 0.17, 0.41)
    return { j, leg, knee, arm }
  })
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
      arm.rotation.x = sit ? 1.35 : jump ? -0.76 : -swing * 0.84 + 0.055
    }
  }
  return g
}
export function player(scene, sim, R) {
  const actor = person(scene, undefined, true)
  const body = sim.createRigidBody(
    R.RigidBodyDesc.kinematicPositionBased().setTranslation(-7.85, 1.02, 18),
  )
  const col = sim.createCollider(R.ColliderDesc.capsule(0.6, 0.32), body)
  const ctrl = sim.createCharacterController(0.013)
  ctrl.enableAutostep(0.24, 0.15, false)
  ctrl.enableSnapToGround(0.27)
  const vel = V()
  let grounded = true
  return {
    actor,
    body,
    col,
    walk(dt, input, yaw) {
      const move = V(input.x, 0, -input.y)
        .clampLength(0, 1)
        .applyAxisAngle(V(0, 1, 0), yaw)
        .multiplyScalar(input.fast ? 7 : 3.4)
      vel.x = damp(vel.x, move.x, 15, dt)
      vel.z = damp(vel.z, move.z, 15, dt)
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
      actor.animate(dt, Math.hypot(vel.x, vel.z), !grounded)
    },
  }
}
