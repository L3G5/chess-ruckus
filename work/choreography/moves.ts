import { restPose } from './model'
import type { MoveSpec, Pose } from './model'
import {
  TAU, accent, arc, beat, both, clamp, emote, finish,
  hand, mirror, opposite, phase, ramp, random, wave,
} from './motion'
import { performRoutine, quietDuration } from './routines'
import { take } from './captures'

/** Event positions on the normalized move timeline, useful for foley and FX. */
export const contactAt = .50
export const promotionAt = .78
export const dropAt = .60
const castling = (spec: MoveSpec) => spec.special === 'castle' || spec.special === 'castle960'

export function moveDuration(spec: MoveSpec): number {
  if (spec.reduced) return 160
  const variation = (random(spec.seed, 13) - .5) * 73
  const travel = Math.min(165, Math.max(0, spec.distance - 1) * 29)
  const base = spec.special === 'drop' ? 744
    : castling(spec) ? 965
    : spec.special === 'promotion' ? (spec.captured ? 1118 : 965)
    : spec.captured ? (spec.cheeky ? 1071 : 948)
    : quietDuration(spec)
  return Math.round((base + variation + travel) * (spec.slow && spec.captured ? 2.42 : 1))
}

/** Both actors translate while the entire king is above the rook. This also
 * handles a stationary king, stationary rook and a Chess960 direct swap. */
function castle(p: Pose, spec: MoveSpec, t: number, rook: boolean) {
  const s = mirror(spec.seed)
  const shuffle = spec.special === 'castle960'
  const startle = accent(t, .008, .134, .287)
  const over = beat(t, .133, .293, .653, .832)
  const whoMe = accent(t, .637, .822, 1)
  const look = s * wave(phase(t, .091, .878))
  p.advance = ramp(t, .259, .691)
  p.aim = .233 * over
  if (rook) {
    p.stretch -= .113 * over
    p.headPitch -= .271 * over
    p.headYaw = .346 * look
    p.roll = -.052 * look
    both(p, beat(t, .228, .314, .613, .71), .051, .178, .082, -.475, 'open')
    hand(p, s, whoMe, -.047, .317, .127, -.912, 'open')
    if (shuffle) {
      p.yaw = -.538 * look * beat(t, .178, .334, .562, .715)
      p.headRoll = .224 * s * whoMe
      emote(p, 'oops', whoMe)
    }
  } else {
    const rise = phase(t, .112, .314)
    const fall = phase(t, .644, .827)
    p.lift = 1.117 * (1 - (1 - rise) ** 2 - fall * fall) + .186 * arc(t, .112, .827)
    p.stretch += -.192 * startle + .059 * over - .197 * whoMe
    p.headPitch = .244 * over - .109 * whoMe
    p.headYaw = -.411 * look
    p.roll = .139 * s * over - .151 * s * whoMe
    both(p, over, .061, .287, .128, -.415, 'open')
    hand(p, s, whoMe, -.086, .299, .189, -.914, 'open')
    emote(p, 'scared', over)
    emote(p, 'smug', whoMe)
    if (shuffle) {
      p.yaw = TAU * s * ramp(t, .182, .671)
      p.headYaw += .227 * s * whoMe
      emote(p, 'oops', over)
    }
  }
}

/** Bughouse pieces unpack in mid-air, hit the square and settle in character. */
function unpack(p: Pose, spec: MoveSpec, t: number) {
  const s = mirror(spec.seed)
  const falling = phase(t, 0, dropAt)
  const open = beat(t, .037, .237, .395, .605)
  const hit = accent(t, .521, dropAt, .725)
  const rebound = arc(t, .652, .886)
  const settle = accent(t, .818, .884, 1)
  const sky = 1 - falling * falling
  p.advance = 1
  p.scale = ramp(t, 0, .239)
  p.lift = 1.718 * sky + .157 * rebound
  p.side = s * .227 * sky
  p.yaw = s * (1 - ramp(t, 0, .67)) * (spec.role === 'q' ? TAU : 2.471)
  p.pitch = .135 * open + .101 * hit
  p.stretch += -.278 * (1 - ramp(t, .019, .251)) + .158 * open - .267 * hit + .112 * rebound - .073 * settle
  p.headPitch = .228 * open - .117 * rebound
  both(p, open, .101, .252, .043, -.416, 'open')
  emote(p, 'shock', open)
  emote(p, 'oops', hit)
  switch (spec.role) {
    case 'p':
      hand(p, s, rebound, .074, .286, .072, -.192)
      emote(p, 'smile', rebound)
      break
    case 'n':
      p.roll += s * (.32 * open - .267 * rebound + .114 * settle)
      hand(p, 1, rebound, .029, .33, .046, -.274)
      emote(p, 'oops', rebound)
      break
    case 'b':
      p.headRoll = s * .176 * rebound
      hand(p, s, rebound, -.14, .201, .161, -.23, 'open')
      emote(p, 'smug', rebound)
      break
    case 'r':
      p.lift -= .122 * rebound
      p.stretch -= .116 * hit
      p.headPitch += .203 * rebound
      emote(p, 'angry', rebound)
      break
    case 'q':
      both(p, rebound, .137, .183, .023, -.786, 'open')
      p.headPitch -= .141 * rebound
      emote(p, 'smug', rebound)
      break
    case 'k':
      break // A king is never part of a legal delivery.
  }
}

/** Fade through zero size at the instant the renderer swaps the costume. */
function promote(p: Pose, spec: MoveSpec, t: number) {
  const s = mirror(spec.seed)
  if (t < promotionAt) {
    const ready = beat(t, .43, .587, .698, promotionAt)
    p.headPitch -= .194 * ready
    both(p, ready, .064, .206, .03, -.44, 'open')
    p.scale *= 1 - ramp(t, .66, promotionAt)
    p.lift += .244 * ramp(t, .624, promotionAt)
  } else {
    const crown = phase(t, promotionAt, 1)
    const reveal = accent(crown, 0, .528, 1)
    p.scale = ramp(crown, 0, .608) + .132 * reveal
    p.lift = .244 * (1 - ramp(crown, 0, .815))
    p.yaw = s * .798 * (1 - ramp(crown, 0, .87))
    p.headPitch = -.203 * reveal
    p.stretch += .19 * reveal - .083 * accent(crown, .614, .801, 1)
    both(p, reveal, .089, .27, .042, -.61, 'open')
    hand(p, opposite(s), reveal, .013, .067, .043)
    emote(p, 'smug', reveal)
  }
}

/** The primary actor's pose at normalized time t. */
export function sampleMove(spec: MoveSpec, t: number): Pose {
  t = clamp(t)
  const drop = spec.special === 'drop'
  if (t === 1) return restPose(1)
  if (spec.reduced) {
    const p = restPose(drop ? 1 : ramp(t, 0, 1))
    if (drop) p.scale = ramp(t, 0, .77)
    return p
  }
  if (t === 0 && !drop) return restPose()

  const p = restPose()
  if (drop) unpack(p, spec, t)
  else if (castling(spec)) castle(p, spec, t, false)
  else if (spec.special === 'promotion') {
    if (t < promotionAt) {
      const before = t / promotionAt
      if (spec.captured) take(p, spec, t + .083 * ramp(t, .541, promotionAt))
      else performRoutine(p, spec, before)
    } else {
      p.advance = 1
    }
    promote(p, spec, t)
  } else if (spec.captured) take(p, spec, t)
  else performRoutine(p, spec, t)
  return finish(p, spec.role)
}

/** The castling partner follows its own start-to-end path on this same clock. */
export function samplePartner(spec: MoveSpec, t: number): Pose {
  t = clamp(t)
  if (!castling(spec) || t === 0) return restPose()
  if (t === 1) return restPose(1)
  if (spec.reduced) return restPose(ramp(t, 0, 1))
  const p = restPose()
  castle(p, spec, t, true)
  return finish(p, 'r')
}
