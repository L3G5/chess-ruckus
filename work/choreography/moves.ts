import { restPose } from './model'
import type { MoveSpec, Pose } from './model'
import {
  TAU, accent, arc, beat, both, clamp, emote, finish,
  hand, mirror, phase, ramp, random, wave,
} from './motion'
import { performRoutine, quietDuration } from './routines'
import { take } from './captures'
import { promotionGesture } from './timing'
import { promotionAt, promote, unpack } from '../ceremonies/arrivals'
import { standingKing, standingRook } from '../ceremonies/castle'

/** Event positions on the normalized move timeline, useful for foley and FX. */
export const contactAt = .50
export { promotionAt, dropAt } from '../ceremonies/arrivals'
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
  const hold=spec.interlude?3.04:2.42
  return Math.round((base + variation + travel) * (spec.slow && spec.captured ? hold : 1))
}

/** Keep the king clear of the rook for the entire crossing. */
function castle(p: Pose, spec: MoveSpec, t: number, rook: boolean) {
  const s = mirror(spec.seed)
  const shuffle = spec.special === 'castle960'
  if (shuffle && spec.stationary === 'king') return standingKing(p, spec, t, rook)
  if (shuffle && spec.stationary === 'rook') return standingRook(p, spec, t, rook)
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
  if (drop) return unpack(p, spec, t)
  if (castling(spec)) castle(p, spec, t, false)
  else if (spec.special === 'promotion') {
    if (t < promotionAt) {
      const before = t / promotionAt
      if (spec.captured) take(p, spec, spec.captured === 'b' || spec.captured === 'n' || spec.captured === 'q'
        ? promotionGesture(t) : t + .083 * ramp(t, .541, promotionAt))
      else performRoutine(p, spec, before)
    } else {
      p.advance = 1
    }
    promote(p, spec, t)
    if (t >= promotionAt) return finish(p, spec.promotion ?? 'q')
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
