import { dispatchState } from './dispatch.js'
import * as T from 'three'
import { V, box, mesh, standard, heading } from './art.js'
import { person } from './player.js'

const weapons = [
  { name: 'Unarmed' },
  { name: 'Pistol', damage: 45, delay: 0.32, range: 42, length: 0.25 },
  { name: 'Carbine', damage: 30, delay: 0.125, range: 58, length: 0.65 },
  { name: 'Shotgun', damage: 112, delay: 0.8, range: 16, length: 0.78 },
]
const $ = (id) => document.getElementById(id)
export function combat(scene, sim, R, hero, ai, camera, input, sound) {
  const wheel = $('wheel'),
    life = $('life').firstElementChild
  const cops = [],
    reserve = []
  const tracer = mesh(
    scene,
    box,
    new T.MeshBasicMaterial({ color: 0xffd680 }),
    0,
    0,
    0,
    0.018,
    0.018,
    1,
    false,
  )
  tracer.visible = false
  let reinforcement = false,
    slot = 0,
    cooldown = 0,
    stars = 0,
    radio = dispatchState(ai),
    currentCar,
    dispatch = 0,
    flash = 0,
    hurt = 0,
    previous = 0
  hero.hp = 100
  function equip(i) {
    slot = i
    hero.actor.gun.visible = i > 0
    hero.actor.gun.scale.y = weapons[i].length || 0.24
    $('aim').hidden = $('fire').hidden = !i
    $('weapons').querySelector('span').textContent = i
      ? weapons[i].name
      : 'Weapons'
    wheel
      .querySelectorAll('[data-slot]')
      .forEach((b) =>
        b.classList.toggle('active', Number(b.dataset.slot) === i),
      )
    if (wheel.open) wheel.close()
    input.fire = false
  }
  equip(0)
  wheel
    .querySelectorAll('[data-slot]')
    .forEach((b) => (b.onclick = () => equip(+b.dataset.slot)))
  $('closeWheel').onclick = () => wheel.close()
  function toggle() {
    if (wheel.open) wheel.close()
    else {
      sound(null, 0)
      window.onblur()
      wheel.showModal()
    }
  }
  function report(level, loud = false, official = false) {
    const p = currentCar?.g.position || hero.actor.position
    const goal = p.clone().add(V(0, currentCar?.body ? 0.5 : 1.35, 0))
    let delay = Infinity
    for (const w of [...cops, ...ai.people, ...ai.cars]) {
      if (w.hp <= 0 || (w.body && !w.route)) continue
      const d = w.g.position.distanceTo(p)
      if (d > 48) continue
      if (loud && d < 34) delay = Math.min(delay, 1.65)
      if (
        d < 32 &&
        sight(
          w.g.position.clone().add(V(0, w.body ? 0.5 : 1.4, 0)),
          goal,
          w.body || currentCar?.body,
        )
      )
        delay = Math.min(delay, w.police || w.patrol ? 0 : 0.7)
    }
    if (official) delay = 0
    if (isFinite(delay)) radio.call(level, p, currentCar, delay)
  }
  function hit(n, amount) {
    n.hp = Math.max(0, n.hp - amount)
    if (n.hp === 0) {
      n.g.rotation.set(-Math.PI / 2, 0, 0)
      n.g.position.y = 0.19
      if (n.g.gun) n.g.gun.visible = false
      n.proxy && (n.proxy.visible = false)
      n.fade = 10
    }
  }
  function damage(amount) {
    if (hero.hp <= 0) return
    hero.hp = Math.max(0, hero.hp - amount)
    life.style.width = hero.hp + '%'
    life.style.background = hero.hp < 30 ? '#ff7059' : ''
    hurt = 0.38
    if (!hero.hp) {
      sound(null, 0)
      $('pause').querySelector('strong').textContent = 'Down'
      $('pause').querySelector('p').textContent =
        'You lost consciousness. Respawn on Banyan Lane to start again.'
      $('resume').hidden = $('skip').hidden = $('guide').hidden = true
      $('reset').textContent = 'Respawn'
      $('pause').showModal()
    }
  }
  function sight(a, b, exclude) {
    const d = b.clone().sub(a),
      dist = d.length()
    return !sim.castRay(
      new R.Ray(a, d.normalize()),
      dist,
      true,
      undefined,
      undefined,
      hero.col,
      exclude,
    )
  }
  function shot() {
    const w = weapons[slot]
    cooldown = w.delay
    flash = 0.065
    sound.shot?.(slot)
    const origin = hero.actor.position.clone().add(V(0, 1.39, 0))
    const ray = new T.Ray(
      camera.position.clone(),
      camera.getWorldDirection(V()),
    )
    const end = ray.at(w.range, V())
    let target = null,
      nearest = Infinity
    // Small aiming tolerance for touch. Test cover from both camera and character.
    function consider(entity, point, radius, exclude) {
      const distance = point.distanceTo(origin)
      if (
        distance > w.range ||
        distance >= nearest ||
        ray.direction.dot(point.clone().sub(ray.origin)) <= 0
      )
        return
      if (ray.distanceSqToPoint(point) > (radius + distance * 0.022) ** 2)
        return
      if (!sight(origin, point, exclude) || !sight(ray.origin, point, exclude))
        return
      nearest = distance
      target = entity
      end.copy(point)
    }
    for (const n of [...ai.people, ...cops]) {
      if (n.hp <= 0 || (!n.g.visible && !n.proxy?.visible)) continue
      const point = n.g.position.clone().add(V(0, 1.12, 0))
      consider(n, point, 0.69)
      if (!n.police && point.distanceTo(origin) < 26) {
        n.flee = 4
        const k = n.axis ? 'x' : 'z'
        n.dir = Math.sign(point[k] - origin[k]) || 1
      }
    }
    for (const c of ai.cars)
      if (c.route && c.driver?.visible) {
        consider(
          c,
          c.driver.getWorldPosition(V()).add(V(0, 0.26, 0)),
          0.38,
          c.body,
        )
      }
    const impact = sim.castRay(
      new R.Ray(origin, end.clone().sub(origin).normalize()),
      end.distanceTo(origin),
      true,
      undefined,
      undefined,
      hero.col,
      target?.body,
    )
    if (impact) {
      end.sub(origin).setLength(impact.timeOfImpact).add(origin)
      const vehicle = ai.cars.find(
        (c) => c.body.handle === impact.collider.parent()?.handle,
      )
      if (vehicle) {
        vehicle.hp = Math.max(0, vehicle.hp - w.damage)
        vehicle.panic = 4
      }
    }
    report(1, true)
    if (target) {
      if (target.body) {
        target.driverHp -= w.damage
        target.panic = 3
        if (target.driverHp <= 0) {
          target.driver.visible = false
          target.route = false
          target.body.setBodyType(R.RigidBodyType.Dynamic, true)
          target.body.setLinvel(
            heading(target.yaw).multiplyScalar(target.speed),
            true,
          )
        }
      } else hit(target, w.damage)
      report(
        target.police || target.patrol
          ? Math.max(3, stars + 1)
          : target.hp === 0
            ? stars + 1
            : 2,
        true,
        target.police || target.patrol,
      )
    }
    $('aim').classList.toggle('hit', !!target || !!impact?.collider.parent())
    const muzzle = hero.actor.gun.getWorldPosition(V())
    tracer.position.lerpVectors(muzzle, end, 0.5)
    tracer.scale.z = muzzle.distanceTo(end)
    tracer.lookAt(end)
    tracer.visible = true
  }
  function spawn(p) {
    const angle = Math.random() * Math.PI * 2
    for (let i = 0; i < 16; i++) {
      const dir = heading(angle + i * 0.75),
        at = p.clone().addScaledVector(dir, 18 + (i % 6))
      const view = at
        .clone()
        .add(V(0, 1, 0))
        .project(camera)
      if (
        at.distanceTo(camera.position) < 16 ||
        (view.z < 1 &&
          view.z > -1 &&
          Math.abs(view.x) < 1.12 &&
          Math.abs(view.y) < 1.25)
      )
        continue
      const floor = sim.castRay(
        new R.Ray(V(at.x, 6, at.z), V(0, -1, 0)),
        7,
        true,
        R.QueryFilterFlags.ONLY_FIXED,
      )
      if (!floor || floor.timeOfImpact < 5.6 || floor.timeOfImpact > 6.3)
        continue
      at.y = 6.02 - floor.timeOfImpact

      const g = reserve.pop() || person(scene, 0x13283e, false, true)
      g.visible = true
      g.rotation.set(0, 0, 0)
      g.gun.visible = stars > 1
      if (!g.parent) scene.add(g)
      g.position.copy(at)
      cops.push({ g, police: true, hp: 110, delay: 1.8 })
      break
    }
  }
  function tick(dt, p, car, transition) {
    currentCar = car
    cooldown -= dt
    flash -= dt
    hurt -= dt
    dispatch -= dt
    if (flash < 0 && tracer.visible) {
      tracer.visible = false
      $('aim').classList.remove('hit')
    }
    $('damage').style.opacity = hurt > 0 ? '0.85' : '0'
    if (!car && !transition && slot) {
      hero.actor.rotation.y = input.yaw
      hero.actor.aim(input.pitch, slot)
      if (input.fire && cooldown <= 0) shot()
    }
    input.fire = false
    if (!hero.hp) return
    if (car && Math.abs(previous) - Math.abs(car.speed) > 10) damage(15)
    previous = car?.speed || 0
    for (const n of [...ai.people, ...cops]) {
      if (n.hp <= 0) {
        n.fade -= dt
        if (n.fade < 0) n.g.visible = false
        continue
      }
      for (const c of ai.cars) {
        if (
          Math.abs(c.speed) < 4 ||
          c.g.position.distanceToSquared(n.g.position) > 6
        )
          continue
        const rel = c.g.worldToLocal(n.g.position.clone())
        if (
          Math.abs(rel.x) > 1.18 ||
          Math.abs(rel.z) > 2.35 ||
          Math.abs(rel.y) > 1.4
        )
          continue
        hit(n, 120)
        if (c === car) report(n.police ? 3 : 2, false, n.police)
        break
      }
    }
    if (!car && !transition && hurt <= 0)
      for (const c of ai.cars) {
        if (Math.abs(c.speed) > 4 && p.distanceToSquared(c.g.position) < 5.5) {
          damage(30)
          break
        }
      }
    const unit = ai.cars.find((c) => c.patrol && c.route && c.hp)
    let seen = false
    if ((stars || radio.status) && unit && unit.g.position.distanceTo(p) < 42) {
      const eye = unit.g.position.clone().add(V(0, 0.58, 0))
      const goal = p.clone().add(V(0, car ? 0.46 : 1.3, 0))
      const ray = goal.clone().sub(eye)
      const obstruction = sim.castRay(
        new R.Ray(eye, ray.clone().normalize()),
        ray.length(),
        true,
        undefined,
        undefined,
        hero.col,
        unit.body,
      )
      seen =
        !obstruction ||
        (!!car && obstruction.collider.parent()?.handle === car.body.handle)
    }
    if (!stars) {
      radio.update(dt, p, car, seen)
      stars = ai.alert
      reinforcement = !!stars
      $('wanted').hidden = !radio.status
      $('wanted').textContent = radio.status
      return
    }
    if (
      reinforcement &&
      dispatch <= 0 &&
      cops.filter((c) => c.hp > 0).length < Math.min(4, stars + 1)
    ) {
      spawn(ai.lastKnown)
      dispatch = 4.5 - stars * 0.55
      reinforcement = false
    }

    for (let i = cops.length - 1; i >= 0; i--) {
      const cop = cops[i],
        g = cop.g,
        dist = p.distanceTo(g.position)
      if (g.position.distanceTo(ai.lastKnown) > 85 || cop.fade < 0) {
        scene.remove(g)
        reserve.push(g)
        cops.splice(i, 1)
        continue
      }
      if (!cop.hp) continue
      const start = g.position.clone().add(V(0, 1.3, 0)),
        goal = p.clone().add(V(0, car ? 0.36 : 1.1, 0))
      const clear = dist < 32 && sight(start, goal, car?.body)
      seen ||= clear
      if (!clear) {
        if (
          !cop.waypoint ||
          cop.waypoint.distanceTo(g.position) < 2 ||
          cop.waypoint.distanceTo(ai.lastKnown) > 16
        ) {
          cop.waypoint = ai.lastKnown.clone()
          if (g.position.distanceTo(ai.lastKnown) < 10)
            cop.waypoint.addScaledVector(
              heading(Math.random() * 6.28),
              5 + Math.random() * 9,
            )
        }
        goal.copy(cop.waypoint)
      } else cop.waypoint = null
      const dir = goal.clone().sub(start)
      dir.y = 0
      dir.normalize()
      g.rotation.y = Math.atan2(-dir.x, -dir.z)
      let speed = 0
      if (!clear || dist > (stars === 1 ? 1.8 : 10)) {
        for (const angle of [0, 1, -1, 1.57, -1.57]) {
          const v = dir.clone().applyAxisAngle(V(0, 1, 0), angle)
          if (sim.castRay(new R.Ray(start, v), 0.64, true)) continue
          const next = g.position.clone().addScaledVector(v, dt * 4.4)
          const ground = sim.castRay(
            new R.Ray(next.clone().add(V(0, 0.65, 0)), V(0, -1, 0)),
            1.4,
            true,
            R.QueryFilterFlags.ONLY_FIXED,
          )
          if (!ground) continue
          next.y += 0.666 - ground.timeOfImpact
          g.position.copy(next)
          speed = 4.4
          break
        }
      }
      g.animate(dt, speed)
      g.gun.visible = stars > 1
      if (stars > 1) g.aim(0, 1)
      cop.delay -= dt
      if (clear && dist < (stars === 1 ? 2.4 : 17) && cop.delay <= 0) {
        if (stars > 1) sound.shot?.(1)
        cop.delay = 2.35
        if (car) {
          car.hp = Math.max(0, car.hp - 22)
          damage(car.hp ? 2 : 10)
        } else damage(5 + stars)
      }
    }
    radio.update(dt, p, car, seen)
    reinforcement =
      seen || ai.alert > stars || (ai.alert >= 3 && cops.length < 2)
    stars = ai.alert
    {
      if (!stars) {
        reinforcement = false
        for (const n of cops) {
          scene.remove(n.g)
          reserve.push(n.g)
        }
        cops.length = 0
      }
    }
    $('wanted').hidden = !stars
    $('wanted').textContent = '★'.repeat(stars) + ' ' + radio.status
    $('wanted').style.opacity = seen ? '1' : '.65'
  }
  return {
    tick,
    heal() {
      if (hero.hp > 0) {
        hero.hp = 100
        life.style.width = '100%'
        life.style.background = ''
      }
    },
    report,
    toggle,
    equip,
    cops,
    get stars() {
      return stars
    },
    get selected() {
      return slot
    },
  }
}
