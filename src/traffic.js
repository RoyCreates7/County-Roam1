import { lanes, laneAt, sample } from './county.js'
import {
  box,
  flat,
  signTexture,
  Parts,
  colored,
  mesh,
  ball as head,
  V,
  heading,
  local,
  ball,
  standard,
  damp,
  random,
  pick,
} from './art'
import { approach, advance } from './routes.js'
import { person } from './player'
import { vehicle } from './vehicle'
export function traffic(scene, sim, R, s) {
  const cars = [],
    people = [],
    signals = [],
    walkLights = []
  for (let i = 0; i < 3; i++)
    cars.push(
      vehicle(
        scene,
        sim,
        R,
        i,
        [-4.61, 4.6, 17][i],
        [16.4, 27, 4.5][i],
        i === 2 ? -Math.PI / 2 : 0,
        [0xe79321, 0x4597df, 0xf0dbb4][i],
      ),
    )
  for (const [x, z, type, yaw, c] of [
    [88, -171.3, 2, Math.PI, 0x452a27],
    [63.5, -172, 1, 0, 0x42515d],
    [136, -171, 0, Math.PI, 0xb77421],
    [128.5, -154, 1, 0, 0xc8bfb2],
  ]) {
    cars.push(vehicle(scene, sim, R, type, x, z, yaw, c))
  }
  s.parking.slice(0, 3).forEach(({ q, yaw }, i) => {
    cars.push(
      vehicle(
        scene,
        sim,
        R,
        i % 3,
        q.x,
        q.z,
        yaw,
        [0x294559, 0x812e29, 0xd5d0c2][i % 3],
      ),
    )
  })
  lanes.forEach((lane, i) => {
    for (let k = 0; k < 3; k++) {
      const distance = lane.length - [23 + i * 2, 82, 285][k]
      const { p, yaw } = sample(lane, distance)
      const car = vehicle(
        scene,
        sim,
        R,
        (i + k) % 3,
        p.x,
        p.z,
        yaw,
        pick([0x297487, 0xeab340, 0xefefeb, 0x752344]),
        true,
      )
      Object.assign(car, { lane, distance })
      cars.push(car)
    }
  })
  const patrol = cars.find(
    (c) => c.route && c.type === 1 && c.distance > c.lane.length - 38,
  )
  patrol.patrol = true
  const stripe = standard(0x151d28)
  mesh(patrol.g, box, stripe, 0, 1.063, 0, 1.29, 0.08, 0.225)
  const lights = [-1, 1].map((j, i) => {
    const lamp = standard(0x171927, { emissive: i ? 0x1745ff : 0xff1425 })
    mesh(patrol.g, box, lamp, j * 0.304, 1.134, 0, 0.57, 0.087, 0.195)
    const logo = mesh(
      patrol.g,
      flat,
      standard(0xffffff, { map: signTexture('POLICE', '#152437', '#ffffff') }),
      j * 1.024,
      0.04,
      0,
      1.6,
      0.302,
      1,
      false,
    )
    logo.rotation.y = (j * Math.PI) / 2
    return lamp
  })
  for (let x of [0])
    for (let z of [0])
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2
        function at(u, v, y) {
          const [X, Z] = local(x, z, a, u, v)
          return [X, y, Z]
        }
        s.pole(0x34363c, ...at(6.5, -6.5, 2.8), 0.13, 5.6)
        s.block(0x363739, ...at(4, -6.5, 5.5), 5, 0.12, 0.12, a)
        s.block(0x222328, ...at(2, -6.5, 4.85), 0.52, 1.32, 0.35, a)
        const walk = (walkLights[k % 2] ??= standard(0x111111, {
          emissive: 0x39ffbb,
        }))
        s.block(0x1c2424, ...at(6.5, -6.5, 2.6), 0.47, 0.56, 0.27, a)
        s.block(
          0xffffff,
          ...at(6.5, -6.34, 2.6),
          0.28,
          0.32,
          0.05,
          a,
          walk,
          false,
        )
        for (let l = 0; l < 3; l++) {
          const mat = (signals[(k % 2) * 3 + l] ??= standard(0x252525, {
            emissive: [0xff1320, 0xffab12, 0x08ff68][l],
          }))
          s.put(
            ball,
            0xffffff,
            ...at(2, -6.28, 5.25 - l * 0.4),
            0.33,
            0.33,
            0.19,
            a,
            mat,
            false,
          )
        }
      }
  const distant = new Parts()
    .box(0x3b485e, 0, 0.47, 0, 0.45, 0.88, 0.28)
    .box(0x296994, 0, 1.19, 0, 0.58, 0.64, 0.33)
    .add(head, 0xb57651, 0, 1.71, 0, 0.34, 0.41, 0.36)
    .bake()
  function pedestrian(x, z, axis = 0, flee = 0) {
    const g = person(scene, pick([0xc34f43, 0x27a99e, 0xffb934, 0xd5cded]))
    g.position.set(x, 0.1, z)
    g.scale.setScalar(0.93)
    const proxy = mesh(scene, distant, colored)
    proxy.scale.copy(g.scale)
    people.push({
      hp: 100,
      g,
      proxy,
      axis,
      dir: Math.random() < 0.5 ? -1 : 1,
      flee,
    })
  }
  for (let j of [-1, 1])
    for (let k of [-32, -17, 24, 34]) {
      pedestrian(j * 8, k)
      pedestrian(k, j * 8, 1)
    }
  for (const [x, z] of [
    [73, -167.83],
    [114, -158.25],
    [146, -167.83],
  ]) {
    pedestrian(x, z, 1)
    const n = people.at(-1)
    n.lane = true
    n.g.position.y = 0
  }
  const trafficState = { cars, tick, pedestrian, people, alert: 0, detail: 0 }
  let time = 0
  function tick(dt, p) {
    time = (time + dt) % 22
    for (let i = 0; i < 2; i++)
      lights[i].emissiveIntensity =
        trafficState.alert && patrol.route && Math.floor(time * 8) % 2 === i
          ? 5
          : 0.12
    const phase = (i) => (time + 11 * i) % 22
    walkLights.forEach((m, i) => {
      m.emissive.set(phase(i) < 8 ? 0x39ffbb : 0xff2200)
      m.emissiveIntensity = 2
    })
    signals.forEach((m, i) => {
      const t = phase(Math.floor(i / 3))
      m.emissiveIntensity = i % 3 === (t < 8 ? 2 : t < 10 ? 1 : 0) ? 3 : 0
    })
    // Reserve the junction through a turn, including the crosswalk.
    let crossing = cars.find((c) => c.route && c.turn && c.hp)
    for (const car of cars) {
      const { g, body, yaw } = car
      g.visible =
        p.distanceToSquared(g.position) < (112 - trafficState.detail * 12) ** 2
      if (!car.route) continue
      const f = heading(yaw),
        axis = Math.abs(f.x) > 0.5 ? 1 : 0
      const here = V().copy(body.translation())
      car.panic = Math.max(0, (car.panic || 0) - dt)
      const responding = car.patrol && trafficState.alert > 0
      let target = responding ? 12 : car.panic ? 10 : 8
      // Maintain a braking gap to people crossing and slower traffic.
      for (const n of people) {
        if (n.hp <= 0 || (!n.g.visible && !n.proxy.visible)) continue
        const delta = V().subVectors(n.g.position, here)
        const ahead = delta.dot(f)
        if (
          ahead > 0 &&
          ahead < 14 &&
          Math.abs(delta.x * f.z - delta.z * f.x) < 1.85
        )
          target = Math.min(target, (ahead - 3.65) * 1.4)
      }
      if (
        !responding &&
        trafficState.alert &&
        patrol.route &&
        patrol.g.position.distanceToSquared(here) < 100
      )
        target = Math.min(target, 4)
      const left = car.lane.length - car.distance
      if (
        !car.turn &&
        left > 1.8 &&
        left < 15 &&
        phase(axis) >= 8 &&
        !responding
      )
        target = Math.min(target, (left - 3.7) * 1.6)
      if (!car.turn && left < 14 && left > 0 && crossing && crossing !== car)
        target = Math.min(target, (left - 3.7) * 1.65)
      if (responding && here.distanceTo(trafficState.lastKnown) < 12) target = 3
      for (const other of [
        p,
        ...cars.filter((c) => c !== car).map((c) => c.g.position),
      ]) {
        const delta = V().subVectors(other, here),
          ahead = delta.dot(f)
        if (
          ahead > 0 &&
          ahead < 13 &&
          Math.abs(delta.x * f.z - delta.z * f.x) < 2
        )
          target = Math.min(target, (ahead - (other === p ? 3.4 : 5.3)) * 1.75)
      }
      if (!car.turn && left <= 0) {
        let targetRoad = null
        if (responding) {
          // Estimate along-road cost from the junction instead of cutting across water.
          let best = Infinity
          for (const lane of lanes) {
            if (lane.start.distanceTo(here) < 5) continue
            for (let i = 0; i < lane.curve.points.length; i += 4) {
              const cost =
                lane.curve.points[i].distanceTo(trafficState.lastKnown) * 6 +
                2.6 * i
              if (cost < best) {
                best = cost
                targetRoad = lane.start
              }
            }
          }
        }
        car.turn = approach(here, f, targetRoad)
      }
      if (car.turn) {
        crossing = car
        target = Math.min(target, 6)
      }
      if (!car.hp) target = 0
      car.braking = target < car.speed - 0.2
      car.speed = damp(car.speed, Math.max(0, target), car.braking ? 9 : 2, dt)
      if (car.turn) {
        const { position, rotation } = advance(car.turn, car.speed * dt)
        here.copy(position)
        body.setNextKinematicRotation(rotation)
        if (car.turn.t === 1) {
          car.lane = laneAt(car.turn.end)
          car.distance = 0
          car.turn = null
        }
      } else {
        car.distance = Math.min(car.lane.length, car.distance + car.speed * dt)
        const { p, yaw } = sample(car.lane, car.distance)
        here.copy(p)
        body.setNextKinematicRotation({
          x: 0,
          y: Math.sin(yaw / 2),
          z: 0,
          w: Math.cos(yaw / 2),
        })
      }
      body.setNextKinematicTranslation(here)
    }
    for (const npc of people) {
      const { g, axis } = npc,
        pos = g.position
      if (npc.hp <= 0) continue
      const range = pos.distanceToSquared(p)
      g.visible = range < (20 - trafficState.detail * 2.5) ** 2
      npc.proxy.visible = !g.visible && range < 2500
      if (range >= 2500) continue
      const key = axis ? 'x' : 'z'
      let speed = 1.75
      for (const c of cars)
        if (c.g.position.distanceToSquared(pos) < 13 && Math.abs(c.speed) > 1) {
          npc.flee = 1.5
          npc.dir = Math.sign(pos[key] - c.g.position[key]) || 1
        }
      if (npc.flee > 0) {
        speed = 5
        npc.flee -= dt
      } else if (npc.lane) {
        if (pos.x > 153) npc.dir = -1
        if (pos.x < 63) npc.dir = 1
      } else if (Math.abs(pos[key]) > 36) npc.dir = -Math.sign(pos[key])
      else if (
        pos[key] * npc.dir < -6 &&
        pos[key] * npc.dir > -6.3 &&
        phase(axis) > 1.6
      )
        speed = 0
      pos[key] += speed * dt * npc.dir
      g.rotation.y = (axis ? Math.PI / 2 : 0) + (npc.dir > 0 ? Math.PI : 0)
      if (g.visible) g.animate(dt, speed)
      else {
        npc.proxy.position.copy(pos)
        npc.proxy.rotation.copy(g.rotation)
      }
    }
  }
  return trafficState
}
