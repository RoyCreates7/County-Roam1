import { V } from './art.js'

// Reports contain snapshots. Only a fresh sighting can move the search area.
export function dispatchState(ai) {
  let pending,
    identified,
    hidden = 0,
    remaining = 0
  ai.alert = 0
  ai.lastKnown = V()
  function confirm(level, at, car) {
    ai.alert = Math.min(5, Math.max(ai.alert, level))
    ai.lastKnown.copy(at)
    identified = car
    remaining = 10 + ai.alert * 2
    hidden = 0
    pending = null
  }
  function call(level, at, car, delay) {
    if (!delay) return confirm(level, at, car)
    if (!pending || pending.level <= level)
      pending = {
        level,
        at: at.clone(),
        car,
        delay: Math.min(delay, pending?.delay ?? Infinity),
      }
  }
  function update(dt, p, car, seen) {
    if (pending && (pending.delay -= dt) <= 0)
      confirm(pending.level, pending.at, pending.car)
    if (!ai.alert) return
    if (seen) {
      ai.lastKnown.copy(p)
      identified = car
      hidden = 0
      remaining = 10 + ai.alert * 2
    } else {
      hidden += dt
      remaining -= dt * (hidden > 2 && car && identified !== car ? 2 : 1)
      if (remaining <= 0) {
        ai.alert--
        remaining = 5
        if (!ai.alert) identified = null
      }
    }
  }
  return {
    call,
    update,
    get status() {
      return ai.alert
        ? hidden > 0
          ? 'Search ' + Math.ceil(remaining) + 's'
          : 'Pursuit'
        : pending
          ? 'Reported'
          : ''
    },
  }
}
