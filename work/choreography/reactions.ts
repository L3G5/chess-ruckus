import { restPose } from './model'
import type { Pose, Reaction, Role, Side } from './model'
import {
  accent, arc, beat, blink, both, clamp, emote, faceHeight,
  finish, hand, mirror, opposite, phase, ramp, random, wave,
} from './motion'

/**
 * Seconds here are absolute rather than incremental. A frame skip, replay,
 * clock pause or missing actor never changes the others' choreography.
 */
export function sampleIdle(role: Role, seed: number, seconds: number): Pose {
  const p = restPose()
  const breathing = wave(seconds, .21 + random(seed, 1) * .09, random(seed, 2))
  const gazeClock = seconds * (.046 + .024 * random(seed, 3)) + random(seed, 4)
  const g = gazeClock - Math.floor(gazeClock)
  const glance = mirror(seed, 10 + Math.floor(gazeClock)) * beat(g, .07, .097, .16, .19)
  const eyelidClock = seconds / (3.2 + 3.1 * random(seed, 5)) + random(seed, 6)
  const b = eyelidClock - Math.floor(eyelidClock)
  p.blink = accent(b, .37, .383, .404)
  if (random(seed, 20 + Math.floor(eyelidClock)) < .17) blink(p, accent(b, .42, .433, .459))
  p.headYaw = .21 * glance
  p.headPitch = -.014 * breathing
  p.stretch += .009 * breathing
  both(p, breathing, .003, .008, 0)

  // A long hold between gestures keeps a full board from looking like a chorus line.
  const tell = beat(g, .65, .674, .696, .735)
  const s = mirror(seed)
  switch (role) {
    case 'p': // Practise a victory fist when nobody is watching.
      p.headRoll = s * .10 * tell
      hand(p, s, tell, .01, .10, .07, -.2)
      break
    case 'n': // The toast stays almost level. The horse does not.
      p.headRoll = .034 * wave(seconds, .31, random(seed, 7)) + .12 * tell
      p.headYaw += .035 * breathing
      p.headPitch -= .07 * tell
      hand(p, 1, tell, -.02, .13, .05, -.22)
      break
    case 'b': // Feign surprise on hearing a rumour.
      p.headRoll = -.095 * glance
      p.headPitch -= .08 * tell
      hand(p, s, tell, -.11, .17, .12)
      break
    case 'r': // Check the two jambs of an imaginary door.
      p.headPitch += .12 * tell
      p.headYaw += s * .11 * wave(phase(g, .65, .735)) * tell
      p.stretch = 1 + .0035 * breathing
      break
    case 'q':
      p.headPitch -= .08 * tell
      p.headRoll = s * (.04 * tell + .016 * breathing)
      hand(p, opposite(s), tell, -.04, .12, .05, .22)
      break
    case 'k': // Keep track of the exits.
      p.headYaw += .29 * s * wave(phase(g, .65, .735)) * tell
      p.headPitch += .07 * tell
      both(p, tell, -.05, .045, .06)
      break
  }
  return p
}

const reactionMs: Record<Reaction, number> = {
  slap: 1500, dodge: 1500, mock: 1800, rude: 1800, glare: 1800,
  check: 830, alarm: 830, cheer: 1430, mate: 1430, draw: 1800,
  shuffle: 1040, parcel: 820, talk: 930, select: 430,
}

export const reactionDuration = (kind: Reaction) => reactionMs[kind]

/** The hand sails right over an abruptly shortened colleague. */
function missedSlap(p: Pose, t: number, s: Side, dodging: boolean) {
  const faceOff = beat(t, 0, .17, .69, .95)
  const wind = beat(t, .05, .265, .305, .415)
  const swing = accent(t, .302, .422, .627)
  const pause = beat(t, .428, .52, .67, .776)
  const embarrassed = beat(t, .648, .744, .862, 1)
  const look = beat(t, .13, .27, .72, .94)
  p.aim = .77 * faceOff

  if (dodging) {
    const duck = beat(t, .288, .371, .534, .686)
    const peek = accent(t, .558, .628, .723)
    const pop = arc(t, .631, .81)
    p.aim -= .23 * pause
    p.stretch += .094 * wind - .445 * duck + .09 * pop - .113 * accent(t, .77, .812, .9)
    p.lift = .14 * pop
    p.pitch = -.09 * wind + .136 * duck - .14 * pop
    p.roll = s * (.16 * duck - .074 * pop)
    p.headPitch = -.13 * look - .15 * peek - .19 * duck
    p.headRoll = s * (.27 * peek - .18 * embarrassed)
    both(p, duck, -.012, .044, .058, -.483, 'open')
    both(p, embarrassed, .092, .124, .108, -.87, 'open')
    blink(p, beat(t, .323, .36, .477, .558))
    emote(p, 'shock', wind)
    emote(p, 'scared', duck)
    emote(p, 'smug', peek + pop + embarrassed)
    return
  }

  // The swing is forward, then *across* the body. The glove hangs a beat
  // after the miss. The actor studies it before checking on the other pawn.
  const follow = beat(t, .405, .492, .553, .673)
  const droop = accent(t, .48, .616, .75)
  p.aim += .224 * swing - .48 * embarrassed
  p.yaw = s * (-.65 * wind + .54 * follow - .136 * embarrassed)
  p.pitch = -.14 * wind + .134 * swing + .146 * follow + .13 * embarrassed
  p.roll = s * (-.168 * wind + .25 * follow)
  p.headYaw = s * (.376 * wind - .41 * follow + .248 * embarrassed)
  p.headPitch = .10 * wind + .39 * droop + .10 * embarrassed
  p.stretch += -.132 * wind + .16 * swing - .164 * droop
  // Retract the open hand sideways *before* bringing it down, so there is
  // always light between the glove and the head of the ducking actor.
  const raised = beat(t, .064, .252, .485, .619)
  const sweep = ramp(t, .289, .491)
  const reach = accent(t, .307, .412, .509)
  hand(p, s, raised, .052 - .701 * sweep, .468 + .134 * reach,
    -.178 + .895 * reach - .091 * ramp(t, .419, .543), -.344 - .831 * sweep, 'open', .324)
  hand(p, s, droop, -.01, -.104, .098, -.24)
  hand(p, opposite(s), swing + .6 * follow, .11, .046, -.135, .31)
  both(p, embarrassed, -.23, .155, .225, -.51, 'open')
  blink(p, accent(t, .36, .416, .456))
  emote(p, 'angry', wind + swing)
  emote(p, 'shock', follow + pause)
  emote(p, 'oops', embarrassed)
}

/** One performer takes an insulting bow. Another catches the tail of it. */
function caught(p: Pose, t: number, s: Side, kind: 'mock' | 'rude' | 'glare') {
  const show = beat(t, .064, .18, .432, .552)
  const caught = beat(t, .425, .505, .842, .971)
  const no = beat(t, .523, .584, .726, .781)
  const deny = no * wave(phase(t, .529, .781), 2.1)
  const sorry = accent(t, .746, .844, .994)

  if (kind === 'glare') {
    // Accept applause, stop mid-wave, hold the stare through the apology.
    const headStart = beat(t, .294, .404, .84, .976)
    p.aim = .51 * beat(t, .353, .477, .85, .977)
    p.yaw = -.421 * s * show
    p.headYaw = s * (-.321 * show + .407 * headStart)
    p.headPitch = -.196 * show + .18 * caught
    p.headRoll = -.143 * s * headStart
    p.stretch += .081 * headStart - .07 * accent(t, .415, .476, .586)
    hand(p, opposite(s), show, .044, .34, .044, .61 * wave(t, 3.9), 'open')
    hand(p, s, caught, -.006, .122, .243, -.66, 'point', .12)
    blink(p, accent(t, .298, .365, .407))
    emote(p, 'smug', show)
    emote(p, 'angry', headStart)
    return
  }

  const jump = arc(t, .466, .643)
  const cower = beat(t, .631, .681, .895, .989)
  p.aim = .18 * show + .41 * caught
  p.pitch = -.126 * show - .258 * jump + .409 * sorry
  p.roll = s * (.159 * show - .136 * deny)
  p.headYaw = s * (.312 * show + .24 * caught + .62 * deny)
  p.headPitch = -.205 * show - .153 * jump + .263 * sorry
  p.headRoll = s * (.105 * show + .092 * no)
  p.stretch += .14 * show + .118 * jump - .228 * cower
  p.lift = .242 * jump
  if (kind === 'rude') {
    // The finger is only ever realized for an explicit opt-in 'rude' cue.
    hand(p, s, show, .054, .457, .142, -.09, 'rude', .58)
  } else {
    hand(p, s, show, .042, .38, .086, .75 * wave(t, 5.2), 'open', .29)
    hand(p, opposite(s), show, -.084, .14, .062, .64)
  }
  both(p, caught, .047, .28, .121, -.279, 'open', .16)
  hand(p, s, deny, .16, .078, .06, .686)
  hand(p, opposite(s), deny, -.16, .078, -.06, -.686)
  both(p, sorry, -.282, -.21, .12, -.45, 'open')
  blink(p, accent(t, .753, .847, .922))
  emote(p, 'smug', show)
  emote(p, 'shock', jump)
  emote(p, 'scared', no)
  emote(p, 'oops', sorry)
}

/** One business per role. Also used at lower amplitude for an ensemble. */
function delivery(p: Pose, role: Role, t: number, s: Side, power: number) {
  const a = beat(t, .04, .22, .65, .94) * power
  const b = accent(t, .26, .448, .63) * power
  const c = accent(t, .527, .712, .917) * power
  const o = opposite(s)
  const eye = faceHeight[role] - .37
  p.headPitch += .105 * (b + c) - .075 * a
  p.headYaw += s * .205 * a
  switch (role) {
    case 'p':
      // Make a big point, then point back at oneself.
      hand(p, s, a, .055, .156, .233, -.74, 'point', .22)
      hand(p, o, c, -.252, .092, .234, -.94, 'point')
      p.pitch += .112 * b
      emote(p, 'smug', a)
      break
    case 'n':
      // Toast, forget the point and hiccup.
      hand(p, 1, a, .039, .31, .087, -.257)
      hand(p, -1, b, .1, .13, .092, -.573, 'open')
      p.roll += s * (.145 * a - .23 * c)
      p.stretch += .108 * c
      p.headRoll += s * .166 * b
      emote(p, 'smile', a)
      emote(p, 'oops', c)
      break
    case 'b':
      hand(p, s, a, -.124, eye - .08, .186, -.424, 'open', .15)
      hand(p, o, c, .04, .102, .192, -.666, 'point')
      p.headRoll += -.266 * s * a
      emote(p, 'shock', b)
      emote(p, 'smug', c)
      break
    case 'r':
      // Measure a gap twice. It still isn't up to code.
      both(p, a, .097, .128, .124, -.225, 'open')
      both(p, b + c, -.101, -.065, .119, -.278, 'open')
      p.headPitch += .133 * b
      p.headYaw += -.239 * s * c
      emote(p, 'angry', c)
      break
    case 'q':
      hand(p, s, a, .141, .272, .112, -.727, 'open')
      hand(p, o, a, -.203, .079, .212, -.59, 'open')
      p.headPitch -= .186 * b
      p.headRoll += .217 * s * a
      emote(p, 'smug', a)
      break
    case 'k':
      hand(p, s, a, .043, .308, .091, -.308, 'point')
      hand(p, o, a, -.123, .13, .18, -.364)
      p.headYaw += s * (.4 * b - .62 * c)
      p.stretch += .088 * b - .103 * c
      emote(p, 'smug', a)
      emote(p, 'scared', c)
      break
  }
}

function ensemble(p: Pose, kind: 'check' | 'alarm' | 'mate' | 'cheer', role: Role, seed: number, t: number) {
  // A short ripple, strongest on the endangered monarch. Avoid literal whole-
  // board synchrony. Everybody is back at rest before the cue ends.
  const key = role === 'k'
  const u = phase(t, key ? .008 : random(seed, 5) * .175, .958 + random(seed, 6) * .042)
  const s = mirror(seed)
  const on = beat(u, .06, .271, .674, .96)
  const peak = accent(u, .02, .222, .446)
  const settle = accent(u, .331, .488, .714)
  const weight = (.69 + random(seed, 7) * .31) * (key ? 1 : .74)
  if (kind === 'check') {
    delivery(p, role, u, s, weight)
    p.lift = .087 * arc(u, .124, .492) * weight
    p.stretch += (.097 * on - .133 * settle) * weight
    p.headPitch -= .14 * weight * peak
    emote(p, 'smug', on)
  } else if (kind === 'alarm') {
    const tremble = wave(u, 4.65) * on
    p.lift = (key ? .312 : .104) * arc(u, .081, .444) * weight
    p.stretch += (.198 * peak - .239 * settle - .081 * on) * weight
    p.roll = s * (.146 * peak + .066 * tremble) * weight
    p.pitch = -.126 * peak * weight
    p.headYaw = s * (.328 * peak - .302 * settle + .125 * tremble) * weight
    both(p, weight * on, key ? -.103 : .012, key ? .408 : .28, .134, -.55, 'open', .16)
    blink(p, .8 * settle)
    emote(p, 'scared', on)
    emote(p, 'shock', peak)
  } else if (kind === 'cheer') {
    const jumps = arc(u, .13, .467) + .72 * arc(u, .536, .816)
    const applause = on * (.5 + .5 * wave(u, 4, .04))
    p.lift = weight * (role === 'r' ? .12 : .318) * jumps
    p.stretch += weight * (.15 * jumps - .157 * (settle + accent(u, .78, .82, .94)))
    p.roll = s * .18 * weight * jumps
    p.headPitch = -.19 * on
    p.headYaw = s * .249 * on * wave(u, 1.5)
    if (role === 'r' || role === 'b') {
      both(p, on, .016, .127, .221, -.85, 'open')
      both(p, applause, -.247, .035, .036, -.65, 'open')
    } else {
      both(p, on, .088, .284, .058, -.39, 'open')
      hand(p, s, jumps, .002, .109, .035, .52, 'open')
    }
    emote(p, 'smile', on)
  } else {
    const collapse = beat(u, .22, .472, .788, 1)
    const denial = wave(phase(u, .093, .521), 1.7) * on
    p.stretch += .131 * peak - (key ? .424 : .21 * weight) * collapse
    p.pitch = -.15 * peak + (key ? .295 : .167) * collapse
    p.roll = s * (.089 * peak - .155 * collapse) * weight
    p.headYaw = s * .31 * denial
    p.headPitch = -.112 * peak + .274 * collapse
    both(p, peak, .032, .268, .108, -.42, 'open')
    if (key || role === 'p') both(p, collapse, -.215, faceHeight[role] - .414, .24, -.81, 'open')
    else both(p, collapse, .052, -.174, .027, -.84, 'open')
    blink(p, collapse)
    emote(p, 'shock', peak)
    emote(p, 'sad', collapse)
  }
}

/**
 * For slap + dodge or mock/rude + glare, pass the same t to both, and use
 * opposite sides. Side is +1 if this actor's partner is to its screen right.
 * The only obscene gesture requires the explicit 'rude' reaction.
 */
export function sampleReaction(kind: Reaction, role: Role, seed: number, t: number, side: Side = 1): Pose {
  t = clamp(t)
  const p = restPose()
  if (t === 0 || t === 1) return p
  const s = mirror(seed)
  switch (kind) {
    case 'slap': case 'dodge':
      missedSlap(p, t, side, kind === 'dodge')
      break
    case 'mock': case 'rude': case 'glare':
      caught(p, t, side, kind)
      break
    case 'check': case 'alarm': case 'cheer': case 'mate':
      ensemble(p, kind, role, seed, t)
      break
    case 'draw':
      // A small mutual bow for a standalone reaction without a company.
      p.pitch=.22*beat(t,.18,.43,.59,.85)
      p.headPitch=.23*beat(t,.14,.36,.52,.80)
      p.blink=beat(t,.28,.40,.47,.62)
      break
    case 'talk':
      delivery(p, role, t, s, 1)
      break
    case 'select': {
      const attentive = beat(t, .035, .283, .608, 1)
      p.headPitch = -.15 * attentive
      p.headRoll = .103 * s * attentive
      p.stretch += .083 * attentive
      hand(p, s, attentive, .055, .17, .054, -.29, 'open')
      emote(p, 'smile', attentive)
      break
    }
    case 'shuffle': {
      // Look for the usual neighbour, check the other side, try to fit in.
      const u = phase(t, .168 * random(seed, 8), 1)
      const hop = arc(u, .145, .666)
      const inspect = beat(u, .06, .257, .762, .931)
      const doubleTake = wave(phase(u, .298, .853), 1.18) * inspect
      p.yaw = s * (.615 * hop + .273 * doubleTake)
      p.headYaw = s * (-.434 * hop + .52 * doubleTake)
      p.roll = -.141 * s * inspect
      p.lift = (.13 + .202 * random(seed, 9)) * hop
      p.stretch += -.137 * accent(u, .005, .143, .297) + .087 * hop - .127 * accent(u, .581, .675, .825)
      both(p, inspect, .069, .116, .111, -.648, 'open')
      blink(p, accent(u, .679, .745, .796))
      emote(p, 'oops', inspect)
      break
    }
    case 'parcel': {
      // A recipient catches a delivery, hugs it, and waves the courier away.
      const receive = beat(t, .038, .232, .485, .707)
      const hug = accent(t, .254, .458, .687)
      const sign = accent(t, .556, .749, 1)
      both(p, receive, .094, .218, .239, -.425, 'open')
      both(p, hug, -.286, -.163, .003, -1.1, 'open')
      hand(p, s, sign, .036, .287, .104, .48 * wave(t, 5), 'open')
      p.stretch += .156 * receive - .364 * hug
      p.pitch = -.17 * receive + .36 * hug
      p.headPitch = -.257 * receive + .475 * hug
      p.headYaw = .234 * s * sign
      emote(p, 'shock', receive)
      emote(p, 'smile', sign)
      break
    }
  }
  return finish(p, role)
}
