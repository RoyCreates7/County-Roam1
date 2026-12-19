import { resortShirt } from './shirt.js'
import { sampleStride } from './gait.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { V, mesh, box, standard, blob, damp, clamp } from './art.js'

const residents = []
const loader = new GLTFLoader()
export async function loadCast() {
  await Promise.all(
    [0, 1, 2].map(async (i) => {
      const { scene } = await loader.loadAsync(
        import.meta.env.BASE_URL +
          (i === 2 ? 'media/lead0.glb' : 'media/resident' + i + '.glb'),
      )
      scene.traverse((o) => {
        if (!o.isMesh) return
        o.castShadow = true
        o.receiveShadow = true
        o.material.roughness = 0.83
        if (/hair/.test(o.name)) {
          o.material.transparent = false
          o.material.alphaTest = 0.42
          o.material.depthWrite = true
        }
      })
      residents[i] = scene
    }),
  )
}
let count = 0
const Q = () => new T.Quaternion()
const axis = V(0, 1, 0)
export function cast(scene, color, hero, police) {
  const female = !hero && !police && ++count % 3 === 0
  const original = (hero && residents[2]) || residents[+female]
  if (!original) return null
  const g = new T.Group(),
    model = clone(original),
    bones = {}
  scene.add(g)
  g.add(model)
  const rest = {},
    poses = {}
  model.updateMatrixWorld(true)
  model.traverse((o) => {
    if (o.isBone) {
      const key = o.name.replace(/^mixamorig:?/, '')
      bones[key] = o
      rest[key] = o.getWorldQuaternion(Q())
      poses[key] = Q()
    }
    if (o.isMesh && o.name.includes('casual')) {
      o.material = o.material.clone()
      if (hero && residents[2] && o.material.map) {
        o.material.map = resortShirt(o.material.map)
        o.material.color.set(0xffffff)
      } else o.material.color.set(police ? 0x243454 : hero ? 0xd7cebf : color)
    }
  })
  const size = hero ? 0.98 : female ? 1.045 : 1.025
  model.scale.setScalar(size)
  model.rotation.y = Math.PI
  const pelvis = bones.Hips.position.clone()
  const shadow = blob(g, 1.18, 0.8)
  const dark = standard(0x16191b)
  if (hero || police) {
    g.gun = mesh(g, box, dark, 0, 0, 0, 0.056, 0.245, 0.092)
    g.gun.visible = police
    mesh(g.gun, box, dark, 0, 0.27, 0.68, 0.87, 0.21, 1.65)
    if (police) {
      const badge = mesh(
        g,
        box,
        standard(0xeec869),
        -0.094,
        1.395,
        -0.145,
        0.051,
        0.067,
        0.014,
      )
      mesh(g, box, dark, 0, 1.815, -0.06, 0.236, 0.025, 0.29)
    }
  }
  // Pose in model space. Undo the parent rotation so a bent elbow or knee
  // always points in the intended direction, independent of the bind pose.
  function pose(key, parent, delta) {
    const q = poses[key].copy(delta).multiply(rest[key])
    bones[key].quaternion
      .copy(parent ? poses[parent] : rest[key])
      .invert()
      .multiply(q)
  }
  const limbs = ['Left', 'Right'].map((side, i) => {
    const a = side + 'Arm',
      b = side + 'ForeArm',
      th = side + 'UpLeg',
      leg = side + 'Leg'
    const bind = (k) => axis.clone().applyQuaternion(rest[k])
    return {
      side,
      j: i ? -1 : 1,
      a,
      b,
      th,
      leg,
      upper: bind(a),
      lower: bind(b),
      hip: bind(th),
      shin: bind(leg),
    }
  })
  const dir = V(),
    rot = Q(),
    e = new T.Euler()
  function align(key, parent, from, x, y, z) {
    pose(
      key,
      parent,
      rot.setFromUnitVectors(from, dir.set(x, y, z).normalize()),
    )
  }
  let motion = 0,
    clock = 0,
    seat = false
  const gait = new Float32Array(12)
  let cycle = 0,
    blend = 0
  function arms(aim = false, pitch = 0, long = false) {
    for (const { side, a, b, upper, lower, j } of limbs) {
      if (seat || (aim && (j < 0 || long))) {
        const ang = seat ? -0.43 : -pitch
        align(
          a,
          side + 'Shoulder',
          upper,
          -j * 0.2,
          Math.sin(ang) - 0.26,
          Math.cos(ang),
        )
        align(b, a, lower, -j * 0.32, Math.sin(ang) + 0.19, Math.cos(ang))
      } else {
        const i = j < 0 ? 6 : 10
        const u = gait[i] * blend,
          v = gait[i + 1] * blend
        align(a, side + 'Shoulder', upper, j * 0.175, -Math.cos(u), Math.sin(u))
        align(
          b,
          a,
          lower,
          j * 0.065,
          -Math.cos(v),
          Math.sin(v) + 0.15 * (1 - blend),
        )
      }
      pose(
        side + 'Hand',
        b,
        rot.copy(poses[b]).multiply(rest[b].clone().invert()),
      )
    }
    if (g.gun?.visible) {
      const length = g.gun.scale.y
      const hand = bones.RightHand
      hand.updateWorldMatrix(true, false)
      g.worldToLocal(hand.getWorldPosition(g.gun.position))
      g.gun.rotation.x = Math.PI / 2 - pitch
      g.gun.position.addScaledVector(
        dir.set(0, -Math.sin(pitch), -Math.cos(pitch)),
        length * 0.32 + 0.05,
      )
    }
  }
  g.aim = (pitch, slot) => arms(true, pitch, slot !== 1)
  g.animate = (dt, speed, jump = false, sit = false) => {
    clock += dt
    seat = sit
    cycle =
      (cycle +
        (dt * speed) /
          (1.28 + Math.min(1, Math.max(0, (speed - 1) / 3.6)) * 1.73)) %
      1
    sampleStride(cycle, speed, gait)
    blend = damp(blend, !sit && !jump ? clamp(speed / 0.82, 0, 1) : 0, 15, dt)
    motion = damp(motion, clamp(speed / 5, 0, 1), 11, dt)
    const bob = blend * gait[0]
    bones.Hips.position.copy(pelvis)
    bones.Hips.position.y += sit ? 0 : jump ? -0.1 : bob - 0.026 * motion
    pose(
      'Hips',
      null,
      rot.setFromEuler(e.set(0, -gait[2] * blend, gait[1] * blend * 0.6)),
    )
    for (const key of [
      'Spine',
      'Spine1',
      'Spine2',
      'Neck',
      'Head',
      'LeftShoulder',
      'RightShoulder',
    ]) {
      const parent = bones[key].parent.name.replace(/^mixamorig:?/, '')
      pose(
        key,
        parent,
        rot.setFromEuler(
          e.set(
            key === 'Head' ? 0 : 0.105 * motion + 0.014 * Math.sin(clock * 2.2),
            -(gait[2] + gait[3]) * blend,
            0,
          ),
        ),
      )
    }
    for (const { side, j, th, leg, hip, shin } of limbs) {
      const i = j < 0 ? 4 : 8
      const upper = sit
        ? 1.51
        : jump
          ? 0.85 + j * 0.35
          : 0.06 * (1 - blend) + blend * gait[i]
      const lower = sit
        ? -0.13
        : jump
          ? -0.67
          : -0.06 * (1 - blend) + blend * gait[i + 1]
      const lift = Math.max(0, upper - lower - 0.38) * 0.56
      align(th, 'Hips', hip, j * 0.035, -Math.cos(upper), Math.sin(upper))
      align(leg, th, shin, j * 0.021, -Math.cos(lower), Math.sin(lower))
      pose(
        side + 'Foot',
        leg,
        rot.setFromEuler(e.set(lift * 0.74, j * 0.07, 0)),
      )
    }
    shadow.visible = !jump && !sit
    arms()
  }
  g.animate(0, 0)
  return g
}
