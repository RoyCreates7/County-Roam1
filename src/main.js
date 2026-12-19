import { qualityController } from './quality.js'
import { loadCast } from './actors.js'
import './style.css'
import { combat } from './combat.js'
import * as T from 'three'
import R from '@dimforge/rapier3d-compat'
import { V, turn, heading, local } from './art'
import { roads, islands, radius } from './county.js'
import { world } from './world'
import { lighting } from './lighting'
import { controls, engine } from './controls'
import { player } from './player'
import { traffic } from './traffic'
import { loadFleet, models } from './vehicle'
const $ = (id) => document.getElementById(id)
async function start() {
  await Promise.all([
    R.init(),
    loadFleet().catch(console.warn),
    loadCast().catch(console.warn),
  ])
  const renderer = new T.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  document.body.prepend(renderer.domElement)
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(56, 1, 0.05, 300)
  const quality = qualityController(devicePixelRatio)
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.fov = camera.aspect < 1 ? 75 : 56
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(quality.ratio)
    renderer.setSize(innerWidth, innerHeight, false)
  }
  window.onresize = resize
  resize()
  const sim = new R.World(V(0, -9.81, 0)),
    { s, doors } = world(scene, sim, R)
  const hero = player(scene, sim, R),
    ai = traffic(scene, sim, R, s),
    light = lighting(scene, s)
  s.finish()
  sim.step()
  const sound = engine(),
    dialog = document.querySelector('dialog')
  let car = null,
    near = null,
    transition = null,
    time = 15.67,
    night = false
  const wheel = $('wheel')
  const input = controls(interact, pause, () => {
    if (!car && !transition && !dialog.open) fight.toggle()
  })
  const fight = combat(scene, sim, R, hero, ai, camera, input, sound)
  hero.footstep = () => sound.step?.()
  const focus = V(90.2, 1.3, -168.95)
  function pause() {
    if (!hero.hp) return
    if (wheel.open) {
      wheel.close()
      return
    }
    if (dialog.open) dialog.close()
    else {
      dialog.showModal()
      sound(null, 0)
    }
  }
  dialog.oncancel = (e) => e.preventDefault()
  $('resume').onclick = pause
  $('skip').onclick = () => {
    time = (time + 6) % 24
    pause()
  }
  $('reset').onclick = () => {
    location.reload()
  }
  document.onvisibilitychange = () => {
    if (document.hidden && !dialog.open) {
      wheel.close()
      pause()
    }
  }
  function interact() {
    if (transition || dialog.open || wheel.open) return
    if (car && Math.abs(car.speed) > 2) return
    if (!car && !near) return
    if (!car && near.use) {
      near.use()
      near = null
      return
    }
    if (!car && near.pos) {
      near.open = !near.open
      return
    }
    const c = car || near
    // Check both sides and the rear before placing a character beside the vehicle.
    let outside
    for (const [u, v] of [
      [-1.72, 0],
      [1.72, 0],
      [0, 3],
    ]) {
      const [x, z] = local(c.g.position.x, c.g.position.z, c.yaw, u, v)
      const floor = sim.castRay(
        new R.Ray(V(x, c.g.position.y + 1, z), V(0, -1, 0)),
        3,
        true,
        R.QueryFilterFlags.ONLY_FIXED,
      )
      if (!floor) continue
      const y = c.g.position.y + 1 - floor.timeOfImpact
      if (y > c.g.position.y + 0.25) continue
      const blocked = sim.intersectionWithShape(
        V(x, y + 1, z),
        new T.Quaternion(),
        hero.col.shape,
        undefined,
        undefined,
        hero.col,
        c.body,
      )
      if (!blocked) {
        outside = V(x, y + 0.025, z)
        break
      }
    }
    if (!outside) return
    if (!car) {
      fight.equip(0)
      if (!c.claimed) {
        if (c.route || c.patrol) fight.report(c.patrol ? 3 : 2, false, c.patrol)
        c.claimed = true
      }
    }
    if (c.route) {
      c.route = false
      c.body.setBodyType(R.RigidBodyType.Dynamic, true)
      c.body.setLinvel(V(), true)
    }
    c.door = 1
    transition = {
      c,
      outside,
      start: hero.actor.position.clone(),
      exit: !!car,
      t: 0,
    }
    hero.col.setEnabled(false)
  }
  const beam = new T.SpotLight(0xffefcf, 0, 28, 0.55, 0.6, 1)
  scene.add(beam, beam.target)
  function step(dt) {
    input.read()
    const pos = car ? car.g.position : hero.actor.position
    for (const entity of [...ai.cars, hero]) {
      if (entity === hero && car) continue
      const q = entity.body.translation()
      if (q.y > -0.84) continue
      let nearest = roads[0][0].p,
        best = Infinity
      for (const road of roads)
        for (const { p } of road) {
          const d = (p.x - q.x) ** 2 + (p.z - q.z) ** 2
          if (d < best) {
            best = d
            nearest = p
          }
        }
      const reset = nearest.clone().add(V(0, 1.1, 0))
      entity.body.setTranslation(reset, true)
      if (entity === hero) entity.body.setNextKinematicTranslation(reset)
      else {
        entity.body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true)
        entity.body.setLinvel(V(), true)
        entity.body.setAngvel(V(), true)
      }
    }
    ai.tick(dt, pos)

    for (const d of doors) {
      if (car && d.name === 'KEYS AUTO' && d.pos.distanceTo(pos) < 6)
        d.open = true
      d.update(dt, pos)
    }
    if (!car && !transition) hero.walk(dt, input, input.yaw)
    fight.tick(dt, pos, car, transition)
    for (const c of ai.cars)
      c.drive(dt, c === car && !transition ? input : null)
    sim.step()
    for (const c of ai.cars) c.sync(dt, night)
    if (transition) {
      const tr = transition,
        { c, outside, start, exit } = tr
      tr.t += dt
      if (!exit && c.driver?.visible && tr.t > 0.22) {
        c.driver.visible = false
        ai.pedestrian(
          outside.x,
          outside.z,
          Math.abs(Math.sin(c.yaw)) > 0.5 ? 1 : 0,
          2,
        )
      }
      if (!exit && !tr.switched) {
        hero.actor.position.lerpVectors(start, outside, Math.min(1, tr.t * 2))
        hero.actor.animate(dt, 3)
      }
      if (tr.t > 0.5 && !tr.switched) {
        tr.switched = true
        if (exit) {
          car = null
          scene.add(hero.actor)
          hero.actor.scale.setScalar(1)
          hero.actor.position.copy(outside)
          hero.actor.rotation.set(0, c.yaw, 0)
          hero.body.setTranslation(outside.clone().add(V(0, 0.92, 0)), true)
          hero.body.setNextKinematicTranslation(hero.body.translation())
        } else {
          car = c
          c.g.add(hero.actor)
          hero.actor.scale.setScalar(0.82)
          hero.actor.position.set(-0.45, [-0.79, -0.71, -0.64][c.type], 0)
          hero.actor.rotation.set(0, 0, 0)
          hero.actor.animate(dt, 0, false, true)
          input.last = 0
        }
        c.door = 0
      }
      if (tr.t > 0.83) {
        transition = null
        hero.col.setEnabled(!car)
        input.jump = false
      }
    }
    if (car && performance.now() - input.last > 1400) {
      const speed = Math.abs(car.speed)
      if (speed > 0.55)
        input.yaw = turn(
          input.yaw,
          car.yaw,
          2.45 + Math.min(1.7, speed * 0.072),
          dt,
        )
      input.pitch = T.MathUtils.damp(input.pitch, 0.215, 2, dt)
    }
    time = (time + dt / 45) % 24
  }
  let hudElapsed = 1,
    chase = 0
  function draw(dt) {
    const p = car ? car.g.position : hero.actor.position
    night = light(time, p)
    renderer.toneMappingExposure = night ? 1.11 : 0.93
    beam.intensity = night && car ? 95 : 0
    if (car) {
      beam.position.copy(p).addScaledVector(heading(car.yaw), 2.4)
      beam.position.y += 0.35
      beam.target.position.copy(p).addScaledVector(heading(car.yaw), 14)
    }
    const portrait = camera.aspect < 1
    const speed = Math.abs(car?.speed || 0)
    const cruising = Math.min(1, speed / 30)
    chase = T.MathUtils.damp(chase, car ? 1 : 0, 5, dt)
    const fov =
      (portrait ? 70 : 54) + cruising * 6 - (fight.selected && !car ? 7 : 0)
    camera.fov = T.MathUtils.damp(camera.fov, fov, 6, dt)
    camera.updateProjectionMatrix()
    const subject = p.clone().add(V(0, car ? 1.27 : 1.34, 0))
    if (car)
      subject.addScaledVector(heading(car.yaw), Math.min(2, speed * 0.085))
    focus.lerp(subject, 1 - Math.exp(-(car ? 8 : 14) * dt))
    const dir = heading(input.yaw).multiplyScalar(-Math.cos(input.pitch))
    dir.y = Math.sin(input.pitch)
    // Ease from a shoulder view to a wider trailing camera. Sweep the whole
    // offset, including the shoulder, to keep walls between camera and street.
    const offset =
      (fight.selected ? 0.55 : portrait ? 0.24 : 0.43) * (1 - chase)
    const shoulder = V(offset, 0, 0).applyAxisAngle(V(0, 1, 0), input.yaw)
    const boom = T.MathUtils.lerp(
      portrait ? 3.25 : 2.18,
      7.55 + cruising * 0.8,
      chase,
    )
    const ray = dir.clone().multiplyScalar(boom).add(shoulder)
    const length = ray.length()
    ray.normalize()
    const hit = sim.castRay(
      new R.Ray(focus, ray),
      length,
      true,
      undefined,
      undefined,
      hero.col,
      car?.body,
    )
    const dist = hit ? Math.max(0.15, hit.timeOfImpact - 0.19) : length
    camera.position.copy(focus).addScaledVector(ray, dist)
    camera.lookAt(focus.clone().addScaledVector(shoulder, dist / length))
    hero.actor.visible = dist > 1 || !!car
    renderer.render(scene, camera)
    hudElapsed += dt
    if (hudElapsed < 0.085) return
    hudElapsed = 0
    const patrol = ai.cars.find((c) => c.patrol && c.route && c.hp > 0)
    const volume =
      patrol && ai.alert
        ? Math.max(0, 1 - p.distanceTo(patrol.g.position) / 60)
        : 0
    sound(car?.hp ? car : null, input.gas, volume)
    near = null
    let best = 4.3
    for (const c of [...doors, ...ai.cars]) {
      const d = p.distanceTo(c.pos || c.g.position)
      if (
        c.hp !== 0 &&
        d < best &&
        (!c.route || c.speed < 3) &&
        (!c.pos || d < 2.7)
      ) {
        near = c
        best = d
      }
    }
    if (!car) {
      const inside = (x, z) => Math.abs(p.x - x) < 2 && Math.abs(p.z - z) < 1.65
      if (inside(-18, 18.5) && hero.hp < 100)
        near = { label: 'Eat • restore health', use: () => fight.heal() }
      else if ((inside(18, -17) || inside(96, -181.9)) && !ai.alert)
        near = {
          label: 'Rest 6 hours',
          use: () => {
            time = (time + 6) % 24
            fight.heal()
          },
        }
      else if (inside(27, 18)) {
        const damaged = ai.cars.find(
          (c) =>
            !c.route &&
            c.hp < 300 &&
            c.g.position.distanceTo(doors[1].pos) < 13,
        )
        if (damaged)
          near = {
            label: 'Repair ' + models[damaged.type],
            use: () => (damaged.hp = 300),
          }
      }
    }
    document.body.classList.toggle('driving', !!car)
    $('use').hidden = !!transition || (!car && !near)
    $('use').innerHTML =
      '<kbd>E</kbd>' +
      (car
        ? Math.abs(car.speed) > 2
          ? 'Slow to exit'
          : 'Exit vehicle'
        : near?.use
          ? near.label
          : near?.pos
            ? (near.open ? 'Close ' : 'Open ') + near.name
            : near
              ? (near.route ? 'Take ' : 'Enter ') + models[near.type]
              : 'Interact')
    $('speed').textContent =
      car?.hp === 0
        ? 'STALLED'
        : car
          ? Math.round(Math.abs(car.speed) * 2.237) + ' MPH'
          : ''
    $('clock').innerHTML =
      '<b>' +
      (night ? '☾' : '☀') +
      '</b>' +
      [Math.floor(time), Math.floor(time * 60) % 60]
        .map((v) => String(v).padStart(2, '0'))
        .join(':')
    $('place').textContent =
      p.x > 46 && p.x < 172 && p.z < -137
        ? 'Banyan Lane'
        : Math.max(Math.abs(p.x), Math.abs(p.z)) > 55
          ? 'Coastal Hwy'
          : p.z < -8
            ? 'Bayview'
            : 'Pelican Key'
    map(p)
  }
  const ctx = $('map').getContext('2d')
  function map(p) {
    ctx.save()
    ctx.fillStyle = '#2a6375'
    ctx.fillRect(0, 0, 320, 320)
    ctx.translate(160, 160)
    ctx.scale(1.75, 1.75)
    ctx.translate(-p.x, -p.z)
    ctx.fillStyle = '#455649'
    for (const [x, z, w, h] of islands) {
      ctx.beginPath()
      for (let i = 0; i < 128; i++) {
        const a = (i * Math.PI) / 64
        ctx.lineTo(
          x + w * radius(a) * Math.cos(a),
          z + h * radius(a) * Math.sin(a),
        )
      }
      ctx.fill()
    }
    for (let w of [11, 7]) {
      ctx.strokeStyle = w === 11 ? '#283035' : '#c6c2b8'
      ctx.lineWidth = w
      for (const road of roads) {
        ctx.beginPath()
        ctx.moveTo(0, 0)
        for (const { p } of road) ctx.lineTo(p.x, p.z)
        ctx.closePath()
        ctx.stroke()
      }
    }
    if (ai.alert) {
      ctx.fillStyle = 'rgba(255,91,70,.24)'
      ctx.beginPath()
      ctx.arc(ai.lastKnown.x, ai.lastKnown.z, 32, 0, 7)
      ctx.fill()
    }
    doors.forEach(({ pos }, i) => {
      ctx.fillStyle = ['#ec9859', '#4e89ed', '#e26b81', '#f3b667'][i]
      ctx.beginPath()
      ctx.arc(pos.x, pos.z, 7, 0, 7)
      ctx.fill()
      ctx.fillStyle = 'white'
      ctx.font = 'bold 10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(['$', 'G', 'H', 'H'][i], pos.x, pos.z + 3)
    })
    ctx.fillStyle = '#4988ff'
    for (const entity of [
      ...fight.cops,
      ...ai.cars.filter((c) => c.patrol && c.route),
    ]) {
      if (entity.hp <= 0) continue
      ctx.beginPath()
      ctx.arc(entity.g.position.x, entity.g.position.z, 3.3, 0, 7)
      ctx.fill()
    }
    ctx.translate(p.x, p.z)
    ctx.fillStyle = 'white'
    ctx.font = 'bold 10px sans-serif'
    ctx.fillText('N', 0, -75)
    ctx.rotate(-input.yaw)
    ctx.beginPath()
    ctx.moveTo(0, -7)
    ctx.lineTo(5, 5)
    ctx.lineTo(0, 3)
    ctx.lineTo(-5, 5)
    ctx.closePath()
    ctx.fillStyle = '#19efc7'
    ctx.fill()
    ctx.strokeStyle = 'white'
    ctx.stroke()
    ctx.restore()
  }
  let last = performance.now(),
    acc = 0,
    frames = 0,
    sampleTime = 0,
    sampleFrames = 0
  function loop(now) {
    const elapsed = Math.max(0, (now - last) / 1000)
    const dt = Math.min(elapsed, 0.1)
    last = now
    if (!dialog.open && !wheel.open) {
      acc += dt
      while (acc >= 1 / 60 && hero.hp > 0) {
        step(1 / 60)
        acc -= 1 / 60
      }
      if (hero.hp > 0) draw(dt)
      sampleTime += elapsed
      sampleFrames++
      if (sampleTime >= 1) {
        $('perf').textContent =
          Math.round(sampleFrames / sampleTime) +
          ' FPS • Render scale ' +
          Math.round(quality.ratio * 100) +
          '%'
        sampleFrames = sampleTime = 0
      }
      if (quality.measure(dt)) {
        resize()
        ai.detail = quality.level
        for (const m of s.detail) m.visible = quality.level < 3
        renderer.shadowMap.autoUpdate = quality.level < 2
      }
      if (!renderer.shadowMap.autoUpdate)
        renderer.shadowMap.needsUpdate =
          ++frames % (quality.level === 4 ? 3 : 2) === 0
    }
    requestAnimationFrame(loop)
  }
  step(1 / 60)
  draw(0.016)
  $('loading').remove()
  if (import.meta.env.DEV)
    window.game = {
      ai,
      fight,
      hero,
      sim,
      input,
      doors,
      step,
      draw,
      interact,
      get car() {
        return car
      },
    }
  requestAnimationFrame(loop)
}
start().catch((e) => {
  console.error(e)
  $('loading').textContent = 'Unable to start • ' + e.message
})
