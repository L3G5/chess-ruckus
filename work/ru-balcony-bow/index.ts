import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, clamp, emote, hand, opposite, phase, ramp, random } from '../choreography/motion'

export const takeASeat: Act = ['Bring the house down', ({ p, s, t, spec, victim }) => {
  const near = spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far = opposite(near)
  const wood = !spec.style || spec.style === 'court'
  const plush = spec.style === 'festival'
  const human = !wood && !plush
  const crowded = spec.crowded !== false
  const diagonal = crowded && !Number.isInteger(spec.distance)
  const portrait = spec.photo && !human
  const command = beat(t, .354, .442, .503, .567)
  const insist = ramp(t, .575, .609)
  const surprise = beat(t, .499, .545, .585, .65)
  p.left.compact = p.right.compact = true

  if (victim) {
    // He obliges halfway before he hears who has the bad seats.
    const listen = beat(t, .028, .179, .376, .468)
    const prepare = accent(t, .354, .43, .469)
    const obey = beat(t, .444, .501, .511, .55)
    const brace = beat(t, .415, .479, .503, .541)
    const present = beat(t, .49, .535, .608, .672)
    const fall = phase(t, .613, .686) ** 2
    const catchUp = ramp(t, .626, .68)
    const settle = arc(t, .686, .733)
    const turn = ramp(t, .035, .201)
    p.aim = .83 * turn
    p.forward = diagonal ? 0 : -.08 * beat(t, .394, .463, .642, .72)
    p.yaw = near * (.425 * turn + .698 * present - .231 * catchUp)
    const crouch = human ? spec.photo ? .221 : .325 : .256
    const sit = human ? spec.photo ? .277 : .434 : .377
    p.stretch = 1 + .062 * listen + .075 * prepare - crouch * obey
      + .092 * present - sit * fall + .06 * settle
    p.pitch = -.044 * listen + .131 * obey - .072 * present + .213 * catchUp
    p.roll = near * (.052 * prepare - .067 * present)
    p.headYaw = near * (.251 * listen + .169 * obey + .201 * present + .124 * catchUp)
    p.headPitch = -.156 * listen - .283 * prepare + .291 * obey - .342 * present + .282 * catchUp
    p.headRoll = near * (.168 * listen - .18 * prepare + .235 * surprise - .113 * catchUp)
    p.lookX = near * (-.514 * listen + .817 * surprise)
    p.lookY = .64 * listen + .911 * prepare - .847 * obey + .536 * present - .8 * catchUp
    // His palms describe the full width of the balcony.
    if (human) {
      // Ease the two folded wrists apart in sequence.
      hand(p, near, beat(t, .326, .409, .428, .477), .032, .04, .157, -.741)
    } else {
      hand(p, near, listen, .016, -.061, -.134, -.285)
      hand(p, far, listen, .023, -.033, .062, -.684)
    }
    both(p, brace, diagonal ? -.012 : .036, -.049, .015, -1.077, 'open')
    both(p, present, crowded ? .095 : .132, plush ? .212 : .306, -.043, plush ? -.485 : -.913, 'open', .098)
    both(p, catchUp, diagonal ? -.02 : .031, -.016, .009, -1.14, 'open')
    if (plush && spec.photo) hand(p, near, present, .006, -.018, .034)
    if (plush) hand(p, near, accent(t, .466, .51, .534), -.031, 0, .005, .206)
    blink(p, obey + fall)
    emote(p, 'smile', listen)
    emote(p, 'oops', command)
    emote(p, 'angry', surprise)
    emote(p, 'shock', insist)
    emote(p, 'sad', catchUp)
    retire(p, t, .692, .778)
  } else {
    // The elbow leads. The hand stays up while she waits for compliance.
    const breath = accent(t, .005, .069, .159)
    const show = beat(t, .019, .189, .683, .863)
    const up = beat(t, .106, .269, .637, .743)
    const sweep = ramp(t, .344, .429)
    const wrist = ramp(t, plush ? .362 : .387, .442)
    const check = beat(t, .579, .687, .736, .832)
    const see = beat(t, .705, .813, .858, .966)
    const land = accent(t, .8, .864, .948)
    const way = clamp(1 - (diagonal ? 1.39 : 1) / Math.max(1, spec.distance))
    const authority = random(spec.seed, 3)
    p.advance = way * ramp(t, .037, .263) + (1 - way) * ramp(t, .725, .864)
    p.side = 0
    p.aim = .92 * show
    p.yaw = near * (-.369 * show - .191 * sweep * up + .087 * surprise + .38 * see)
    p.lift = .119 * arc(t, .065, .26) + (diagonal ? plush ? .68 : .433 : .132) * arc(t, .725, .864)
    p.stretch = 1 - .057 * breath + .062 * up - .089 * check - .108 * land
    p.pitch = -(plush ? .025 : .09) * breath - .057 * up + .138 * command - .083 * surprise + .158 * check
    p.roll = near * (-.084 * up + .127 * command + .062 * check - .076 * see)
    p.headYaw = near * (1.111 * show - .099 * command + .274 * surprise - .467 * see)
    p.headPitch = -.188 * up + .364 * command - .146 * surprise + .378 * check - .21 * see
    p.headRoll = near * ((.172 + .096 * authority) * up - .316 * surprise + .143 * see)
    p.lookX = near * (-.43 * up + .813 * surprise - .916 * see)
    p.lookY = .491 * up - .784 * command - .803 * check + .62 * see
    hand(p, far, show, -.057, plush ? -.104 : -.041, .004, -.916)
    hand(p, near, up, .101 - (portrait ? .002 : .083) * sweep, .527 - .224 * sweep - .056 * insist,
      .158 + (portrait ? .158 : .113) * sweep, -.521 - 1.911 * wrist - .441 * insist, 'open', .127)
    const startPoint = plush && diagonal ? .346 : .412
    hand(p, near, beat(t, startPoint, startPoint + .033, .637, .735), 0, 0, 0, 0, 'point')
    // The wider sleeve and plaits need room to pass a spectator's crown.
    if (plush && diagonal) {
      p.yaw -= near * .206 * beat(t, .15, .255, .414, .526)
      hand(p, near, beat(t, .191, .248, .334, .413), -.069, .083, -.048)
      if (spec.photo) hand(p, near, beat(t, .37, .441, .607, .644), -.038, 0, .055)
      p.yaw -= near * .134 * beat(t, .588, .635, .698, .746)
    }
    if (portrait && (!crowded || wood && !diagonal)) p.yaw += near * .24 * show
    if (spec.photo) {
      if (human) p.headYaw -= near * .619 * check
      if (plush) {
        hand(p, near, beat(t, .055, .125, .164, .257), .129, .006, -.084)
        hand(p, near, beat(t, .145, .227, .341, .437), .068, .012, -.049)
        if (!diagonal) hand(p, near, accent(t, .602, .666, .739), -.01, 0, -.018)
      }
      hand(p, near, accent(t, .127, .183, .263), .069, .028, -.026)
      hand(p, near, accent(t, .643, .704, .75), .07, -.016, -.022)
    }
    blink(p, breath + accent(t, .492, .512, .532) + land)
    emote(p, 'angry', up)
    emote(p, 'oops', surprise)
    emote(p, 'smug', check)
    emote(p, 'smile', see)
  }
  if (portrait) {
    p.headPitch *= plush ? .214 : .482
    p.headRoll *= .52
    p.headYaw *= victim ? .58 : .303
  }
}]
