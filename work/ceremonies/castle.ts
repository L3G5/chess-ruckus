import type { MoveSpec, Pose } from '../choreography/model'
import { accent, arc, beat, blink, both, emote, hand, mirror, phase, ramp, skips, wave } from '../choreography/motion'

const rookDown = .691
const kingDown = .827

/** His Majesty orders a lift, watches the porter hurry beneath him, then
 * takes full credit for the manoeuvre without ever changing file. */
export function standingKing(p: Pose, spec: MoveSpec, t: number, rook: boolean) {
  const s = mirror(spec.seed)
  const move = phase(t, .294, rookDown)
  const carry = beat(t, .114, .285, .644, rookDown)
  const credit = beat(t, .704, .821, .887, 1)
  p.advance = ramp(t, .294, rookDown)
  if (rook) {
    const hurry = wave(move, 2) * carry
    const brake = accent(t, .631, rookDown, .802)
    p.lift = .047 * skips(move, 4)
    p.stretch -= .203 * carry + .211 * brake
    p.roll = s * .125 * hurry
    p.aim = .315 * carry
    p.headPitch = -.397 * carry + .271 * brake
    p.headRoll = -.235 * s * credit
    both(p, carry, .023, .672, .041, -1.18, 'open')
    both(p, credit, .132, .102, .149, -1.23, 'open')
    emote(p, 'scared', carry)
    emote(p, 'oops', credit)
  } else {
    const rise = phase(t, .142, .293)
    const fall = phase(t, .673, kingDown)
    const land = accent(t, .789, kingDown, .946)
    p.lift = 1.136 * (1 - (1 - rise) ** 2 - fall * fall)
    p.stretch -= .166 * accent(t, 0, .141, .261) + .303 * land
    p.headYaw = s * .439 * wave(move) * carry
    p.headPitch = .274 * carry - .239 * credit
    hand(p, s, carry, .088, .153, .122, -1.453, 'point', .131)
    hand(p, -1, credit, -.144, .081, .205, -1.014, 'open')
    hand(p, 1, credit, .051, .347, .068, -.852, 'open')
    blink(p, land)
    emote(p, 'smug', carry + credit)
  }
}

/** The rook holds its ground. Duck under the royal vault and spring
 * straight back to attention while the king is still in the air. */
export function standingRook(p: Pose, spec: MoveSpec, t: number, rook: boolean) {
  const s = mirror(spec.seed)
  const duck = beat(t, .107, .252, .603, rookDown)
  const vault = beat(t, .119, .332, .562, .778)
  const land = accent(t, .767, kingDown, .96)
  p.advance = ramp(t, .246, .66)
  if (rook) {
    const salute = beat(t, .596, rookDown, .861, 1)
    p.stretch += -.421 * duck + .143 * accent(t, .634, rookDown, .792)
    p.headPitch = .23 * duck - .155 * salute
    both(p, duck, -.067, .277, .203, -.426, 'open')
    hand(p, s, salute, -.101, .369, .163, -1.096, 'open', .171)
    blink(p, duck)
    emote(p, 'smug', salute)
  } else {
    const rise = phase(t, .113, .373)
    const fall = phase(t, .554, kingDown)
    const brace = beat(t, .292, .412, .503, .646)
    const stagger = accent(t, kingDown, .897, 1)
    p.lift = 1.056 * (1 - (1 - rise) ** 2 - fall * fall) + .272 * arc(t, .113, kingDown)
    p.aim = .41 * vault
    p.pitch = .367 * vault - .146 * stagger
    p.headPitch = .237 * brace - .307 * stagger
    p.roll = s * (.165 * vault - .212 * stagger)
    p.stretch += -.243 * accent(t, 0, .11, .213) + .082 * vault - .278 * land
    both(p, vault, .077, .328, .126, -.742, 'open')
    both(p, brace, -.039, -.541, .089, -.783)
    both(p, stagger, .183, .11, .068, -1.108, 'open')
    emote(p, 'scared', vault)
    emote(p, 'oops', land + stagger)
  }
}
