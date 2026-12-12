import type { Gesture, Pose, Side } from '../choreography/model'
import { accent, arc, blink, clamp, glove, hand, opposite, ramp } from '../choreography/motion'

/** Bring an occupied hand to a precise mark, taking over from the cue. */
export function place(
  p: Pose, which: Side, weight: number, out: number, up: number, forward: number,
  turn = 0, gesture: Gesture = 'open',
) {
  const h = glove(p, which)
  const w = clamp(weight)
  h.x += w * (which * out - h.x)
  h.y += w * (up - h.y)
  h.z += w * (forward - h.z)
  h.roll += w * (which * turn - h.roll)
  if (w > .28) h.gesture = gesture
}

export function carry(p: Pose, w: number, y: number, out = -.108, z = .186, turn = -.88) {
  place(p, 1, w, out, y, z, turn)
  place(p, -1, w, out, y, z, turn)
}

export function doze(p: Pose, s: Side, w: number) {
  p.stretch -= .104 * w
  p.roll += s * .106 * w
  p.headRoll += s * .327 * w
  p.headYaw -= s * .321 * w
  p.headPitch += .135 * w
  place(p, opposite(s), w, -.05, .178, .159, -.894)
  place(p, s, w, -.089, -.049, .125, -.352)
  blink(p, w)
  if (w > .62) p.face = 'smile'
}

export function glance(p: Pose, s: Side, w: number, pitch = 0) {
  p.headYaw -= s * .676 * w
  p.headPitch += pitch * w
}

export function jump(p: Pose, t: number, start: number, end: number, height: number) {
  const flight = arc(t, start, end)
  const prep = accent(t, start - .137, start, start + .106)
  const land = accent(t, end - .066, end + .031, end + .175)
  p.lift += height * flight
  p.stretch += (.09 * flight - .14 * prep - .15 * land) * Math.min(1, height * 6)
  p.headPitch += .13 * land - .122 * flight
  blink(p, land)
  return flight
}

/** At the last beat the recipient often gets the bigger reaction. */
export function wilt(p: Pose, s: Side, t: number, start: number) {
  const hold = ramp(t, start, start + .215)
  const take = accent(t, start - .114, start, start + .168)
  p.stretch += .094 * take - .145 * hold
  p.headRoll += s * .184 * hold
  p.headPitch += .127 * hold
  glance(p, s, hold)
  hand(p, opposite(s), hold, .027, -.074, .042, -.586, 'open')
}
