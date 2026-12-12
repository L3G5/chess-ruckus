import { restPose, type Face, type Gesture, type Side } from '../choreography/model'
import { accent, arc, beat, blink, clamp, emote, finish, glove, opposite, ramp, random, wave } from '../choreography/motion'
import { place } from '../ru-acting/business'

export type Seat = 0 | 1
export type Duet = (a: Actor) => void

/** s is the hand upstage, n the hand nearest the audience. A positive
 * authored roll curls the fingertips inwards. Both actors can be mirrored. */
export class Actor {
  readonly p = restPose()
  readonly n: Side
  readonly live: number
  readonly phase: number
  spin = 0
  constructor(readonly i: Seat, readonly t: number, readonly s: Side, seed: number) {
    this.n = opposite(s)
    this.live = ramp(t, 0, .116)
    this.phase = random(seed, 41 + i)
    const p = this.p
    p.aim = .49 * this.live
    p.headYaw = .47 * s * this.live
    p.headRoll = .021 * s * wave(t, 1.24, this.phase) * this.live
    p.stretch += .012 * wave(t, 1.8, this.phase) * this.live
  }
  at(a: number, b: number) { return ramp(this.t, a, b) }
  on(a: number, b: number, c: number, d: number) { return beat(this.t, a, b, c, d) }
  hit(a: number, b: number, c: number) { return accent(this.t, a, b, c) }
  hop(a: number, b: number, height: number) {
    const u = arc(this.t, a, b)
    this.p.lift += height * u
    return u
  }
  face(f: Face, w: number) { emote(this.p, f, w) }
  shut(w: number) { blink(this.p, clamp(w)) }
  hand(s: Side, w: number, x: number, y: number, z: number, r = 0, g: Gesture = 'open', size = 1) {
    place(this.p, s, w, x - .31, y - .37, z - .1, r, g)
    const h = glove(this.p, s)
    h.scale += (size - h.scale) * clamp(w)
  }
  both(w: number, x: number, y: number, z: number, r = 0, g: Gesture = 'open', size = 1) {
    this.hand(-1, w, x, y, z, r, g, size)
    this.hand(1, w, x, y, z, r, g, size)
  }
  /** Give the punchline a still frame, then fold everyone home together.
   * A completed turn stays completed. Only the residual wobble unwinds. */
  finish(queen: boolean) {
    const p = this.p, w = 1 - this.at(.886, 1)
    p.aim *= w
    p.lift *= w
    p.pitch *= w
    p.roll *= w
    p.yaw = p.yaw * w + this.spin
    p.headPitch *= w
    p.headRoll *= w
    p.headYaw *= w
    p.stretch = 1 + (p.stretch - 1) * w
    p.blink *= w
    if (w < .26) p.face = 'neutral'
    for (const h of [p.left, p.right]) {
      h.x *= w
      h.y *= w
      h.z *= w
      h.roll *= w
      h.scale = 1 + (h.scale - 1) * w
      if (w < .29) h.gesture = 'fist'
    }
    return finish(p, queen ? 'q' : 'p')
  }
}
