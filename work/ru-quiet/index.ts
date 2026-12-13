import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, clamp, emote, hand, opposite, ramp, random } from '../choreography/motion'

// Round the face in front of the cheek as the wrist rises or drops.
const rim = (weight:number) => 4 * weight * (1 - weight)

export const shush: Act = ['Noise complaint', ({ p, s, t, spec, victim }) => {
  const near = spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far = opposite(near)
  const wood = !spec.style || spec.style === 'court'
  const plush = spec.style === 'festival'
  const human = !wood && !plush
  const photo = !!spec.photo
  const flair = random(spec.seed, 3)
  const listen = beat(t, .114, .234, .302, .421)
  const breath = beat(t, .302, .419, .431, .466)
  const blast = beat(t, .426, .457, .489, .537)
  const jump = arc(t, .466, .559)
  const answer = beat(t, .52, .574, .656, .711)
  p.left.compact = p.right.compact = true

  if (victim) {
    // The first whisper is so small it fits in the palm. The reply
    // takes both hands off the face and the whole base off the floor.
    const turn = ramp(t, .029, .188)
    const puzzle = accent(t, .306, .417, .465)
    const shock = beat(t, .457, .488, .507, .549)
    const land = accent(t, .532, .559, .586)
    const check = accent(t, .579, .627, .682)
    const leave = ramp(t, .662, .749)
    p.aim = .652 * turn
    p.yaw = near * (.014 * turn + .083 * listen + .189 * shock - .051 * answer - .66 * leave)
    p.forward = -.039 * beat(t, .119, .231, .662, .742)
    p.lift = (.45 + .037 * flair) * jump
    p.stretch = 1 - .057 * listen + .036 * puzzle + .062 * jump - .133 * land + .073 * answer - .15 * leave
    p.pitch = .094 * listen - .089 * puzzle - .136 * jump + .08 * land + .079 * answer
    p.roll = near * (.045 * listen - .078 * jump + .035 * check)
    p.headYaw = near * (.316 * turn + .223 * puzzle + .341 * shock + .159 * check)
    p.headPitch = .175 * listen - .223 * puzzle - .23 * shock + .32 * land - .201 * check
    p.headRoll = near * (.215 * listen - (.283 + .141 * flair) * puzzle + .103 * shock - .146 * check)
    p.lookX = near * (-.37 * listen - .68 * puzzle + .74 * shock - .67 * answer)
    p.lookY = .61 * puzzle - .84 * jump + .836 * check
    hand(p, near, listen, .007, human ? .234 : .124,
      human ? .163 : photo ? .281 : plush ? .237 : .157, .366, 'open')
    if (!human) hand(p, near, rim(listen), .065, 0, photo ? .137 : .041)
    hand(p, far, listen, -.051, -.079, .061, -.61)
    hand(p, near, puzzle, .021, -.078, .049, -.743)
    both(p, shock, plush ? .12 : .078, .219, -.088, -.829, 'open')
    if (photo && !human) hand(p, near, rim(shock), .082, 0, .024)
    hand(p, far, answer, .044, .06, -.219, -1.21, 'open')
    hand(p, near, answer, human ? -.192 : -.116, human ? .254 : .195,
      human ? photo ? .259 : .231 : photo ? .354 : plush ? .294 : .201, -.094, 'point', human ? .326 : .132)
    hand(p, near, rim(answer), .044, 0, human ? .054 : photo ? .181 : .118)
    blink(p, land + accent(t, .27, .318, .37))
    emote(p, 'smile', listen)
    emote(p, 'oops', puzzle + blast)
    emote(p, 'shock', shock)
    emote(p, 'angry', answer)
    emote(p, 'smug', leave)
    // Outside of the default clasp, keep the free wrist just off the chest.
    if (human) hand(p, far, beat(t, 0, .052, .72, .749), .054, -.021, -.023, -.31)
    retire(p, t, .66, .742)
  } else {
    // An officious palm. Draw a colossal breath with the free arm.
    // Keep the index by the mouth while the rest of the tower lunges.
    const show = beat(t, .034, .213, .725, .888)
    const halt = beat(t, .042, .197, .262, .362)
    const finger = beat(t, .264, .37, .505, .567)
    const wait = beat(t, .483, .534, .569, .611)
    const catchIt = beat(t, .565, .626, .713, .81)
    const upstairs = beat(t, .607, .657, .727, .826)
    const leak = accent(t, .673, .708, .748)
    const step = accent(t, .743, .795, .891)
    const sneak = beat(t, .732, .806, .856, .962)
    const gap = clamp(1 - 1.125 / Math.max(1, spec.distance))
    p.advance = gap * ramp(t, .04, .245) + (1 - gap) * ramp(t, .706, .795)
    p.aim = .678 * show
    p.side = 0
    p.yaw = near * (.033 * show + .101 * halt + .051 * breath - .115 * blast + .126 * wait + .438 * catchIt)
    p.lift = .048 * arc(t, .706, .795)
    p.stretch = 1 - .069 * accent(t, .016, .067, .145) + .179 * breath - .093 * blast
      + .051 * wait - .073 * catchIt + .043 * leak - .092 * step
    p.pitch = .085 * halt - .142 * breath + .176 * blast - .094 * wait - .057 * upstairs + .128 * sneak
    p.roll = near * (.061 * halt - .082 * breath + .054 * blast - .071 * upstairs + .047 * sneak)
    p.headYaw = near * (.373 * show + .184 * halt + .122 * wait - .281 * catchIt + .28 * sneak)
    p.headPitch = .237 * halt - .226 * breath + .079 * blast - .37 * jump + .071 * wait - .324 * upstairs + .186 * sneak
    p.headRoll = near * (-.179 * halt + .217 * breath - .158 * wait + .132 * upstairs - .198 * sneak)
    p.lookX = near * (-.68 * show + 1.407 * upstairs - .496 * sneak)
    p.lookY = .657 * breath - .523 * blast + .94 * jump + .969 * upstairs - .699 * sneak
    hand(p, near, halt, plush && photo ? .019 : .089, .253,
      human ? .186 : photo ? wood ? .376 : .293 : .211, -.603, 'open')
    if (!human) hand(p, near, rim(halt), plush ? .024 : .079, 0, photo ? .088 : .034)
    hand(p, far, halt, -.042, -.041, -.074, -.855)
    hand(p, far, breath, plush ? .113 : .066, .085, -.238, -.726, 'open')
    hand(p, far, blast + .62 * wait, .025, -.074, -.197, -1.28)
    hand(p, near, finger, human ? -.163 : -.108, human ? .239 : photo && wood ? .082 : .142,
      human ? photo ? .264 : .21 : photo ? .364 : plush ? .274 : .282,
      -.159, 'point', human ? .361 : .152)
    if (photo && !human) {
      const clear = beat(t, .389, .453, .518, .56)
      hand(p, near, rim(finger), 0, 0, .044)
      hand(p, near, clear, wood ? .04 : -.015, .119, .03, .164)
      if (plush) {
        p.roll += near * .056 * breath
        p.pitch += .051 * breath
        p.stretch += .077 * blast
        p.headYaw -= near * .109 * clear
        hand(p, near, clear, -.021, .013, -.017)
        hand(p, near, accent(t, .245, .299, .339), -.024, 0, -.039)
        hand(p, near, accent(t, .483, .514, .54), -.033, .039, .019)
      }
      p.yaw += near * .112 * clear
      p.pitch -= .044 * clear
    }
    hand(p, near, wait, .089, -.014, photo && !human ? .156 : .117, -.994)
    // Catch the next syllable. One hand lets a little air escape.
    hand(p, near, catchIt, human ? -.185 : -.137,
      human ? .401 : photo && wood ? .251 : .318,
      human ? .248 : photo ? .389 : .357, 1.384, 'open', .082)
    hand(p, far, catchIt, human ? -.173 : -.083,
      human ? .223 : photo && wood ? .018 : .056,
      human ? photo ? .222 : .171 : photo ? .345 : .301, 1.317, 'open')
    both(p, rim(catchIt), .062, -.033, human ? .066 : photo ? .143 : .102)
    if (wood) both(p, accent(t, .733, .78, .821), .112, -.065, .039)
    hand(p, near, leak, .146, -.047, .039, -.616, 'open')
    if (human) {
      hand(p, far, accent(t, .012, .052, .147), .079, .002, .144, -.434)
      hand(p, far, accent(t, .757, .79, .845), .04, .01, .076, -.217)
    }
    blink(p, accent(t, .392, .424, .454) + accent(t, .592, .626, .66) + step)
    emote(p, 'angry', halt + finger)
    emote(p, 'oops', breath)
    emote(p, 'shock', blast + wait)
    emote(p, 'scared', catchIt)
    emote(p, 'oops', leak)
    emote(p, 'smile', sneak)
  }
  if (photo) {
    p.headPitch *= .42
    p.headRoll *= .62
    if (wood && !victim) p.headYaw *= .45
  }
}]
