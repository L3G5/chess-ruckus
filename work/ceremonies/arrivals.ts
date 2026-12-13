import type { MoveSpec, Pose } from '../choreography/model'
import {
  TAU, accent, arc, beat, blink, both, emote, finish, hand, mirror, opposite, phase, ramp, random, wave,
} from '../choreography/motion'

export const promotionAt = .78
export const dropAt = .60
const settleAt = .886

/** Start directly over the legal destination. With no travel vector, side
 * runs across the viewer's field of view, even on a rotated board. */
export function unpack(p: Pose, spec: MoveSpec, t: number) {
  const s = mirror(spec.seed)
  const size = .93 + .14 * random(spec.seed, 2)
  const fall = phase(t, 0, dropAt)
  const sky = 1 - fall * fall
  const hit = accent(t, .544, dropAt, .697)
  const settle = accent(t, .837, settleAt, 1)
  p.advance = 1
  p.scale = ramp(t, 0, .191)
  switch (spec.role) {
    case 'p': { // A diligent attempt at flying. Salute on the way back up.
      const flap = accent(t, .126, .22, .30) + accent(t, .30, .39, .466)
      const panic = beat(t, .03, .152, .465, dropAt)
      const bounce = arc(t, .642, settleAt)
      const report = beat(t, .659, .77, .873, 1)
      p.lift = 1.76 * sky + .095 * flap + .37 * size * bounce
      p.side = .15 * s * panic * wave(fall, 1.25)
      p.roll = .233 * s * size * panic * wave(fall, 1.25, -.19)
      p.headPitch = .38 * panic - .165 * report
      p.stretch += .154 * panic - .384 * hit + .22 * bounce - .141 * settle
      both(p, panic, .143, .309, .057, -.606, 'open', .21)
      both(p, flap, .031, -.407, 0, -1.43)
      hand(p, s, report, -.106, .35, .176, -1.06, 'open', .18)
      hand(p, opposite(s), report, .045, -.072, -.062)
      emote(p, 'scared', panic)
      blink(p, hit)
      emote(p, 'smile', report)
      break
    }
    case 'n': { // Cartwheel, then a very deliberate attempt to stand straight.
      const upright = .534
      const tuck = beat(t, .105, .226, .423, .538)
      const tip = accent(t, .618, .766, settleAt)
      const steady = beat(t, .528, .708, .825, .98)
      p.roll = s * .526 * size * tip
      p.lift = 1.62 * (1 - fall ** 3)
      p.stretch += -.22 * tuck - .243 * hit + .08 * tip - .09 * settle
      p.headRoll = -.36 * s * tip
      p.headPitch = .21 * tuck - .195 * steady
      both(p, tuck, -.114, .044, .204, -.84)
      hand(p, s, steady, .16, .361, .048, -.83, 'open', .148)
      hand(p, opposite(s), steady, .141, .047, .117, -1.24, 'open')
      emote(p, 'smile', tuck)
      emote(p, 'oops', hit + tip)
      blink(p, settle)
      if (t < upright) {
        // Pivot around the tucked belly in free fall. Only the recovery
        // rocks around the rim of the foot via finish().
        const pivot = .431 * p.stretch
        p.roll = TAU * s * (ramp(t, .106, upright) - 1)
        p.side = pivot * Math.sin(p.roll)
        p.lift += pivot * (1 - Math.cos(p.roll))
        return p
      }
      break
    }
    case 'b': { // Swoop along alternating diagonals, fold the hands and bow.
      const sail = beat(t, .036, .187, .434, dropAt)
      const bank = accent(t, .032, .22, .33) - accent(t, .33, .43, dropAt)
      const bow = beat(t, .64, .773, .806, settleAt)
      const fold = beat(t, .503, .654, .821, .984)
      p.side = -s * size * .251 * bank
      p.lift = 1.787 * (1 - fall) + .117 * arc(t, .22, .43)
      p.roll = s * .362 * bank
      p.yaw = s * .544 * bank
      p.headRoll = -s * .248 * bank
      p.pitch = .351 * bow
      p.headPitch = .34 * bow
      p.stretch -= .172 * hit + .086 * bow
      both(p, sail, .193, .127, .037, -1.36, 'open')
      both(p, fold, -.216, .131, .237, -.305, 'open')
      blink(p, bow)
      emote(p, 'smug', sail + fold)
      break
    }
    case 'r': { // Wait for the crane to let go. Hammer the tile flat.
      const wait = beat(t, .039, .187, .324, .475)
      const plunge = phase(t, .316, dropAt)
      const pull = beat(t, .612, .749, .778, settleAt)
      const hammer = accent(t, .789, settleAt, 1)
      p.lift = 1.61 * (1 - plunge ** 2)
      p.headYaw = s * .371 * wait
      p.headPitch = .35 * wait - .219 * pull + .284 * hammer
      p.stretch += .175 * arc(plunge) - .41 * hit + .134 * pull - .186 * hammer
      both(p, wait, .051, .443, .016, -.05)
      both(p, pull, .112, .343, .082, -.18, 'fist', .317 * size)
      both(p, hammer, .152, -.199, .129, -.153, 'fist', .231 * size)
      emote(p, 'shock', wait)
      blink(p, hit)
      emote(p, 'angry', pull + hammer)
      break
    }
    case 'q': { // Spot the audience on the turn, then take a deep curtsy.
      const turn = ramp(t, .118, .539)
      const spin = beat(t, .02, .187, .428, dropAt)
      const present = beat(t, .453, .657, .823, 1)
      const dip = accent(t, .661, .798, settleAt)
      p.lift = 1.537 * (1 - fall) + .254 * arc(fall)
      p.yaw = TAU * s * (turn - 1)
      p.headYaw = -.539 * s * wave(turn)
      p.headPitch = -.211 * present + .34 * dip
      p.roll = .117 * s * spin
      p.stretch += .09 * spin - .155 * hit - .305 * dip + .07 * settle
      both(p, spin, .049, .532, .082, .215, 'open')
      hand(p, s, present, .148, .387, .032, -.844 + .425 * wave(t, 4), 'open', .13)
      hand(p, opposite(s), present, .152, .043, .074, -1.357, 'open')
      emote(p, 'smile', spin)
      emote(p, 'smug', present)
      break
    }
  }
  return finish(p, spec.role)
}

/** The pawn rehearses the new job before the costume change. Keep the
 * opening move (or duet) intact through contact and vanish at the cut. */
export function promote(p: Pose, spec: MoveSpec, t: number) {
  const role = spec.promotion ?? 'q'
  const s = mirror(spec.seed)
  const height = { q: .224, n: .17, b: .311, r: .051 }[role]
  if (t < promotionAt) {
    // Let the hands finish folding, driving or waving to the queen.
    const prepare = spec.captured === 'b' || spec.captured === 'n' || spec.captured === 'q'
      ? beat(t, .679, .709, .718, promotionAt)
      : beat(t, spec.captured ? .601 : .528, .646, .718, promotionAt)
    p.scale *= 1 - ramp(t, .677, promotionAt)
    p.lift += height * ramp(t, .646, promotionAt)
    switch (role) {
      case 'q':
        p.headPitch -= .28 * prepare
        both(p, prepare, .091, .284, .03, -.435, 'open')
        emote(p, 'smile', prepare)
        break
      case 'n':
        p.stretch -= .246 * prepare
        p.pitch += .22 * prepare
        both(p, prepare, .042, -.043, .207, -.37)
        emote(p, 'scared', prepare)
        break
      case 'b':
        p.roll += .213 * s * prepare
        p.headYaw -= .341 * s * prepare
        hand(p, s, prepare, -.076, .267, .134, -.404, 'open')
        emote(p, 'shock', prepare)
        break
      case 'r':
        p.stretch -= .318 * prepare
        both(p, prepare, .112, .074, .027, -.215, 'fist', .255)
        blink(p, prepare)
        break
    }
    return
  }

  const land = .958
  const reveal = beat(t, promotionAt, .86, .893, land)
  const hit = accent(t, .915, land, 1)
  const fall = phase(t, promotionAt, land)
  p.scale = ramp(t, promotionAt, .862)
  p.lift = height * (1 - fall * fall)
  switch (role) {
    case 'q': { // First royal wave, with an extra flourish at the wrist.
      p.scale += .087 * reveal
      p.yaw = s * 1.761 * (1 - ramp(t, promotionAt, .916))
      p.headPitch = -.253 * reveal
      p.stretch += .084 * reveal - .128 * hit
      hand(p, s, reveal, .126, .486, .046, -.594 + .68 * wave(fall, 1.8), 'open', .247)
      hand(p, opposite(s), reveal, .224, .091, .03, -1.21, 'open')
      emote(p, 'smug', reveal)
      break
    }
    case 'n': { // Test the front hooves before discovering how to stop.
      p.lift += .257 * arc(fall)
      p.pitch = -.659 * reveal
      p.yaw = .748 * s * reveal
      p.headPitch = .327 * reveal + .223 * hit
      p.headYaw = -.351 * s * reveal
      p.stretch += .093 * reveal - .257 * hit
      both(p, reveal, .019, .216, .268, -.577, 'fist', .221)
      hand(p, s, reveal, 0, .155, -.078)
      emote(p, 'shock', reveal)
      break
    }
    case 'b': { // A blessing on one diagonal, an ear cocked to the other.
      p.roll = -.36 * s * reveal
      p.headRoll = .542 * s * reveal
      p.headYaw = .342 * s * reveal
      p.stretch -= .141 * hit
      hand(p, s, reveal, -.031, .332, .119, -.268, 'open', .15)
      hand(p, opposite(s), reveal, .176, .353, .066, -.628, 'point', .258)
      emote(p, 'smile', reveal)
      break
    }
    case 'r': { // Build from the foundation up. Square off the battlements.
      const base = 1 - ramp(t, .846, .893)
      p.scale = ramp(t, promotionAt, .843)
      p.stretch += -.499 * base + .357 * (1 - base) * reveal - .192 * hit
      p.headPitch = .34 * hit
      both(p, reveal, .108, .343, .004, -.071, 'fist', .293)
      emote(p, 'angry', reveal)
      break
    }
  }
}
