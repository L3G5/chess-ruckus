import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act } from '../ru-staging/stage'

export {queue} from '../ru-queue'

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
