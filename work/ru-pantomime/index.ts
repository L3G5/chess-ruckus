import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act } from '../ru-staging/stage'

// “Hold my place.” Each forefinger puts a big dot on the square.
export const queue = act('pp', ({ p, s, t, victim }) => {
  if (victim) {
    const point = beat(t, .083, .224, .336, .406)
    const here = accent(t, .233, .28, .33)
    const aside = ramp(t, .372, .499)
    const returnLook = ramp(t, .472, .551)
    const outrage = ramp(t, .497, .558)
    p.aim *= 1 - .82 * point
    p.aim += (.733 - p.aim) * returnLook
    both(p, point, .048, .015 - .058 * here, .184, 2.65, 'point', .18)
    p.headPitch += .47 * here
    p.stretch -= .13 * here
    p.side += s * .666 * aside
    p.lift += .224 * arc(t, .383, .525) + .208 * arc(t, .512, .754)
    // Keep the face above the thief’s shoulder as the base shrinks.
    p.lift += .442 * ramp(t, .6, .705)
    p.yaw -= s * 1.13 * (aside - returnLook)
    p.headYaw += s * .846 * (aside - returnLook)
    p.pitch -= .475 * returnLook
    p.headPitch += .614 * returnLook
    p.stretch += .097 * outrage
    both(p, aside, .084, .011, -.078, -.48)
    hand(p, s, outrage, -.063, .216, .015, -.782, 'open', .11)
    hand(p, opposite(s), outrage, -.091, .012, .202, -1.132, 'open', .144)
    emote(p, 'smile', point + aside)
    emote(p, 'shock', returnLook)
    emote(p, 'angry', ramp(t, .571, .597))
    p.scale *= 1 - ramp(t, .622, .75)
  } else {
    // Promise, inspect the vacant spot, scoot in. Leave just the last
    // fraction of the journey for the normal settling step.
    const promise = beat(t, .121, .223, .321, .403)
    const nod = accent(t, .194, .23, .271) + accent(t, .258, .301, .344)
    const wind = accent(t, .329, .405, .477)
    const scoot = ramp(t, .428, .557)
    const seat = beat(t, .473, .557, .717, .886)
    const fold = beat(t, .47, .568, .813, .948)
    p.advance += (1 - p.advance) * .51 * scoot
    p.aim *= 1 - .443 * promise - ramp(t, .423, .537)
    p.lift *= 1 - seat
    p.lift += .088 * arc(t, .427, .557)
    p.stretch -= .204 * wind + .23 * seat
    p.pitch -= .193 * wind + .105 * seat
    p.headPitch += .52 * nod + .217 * wind - .141 * fold
    hand(p, s, promise, -.163, .033, .171, .925)
    hand(p, opposite(s), promise, .037, .229, .023, -.213, 'point')
    both(p, wind, .083, -.001, -.221, -.8)
    hand(p, s, fold, -.395, .082, .161, 1.364, 'fist')
    hand(p, opposite(s), fold, -.395, -.06, .181, 1.654, 'fist')
    blink(p, accent(t, .51, .557, .584))
    emote(p, 'smile', promise)
    emote(p, 'smug', wind + fold)
  }
})

// The king shows how to hold a pair of antennae. The bishop supplies a
// perfect picture of His Majesty until a brief burst of static breaks it.
export const royal = act('kb', ({ p, s, t, victim }) => {
  // The partners get opposite lead hands but tilt in the same direction.
  const side = victim ? opposite(s) : s
  const delay = victim ? .011 : 0
  const time = t - delay
  const ears = beat(time, .086, .204, .475, .546)
  const first = beat(time, .155, .232, .26, .327)
  const second = beat(time, .322, .397, .455, .506)
  const lean = side * (first - second)
  p.aim *= 1 - beat(t, .076, .164, .616, .738)
  p.headYaw *= 1 - ears
  p.pitch *= 1 - ears
  p.roll += .352 * lean
  p.stretch += .082 * ears
  p.headRoll += .116 * lean
  both(p, ears, -.012, victim ? .543 : .625, -.026, -.645, 'point', .245)
  emote(p, 'smile', ears)
  if (victim) {
    const fritz = beat(t, .496, .517, .544, .573)
    const staticShift = fritz * wave(phase(t, .49, .576), 1.86)
    const squeeze = ramp(t, .531, .594)
    p.aim *= 1 - squeeze
    p.roll -= side * .107 * staticShift
    p.stretch += .179 * staticShift - .56 * squeeze
    p.lift += .126 * fritz + .509 * squeeze
    p.scale *= (1 - .159 * fritz - .296 * squeeze) * (1 - ramp(t, .593, .667))
    both(p, squeeze, .064, .19, -.063, -1.497, 'open')
    blink(p, squeeze)
    emote(p, 'shock', fritz + squeeze)
  } else {
    const watch = beat(t, .519, .58, .634, .701)
    const tap = accent(t, .659, .742, .783)
    // One tap to the crown brings the picture back on the wrong head.
    const stuck = beat(t, .737, .784, .859, .961)
    p.aim += (1 - p.aim) * .775 * watch
    p.aim *= 1 - watch * .19 - ramp(t, .648, .727)
    p.headPitch += .356 * watch + .314 * tap
    hand(p, s, watch, -.064, .027, .147, -.79)
    hand(p, opposite(s), watch, .043, .022, .106, -.743, 'open')
    hand(p, s, tap, -.093, .58, .055, .655, 'fist')
    p.stretch -= .198 * tap
    both(p, stuck, -.005, .594, -.026, -.61, 'point', .245)
    emote(p, 'oops', watch)
    emote(p, 'angry', tap)
    emote(p, 'shock', stuck)
  }
})
