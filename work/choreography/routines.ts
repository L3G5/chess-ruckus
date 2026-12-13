import type { MoveSpec, Pose, Role, Side } from './model'
import {
  TAU, accent, arc, beat, blink, both, clamp, ease, emote,
  glove, hand, mirror, opposite, phase, ramp, random, skips, wave,
} from './motion'

/** Coordinates shared by each quiet-move routine. */
interface Score {
  p: Pose
  s: Side
  t: number  // complete clip
  u: number  // linear clock between takeoff and touchdown
  prep: number
  air: number
  hold: number
  land: number
  recover: number
}
type Routine = [name: string, ms: number, perform: (score: Score) => void]

/** Speed up in the middle of each short step, brake on contact. */
function steps(u: number, count: number) {
  const x = u * count
  return (Math.floor(x) + ease(x % 1)) / count
}

/** Short acceleration and braking ramps with a constant-speed glide between. */
function coast(u: number) {
  const edge = .127
  const run = u < edge ? u * u / (2 * edge)
    : u > 1 - edge ? 1 - edge - (1 - u) ** 2 / (2 * edge)
    : u - edge / 2
  return run / (1 - edge)
}

function pump(p: Pose, amount: number, reach = .17) {
  hand(p, -1, amount, 0, .091, reach, -.39)
  hand(p, 1, -amount, 0, .091, reach, -.39)
  p.yaw += .23 * amount
}

function salute(p: Pose, s: Side, weight: number) {
  hand(p, s, weight, -.092, .337, .184, -1.07, 'open', .15)
  p.headPitch -= .107 * weight
}

function palms(p: Pose, weight: number) {
  both(p, weight, -.216, .137, .212, -.47, 'open')
}

const pawn: Routine[] = [
  ['First day', 622, ({ p, s, u, hold, air, land }) => {
    // One textbook spring, followed by an over-eager nod.
    p.advance = ease(u)
    p.lift = .43 * air
    p.pitch += .24 * land
    p.stretch += .114 * air
    salute(p, s, hold)
    hand(p, opposite(s), air, .05, -.07, -.053)
    emote(p, 'smile', hold)
  }],
  ['Filing a grievance', 701, ({ p, s, u, hold }) => {
    p.advance = steps(u, 2)
    p.lift = .204 * skips(u, 2)
    const march = s * wave(u) * hold
    p.roll = -.244 * march
    p.side = .084 * march
    pump(p, march)
    p.headPitch = .123 * hold
    emote(p, 'angry', hold)
  }],
  ['Lunch break', 590, ({ p, s, u, air, land, recover }) => {
    p.advance = ease(1 - (1 - u) ** 2.21)
    p.lift = .087 * skips(u, 4)
    p.pitch += .303 * air - .34 * land
    p.side = s * .15 * wave(u) * air
    both(p, air, .049, -.011, -.216, .85)
    both(p, land, .12, .243, .256, -.35, 'fist')
    emote(p, 'smile', air)
    emote(p, 'oops', land + recover)
  }],
  ['Acting manager', 733, ({ p, s, u, hold, land, recover }) => {
    // A grand order, one overlarge step, then a scramble for the paperwork.
    const order = beat(u, 0, .142, .399, .61)
    const catchUp = accent(u, .482, .731, 1)
    p.advance = .785 * ramp(u, 0, .5) + .215 * ramp(u, .5, 1)
    p.lift = .321 * arc(u, 0, .5) + .089 * arc(u, .5, 1)
    p.roll = s * (.24 * hold - .45 * land + .178 * recover)
    p.aim *= .45
    p.yaw = -.29 * s * order
    p.headYaw += s * (.67 * catchUp - .173 * order)
    p.headRoll = -.174 * s * hold
    hand(p, s, hold, .134, .202 + .108 * catchUp, .168, -.146, 'fist')
    hand(p, opposite(s), order, .104, .244, .083, -1.18, 'point', .177)
    hand(p, opposite(s), catchUp, -.117, .143, .194, -.361, 'open')
    emote(p, 'smug', hold)
    emote(p, 'shock', catchUp + land)
  }],
  ['Union rep', 685, ({ p, s, t, u, hold }) => {
    const shout = beat(t, .01, .125, .36, .517)
    const point = beat(t, .35, .504, .682, .912)
    p.advance = .123 * ramp(u, 0, .314) + .877 * ramp(u, .394, 1)
    p.lift = .232 * arc(u, .394, 1)
    p.yaw = s * (.97 * shout - .493 * point)
    p.roll = s * (-.163 * shout + .156 * point)
    hand(p, opposite(s), shout, -.19, .132, .163, -.42, 'open')
    hand(p, s, point, .028, .154, .31, -.87, 'point', .32)
    emote(p, 'angry', hold)
  }],
  ['Dress rehearsal', 761, ({ p, s, u, air, land, recover }) => {
    p.advance = ramp(u, .114, .844)
    p.lift = .245 * air
    p.side = .177 * s * air
    p.yaw = s * TAU * ramp(u, .037, .974)
    both(p, air, .123, .213, .015, -.42, 'open')
    hand(p, s, land + .64 * recover, -.147, .364, .045, -.577)
    p.headPitch -= .211 * land
    emote(p, 'smug', air)
    emote(p, 'oops', land)
  }],
  ['Double time', 624, ({ p, s, u, hold }) => {
    const run = u * (.62 + .38 * u)
    p.advance = steps(run, 3)
    p.lift = (.135 + run * .09) * skips(run, 3)
    pump(p, wave(run, 1.5) * s * hold)
    p.pitch += .27 * hold
    p.headPitch -= .133 * hold
    emote(p, 'scared', hold)
  }],
  ['Whatever that was', 694, ({ p, s, t, u, air, hold }) => {
    const sneak = beat(t, .05, .22, .528, .74)
    const relief = accent(t, .586, .783, .963)
    p.advance = .344 * ramp(u, 0, .381) + .656 * ramp(u, .537, .962)
    p.stretch -= .273 * sneak
    p.side = .227 * s * air
    p.yaw = -.81 * s * sneak
    p.lift = .204 * arc(u, .537, 1)
    p.headYaw = -.53 * s * hold
    p.headPitch += .169 * sneak
    both(p, relief, .087, .137, .135, -.82, 'open')
    emote(p, 'scared', sneak)
    emote(p, 'smile', relief)
  }],
  ['Heavyweight tryouts', 703, ({ p, t, u, hold, land }) => {
    // A slow flex, then drag the whole weight along the felt.
    p.advance = ramp(u, .216, .834)
    p.stretch += .204 * hold - .16 * land
    p.pitch -= .264 * hold
    both(p, hold, .064, .283, .012, .34, 'fist', .45)
    p.headYaw = .377 * hold * wave(t, 1.25)
    emote(p, 'smug', hold)
    emote(p, 'oops', land)
  }],
  ['Punching out', 647, ({ p, s, t, u, prep, land, recover }) => {
    const punch = accent(t, .142, .383, .69)
    const inspect = beat(t, .495, .746, .816, .989)
    p.advance = .886 * ramp(u, 0, .727) + .114 * ramp(u, .727, 1)
    p.lift = .452 * arc(u, 0, .727) + .076 * arc(u, .727, 1)
    // Wind the shoulder back, then throw the fist up beside the grin.
    // The pawn notices the sore hand just before the second hop.
    p.aim *= .25
    p.roll = s * (.32 * punch - .085 * prep)
    p.yaw = s * (.18 * prep - .32 * punch)
    const swing = beat(t, .135, .235, .622, .735) + accent(t, .816, .918, .989)
    hand(p, s, swing, .145, 0, 0)
    hand(p, s, punch, -.05, .541, .147, -.176, 'fist', .07)
    hand(p, s, inspect, -.056, .141, .346, -.457, 'open')
    p.headPitch += .328 * inspect - .118 * punch
    p.headYaw = s * (.138 * punch + .362 * inspect)
    emote(p, 'smug', punch)
    emote(p, 'oops', land + recover)
  }],
  ['Borrowed swagger', 734, ({ p, s, u, hold, land }) => {
    const strut = wave(u, 1.5) * s
    p.advance = .8 * u + .2 * steps(u, 3)
    p.aim *= .34
    p.side = .157 * strut
    p.roll = -.271 * strut
    p.headRoll = .151 * s * wave(u, 1.5, -.12) * hold + .274 * s * land
    p.headPitch -= .179 * hold
    p.lift = .045 * skips(u, 3)
    // One hand on the hip. The other twirls the cane on the second step.
    hand(p, s, hold, .099, .153 + .099 * arc(u, .275, .749), .166, -.11, 'fist')
    hand(p, opposite(s), hold, -.078, .053, .057, -.86)
    emote(p, 'smug', hold)
    emote(p, 'oops', land)
  }],
  ['Hold the elevator', 598, ({ p, t, u, hold, land }) => {
    // Two steps in place. Only the final lunge makes the door.
    p.advance = .16 * ramp(u, 0, .65) + .84 * ramp(u, .631, 1)
    p.lift = .057 * skips(u, 3) + .185 * arc(u, 2 / 3, 1)
    p.pitch += .25 * hold + .203 * land
    both(p, hold, -.059, .21, .328, -.364, 'open', .17)
    p.stretch -= .142 * land
    blink(p, accent(t, .701, .78, .835))
    emote(p, 'scared', hold)
    emote(p, 'oops', land)
  }],
]

/**
 * A jump may crest early, late, or glide over a longer stretch. Join rising
 * and falling parabolas at zero vertical speed, keeping a little gravity
 * through the glide. The last hoof hits on the shared wood-and-knock cue.
 * Each rider supplies its own horizontal path within that clearance window.
 */
function vault(t: number, height: number, riseTo: number, fallFrom = riseTo, launch = .084) {
  const rising = phase(t, launch, riseTo)
  const falling = phase(t, fallFrom, .827)
  return (height - .149) * (1 - (1 - rising) ** 2 - falling ** 2) + .149 * arc(t, launch, .827)
}

const knight: Routine[] = [
  ['To your health', 765, ({ p, s, t, hold, air, land }) => {
    // Clear the bottles early, coast, then tip the cup on the way down.
    p.advance = ramp(t, .106, .659)
    p.lift = vault(t, 1.565, .337, .498)
    hand(p, 1, hold, .044, .459, .046, -.18, 'fist', .16)
    hand(p, -1, air, .08, .092, .116, -.95, 'open')
    p.roll = .225 * s * air - .32 * accent(t, .47, .655, .79)
    p.headYaw = .317 * hold
    p.headPitch -= .246 * air
    emote(p, 'smile', hold)
    emote(p, 'oops', land)
  }],
  ['Wrong lead', 794, ({ p, s, t, prep, hold }) => {
    const bank = s * wave(ramp(t, .147, .758))
    p.advance = .42 * ramp(t, .153, .407) + .58 * ramp(t, .401, .751)
    p.lift = vault(t, 1.638, .381, .569)
    p.side = -.238 * bank
    p.yaw = .737 * s * prep - .891 * bank
    p.roll = .449 * bank
    p.headYaw = -.53 * s * prep + .429 * bank
    both(p, hold, .091, .147, .172, -.62, 'open')
    emote(p, 'scared', hold)
  }],
  ['Reverse saddle', 829, ({ p, s, t, u, air, land }) => {
    // Turn on the spot before travelling backwards.
    const backwards = beat(u, .046, .341, .722, .991)
    p.advance = ramp(t, .325, .745)
    p.lift = vault(t, 1.54, .47, .624, .148)
    p.pitch -= .353 * backwards
    p.aim = .075 * air
    p.yaw = 3.093 * s * backwards
    p.headYaw = -.846 * s * backwards
    both(p, backwards, .153, .233, -.047, -.41, 'open')
    emote(p, 'shock', air + land)
  }],
  ['L is for loop', 844, ({ p, t, u, hold, land }) => {
    palms(p, hold)
    p.advance = ramp(t, .206, .684)
    p.pitch += TAU * ramp(u, .141, .85)
    // In profile the snout hangs below the foot. Raise the turning centre
    // through horizontal, leaving finish() to handle the inverted base.
    p.lift = vault(t, 1.562, .406, .49) + .247 * Math.sin(p.pitch) ** 4 * hold
    p.stretch -= .187 * hold
    blink(p, beat(u, .184, .31, .676, .849))
    emote(p, 'oops', land)
  }],
  ['Last waltz', 851, ({ p, s, t, air, u, recover }) => {
    p.advance = ramp(t, .145, .77)
    p.lift = vault(t, 1.711, .376, .506, .066)
    p.side = .22 * s * arc(t, .21, .725)
    p.yaw = s * TAU * ease(u)
    p.roll = -.227 * s * air
    hand(p, s, air, .166, .263, .018, -.71, 'open')
    hand(p, opposite(s), air, -.202, .082, .208, -.63)
    p.headRoll = -.23 * s * air
    p.headPitch += .269 * recover
    emote(p, 'smug', air)
  }],
  ['No reins', 740, ({ p, s, t, air, land }) => {
    // Launch almost vertically, then bank hard into a late dive.
    p.advance = ramp(t, .281, .703)
    p.lift = vault(t, 1.518, .282, .551)
    both(p, air, .186, .151, -.018, -1.27, 'open')
    p.roll = .582 * air * s - .275 * land * s
    p.pitch += .401 * air
    p.headPitch -= .269 * air
    p.side = -.189 * air * s
    emote(p, 'smile', air)
  }],
  ['Polite hiccup', 795, ({ p, t, hold, land }) => {
    const hic = accent(t, .206, .312, .455) + accent(t, .559, .631, .741)
    p.advance = .269 * ramp(t, .155, .352) + .731 * ramp(t, .368, .692)
    p.lift = vault(t, 1.445, .331, .598) + .198 * hic
    p.stretch += .341 * hic - .229 * hold
    p.pitch -= .352 * hic
    p.headPitch += .299 * hic
    p.headYaw = -.213 * hold
    hand(p, -1, hold, -.204, .222, .27, -.313, 'open')
    hand(p, 1, hold, .061, -.054, -.018, .423)
    blink(p, hic ** 3)
    emote(p, 'oops', hold + land)
  }],
  ['Lost a stirrup', 840, ({ p, s, t, u, air, hold, land }) => {
    const tip = s * beat(u, .119, .346, .568, .88)
    p.advance = ramp(t, .123, .595)
    p.lift = vault(t, 1.52, .335, .456, .043)
    p.roll = 1.267 * tip - .236 * s * land
    p.headRoll = -.338 * tip
    pump(p, wave(u, 2) * s, .207)
    both(p, air, .067, .185, 0, -.484, 'open')
    emote(p, 'scared', hold)
  }],
  ['Parade salute', 767, ({ p, s, t, hold, air, land }) => {
    // A tall, straight-backed passage, then a deliberate drop to the mark.
    p.advance = .174 * ramp(t, .116, .42) + .826 * ramp(t, .39, .744)
    p.lift = vault(t, 1.51, .436, .641)
    salute(p, s, hold)
    hand(p, opposite(s), hold, .041, -.146, -.117)
    p.stretch += .13 * air
    p.pitch -= .24 * air
    p.yaw = .735 * s * air
    p.headPitch += .172 * land
    emote(p, 'smug', hold)
  }],
  ['Counting the corners', 836, ({ p, s, t, u, hold }) => {
    const first = beat(u, .001, .185, .391, .538)
    const second = beat(u, .42, .573, .826, .991)
    // Take the corner at the first pointing hand, wait, follow the second.
    p.advance = .627 * ramp(t, .162, .424) + .373 * ramp(t, .521, .733)
    p.lift = vault(t, 1.499, .344, .595)
    p.side = .238 * s * beat(t, .226, .401, .536, .683)
    p.headYaw = .514 * s * (first - second)
    hand(p, s, first, .031, .263, .196, -.81, 'point', .23)
    hand(p, opposite(s), second, .031, .263, .196, -.81, 'point', .23)
    p.yaw = .669 * s * (first - second)
    p.roll = .222 * s * (first - second)
    emote(p, 'oops', hold)
  }],
  ['Chasing the cork', 805, ({ p, t, u, air, land }) => {
    const catchIt = accent(u, .302, .576, .831)
    // Leave late on the pop, reaching up after the escaping cork.
    p.advance = ramp(t, .245, .779)
    p.lift = vault(t, 1.591, .504, .596, .186)
    p.side = -.136 * catchIt
    p.roll = .234 * catchIt
    p.headPitch -= .358 * air
    p.headYaw = .417 * wave(u)
    hand(p, 1, air, -.029, .411, .145, -.164)
    hand(p, -1, catchIt, -.205, .571, .131, -.616, 'open')
    hand(p, -1, beat(t, .602, .712, .79, .891), -.139, .092, .025)
    p.stretch += .125 * catchIt
    emote(p, 'shock', air)
    emote(p, 'oops', land)
  }],
  ['Bottle service', 851, ({ p, s, t, u, hold, land }) => {
    const roll = s * TAU * ramp(u, .146, .887)
    p.advance = .31 * ramp(t, .138, .413) + .69 * ramp(t, .302, .698)
    p.lift = vault(t, 1.558, .387, .561) + .182 * Math.sin(roll) ** 4
    p.side = -.207 * s * arc(t, .247, .705)
    p.roll = roll
    p.stretch -= .12 * hold
    hand(p, -1, hold, .129, .028, .015, -1.066, 'open')
    hand(p, 1, hold, .089, .277, .111)
    p.right.roll -= roll
    emote(p, 'smile', hold)
    emote(p, 'oops', land)
  }],
]

const bishop: Routine[] = [
  ['Strictly between us', 717, ({ p, s, u, air, hold }) => {
    // Sidle up, lean in, then slip away from the whisper.
    const lean = beat(u, .097, .323, .552, .772)
    p.advance = .437 * ramp(u, 0, .374) + .563 * ramp(u, .546, 1)
    p.roll = -.29 * s * lean
    p.yaw = .619 * s * air
    p.stretch -= .127 * lean
    p.headYaw = .434 * s * hold
    hand(p, opposite(s), hold, -.18, .202, .161, -.355, 'open', .12)
    emote(p, 'smug', hold)
  }],
  ['Sealed lips', 691, ({ p, s, t, u, hold }) => {
    const seal = beat(t, .094, .223, .587, .763)
    const zip = .53 * ramp(t, .226, .363) + .47 * ramp(t, .437, .568)
    // Zip the lips with the fingertip. Turn the wrist to finish the
    // stroke without reaching the whole forearm past the far cheek.
    p.advance = ramp(u, .398, .946)
    p.aim *= .35
    p.yaw = .326 * s * seal * (1 - 2 * zip)
    p.stretch -= .164 * seal
    p.pitch -= .21 * arc(u, .398, .946)
    // Clear the portrait frame before the finger rises. Keep the hand
    // forward until it drops below the chin, even on the larger gloves.
    const reach = beat(t, .023, .178, .702, .883)
    hand(p, s, reach, 0, 0, .41)
    hand(p, s, seal, -.205 - .077 * zip, .176 + .006 * zip, 0, -.25 + .39 * zip, 'point')
    if (reach) glove(p, s).humanOffset = { y: .041 * seal, z: -.179 * reach }
    p.headYaw = .13 * s * seal * (2 * zip - 1)
    p.headPitch += .148 * hold
    emote(p, 'oops', hold)
  }],
  ['First to know', 646, ({ p, s, u, air, hold }) => {
    p.advance = ease(1 - (1 - u) ** 2.38)
    p.pitch += .235 * air - .31 * accent(u, .347, .607, .94)
    p.lift += .17 * arc(u, 0, .57)
    p.headRoll = .263 * s * hold
    p.headYaw = -.507 * s * hold
    hand(p, s, hold, -.029, .318, .037, -.418, 'open', .2)
    emote(p, 'shock', hold)
  }],
  ['Polish the halo', 800, ({ p, s, u, air, hold }) => {
    // Clear the earcup on the way up and down. Draw the oval beside the
    // temple, rolling the fingertips in at the front of each stroke.
    const polish = wave(u, 1.2)
    const rise = wave(u, 1.2, .25)
    const out = .068 + .027 * polish + .4 * (1 - hold)
    hand(p, s, hold, out, .649 + .033 * rise, -.003 - .07 * polish, .77 - .1 * polish, 'open')
    p.advance = ramp(u, .241, .821)
    p.lift += .277 * beat(u, 0, .266, .775, 1)
    p.roll = .169 * s * polish * air
    p.headPitch -= .319 * air
    p.headYaw = s * .196 * polish * hold
    emote(p, 'smile', hold)
  }],
  ['Procession', 793, ({ p, t, u, hold }) => {
    palms(p, hold)
    p.advance = .8 * steps(u, 2) + .2 * u
    p.pitch += .226 * hold
    p.lift += .155 * skips(u, 2)
    p.headPitch += .186 * skips(u, 2)
    blink(p, beat(t, .089, .263, .488, .673))
    emote(p, 'smile', hold)
  }],
  ['Bend the truth', 725, ({ p, s, u, air, hold }) => {
    const weave = wave(u) * s
    p.advance = .78 * u + .22 * ease(u)
    p.side = .201 * weave
    p.roll = .292 * weave
    p.yaw = -.67 * weave
    p.headYaw = .319 * s * wave(u, 1, .233) * air
    both(p, hold, .046, .076, .111, -.793, 'open')
    emote(p, 'smug', hold)
  }],
  ['Collection plate', 721, ({ p, s, t, u, hold, land, recover }) => {
    // Brake as the coin leaves, then scoot after it.
    const follow = arc(t, .325, .626)
    p.advance = .724 * ramp(u, 0, .409) + .276 * ramp(u, .684, 1)
    p.lift += .164 * follow
    p.pitch += .143 * hold - .321 * follow
    both(p, hold, -.184, .014, .298, -1.331, 'fist')
    p.headPitch += .192 * hold - .295 * follow
    p.yaw = .354 * s * hold
    p.headYaw = -.522 * s * (land + recover)
    emote(p, 'smile', hold)
    emote(p, 'sad', land + recover)
  }],
  ['Holy roller', 813, ({ p, s, u, hold, air }) => {
    p.advance = ease(u)
    p.yaw = TAU * s * ease(u)
    p.roll = .235 * s * air
    p.lift += .319 * air
    palms(p, hold)
    p.headRoll = -.164 * s * hold
    blink(p, air)
  }],
  ['Hear no evil', 741, ({ p, s, t, u, hold }) => {
    const peek = beat(t, .376, .505, .677, .889)
    p.advance = .232 * ramp(u, 0, .255) + .768 * ramp(u, .566, 1)
    p.stretch -= .208 * (hold - peek)
    p.roll = .235 * s * peek
    p.lift += .157 * arc(u, .555, 1)
    both(p, hold, -.051, .274, .035, -.13, 'open', .17)
    hand(p, s, peek, .16, -.068, .031, -.72, 'open')
    p.headYaw = -.394 * s * peek
    p.headRoll = -.251 * s * peek
    blink(p, beat(t, .123, .174, .312, .423))
    emote(p, 'smug', peek)
  }],
  ['Breaking news', 638, ({ p, s, u, air, hold }) => {
    const semaphore = wave(u, 1.5) * s
    p.advance = steps(u, 3)
    p.pitch += .191 * air
    p.roll = -.147 * semaphore
    p.lift += .164 * skips(u, 3)
    both(p, hold, .123, .232, .081, -.893, 'fist')
    hand(p, 1, semaphore, 0, .159, 0, .424)
    hand(p, -1, -semaphore, 0, .159, 0, .424)
    emote(p, 'shock', hold)
  }],
  ['It was them', 714, ({ p, s, t, u, air, hold }) => {
    const point = beat(t, .293, .431, .683, .91)
    p.advance = .889 * ramp(u, .053, .56) + .111 * ramp(u, .766, 1)
    p.lift += .228 * arc(u, .079, .573)
    p.yaw = .66 * s * point
    p.headYaw = s * (.53 * point - .306 * air)
    p.roll = s * .231 * point
    hand(p, s, point, .156, .154, .19, -1.284, 'point', .27)
    hand(p, opposite(s), hold, -.181, .101, .192)
    emote(p, 'oops', hold)
  }],
  ['False modesty', 780, ({ p, s, t, u, hold }) => {
    const gasp = accent(t, .015, .312, .614)
    const relax = accent(t, .49, .718, .949)
    p.advance = ease(u ** 1.7)
    p.lift += .241 * arc(u, 0, .605)
    p.pitch += -.315 * gasp + .252 * relax
    p.yaw = .68 * s * relax
    p.headRoll = .188 * s * relax
    p.headYaw = -.436 * s * relax
    both(p, gasp, -.174, .222, .149, -.484, 'open')
    emote(p, 'shock', hold)
    emote(p, 'smug', relax)
  }],
]

const rook: Routine[] = [
  ['Freight lift', 790, ({ p, u, hold, land }) => {
    p.lift = .409 * beat(u, 0, .224, .797, 1)
    p.advance = ramp(u, .213, .807)
    p.stretch -= .173 * land
    p.headPitch += .183 * land
    both(p, hold, -.058, -.083, .067)
  }],
  ['Stop right there', 655, ({ p, s, u, hold, land }) => {
    p.advance = ease(1 - (1 - u) ** 2.36)
    hand(p, s, hold, .052, .223, .239, -.112, 'fist', .374)
    p.yaw = -.233 * s * hold
    p.pitch -= .225 * land + .264 * accent(u, .269, .541, .852)
    emote(p, 'angry', hold)
  }],
  ['Brick by brick', 769, ({ p, s, u, hold }) => {
    p.advance = steps(u, 3)
    p.lift = .178 * skips(u, 3)
    p.stretch -= .153 * hold * (1 - skips(u, 3))
    p.roll = .137 * s * wave(u, 1.5)
    pump(p, .788 * s * wave(u, 1.5))
    p.headPitch += .084 * hold
  }],
  ['Site survey', 733, ({ p, s, u, hold }) => {
    const scan = wave(u) * s
    // Scan each way from a full stop halfway along the file.
    p.advance = .493 * ramp(u, 0, .321) + .507 * ramp(u, .652, 1)
    p.side = -.142 * scan
    p.headYaw = .532 * scan
    p.headPitch += .126 * hold
    p.yaw = .771 * scan
    p.stretch += .131 * hold
    both(p, hold, .101, .126, .173, -.216, 'open')
    emote(p, 'angry', hold)
  }],
  ['Doors closing', 728, ({ p, t, u, hold }) => {
    const shut = beat(t, .375, .516, .609, .813)
    p.advance = .737 * ramp(u, .064, .573) + .263 * ramp(u, .708, 1)
    p.lift = .229 * arc(u, .064, .594)
    both(p, hold, .126, .091, .181, -.479, 'open')
    both(p, shut, -.331, .045, .083, -.7, 'open')
    p.headPitch += .216 * shut
    p.stretch -= .223 * shut
    blink(p, accent(t, .46, .517, .573))
  }],
  ['Foundation issues', 753, ({ p, s, t, u, hold }) => {
    const slip = s * beat(t, .123, .292, .478, .583)
    const fix = s * accent(t, .527, .611, .715)
    p.advance = .238 * ramp(u, 0, .383) + .762 * ramp(u, .429, .932)
    // Slide the foot into the lean. The top stays over the file.
    p.side = .184 * slip - .089 * fix
    p.roll = .432 * slip - .226 * fix
    p.headRoll = -.294 * slip + .117 * fix
    hand(p, opposite(s), hold, .071, .176, .058, -.513, 'open')
    emote(p, 'shock', Math.abs(slip))
    emote(p, 'smug', Math.abs(fix))
  }],
  ['Road roller', 687, ({ p, u, hold }) => {
    p.advance = coast(u)
    p.pitch += .19 * hold
    p.stretch -= .173 * hold
    both(p, hold, -.168, -.043, .243, -.59)
    const crank = wave(u, 2.15) * hold
    hand(p, 1, crank, 0, .101, .041)
    hand(p, -1, -crank, 0, .101, .041)
    p.headPitch += .09 * crank
    emote(p, 'angry', hold)
  }],
  ['Priority delivery', 647, ({ p, u, prep, air, land, recover }) => {
    p.advance = ramp(u, .38, .976)
    p.pitch += .288 * air - .424 * land + .172 * recover
    p.stretch -= .134 * land
    both(p, air, .015, -.087, -.152, .648)
    both(p, land, .023, .151, .284, -.406, 'open')
    p.headPitch += .234 * prep
    emote(p, 'shock', land)
  }],
  ['Approved', 672, ({ p, s, t, u, air, land }) => {
    const stamp = accent(t, .531, .71, .836)
    p.advance = ramp(u, .028, .782)
    p.lift = .346 * arc(u, .093, .858)
    p.roll = s * (.202 * air - .216 * stamp)
    p.stretch -= .123 * stamp
    hand(p, s, air, .041, .349, .098, -.121, 'fist', .295)
    hand(p, s, stamp, .014, -.354, .106, .467, 'fist', .269)
    p.headPitch += .253 * stamp
    emote(p, 'smug', land)
  }],
  ['Turnstile', 858, ({ p, s, u, hold }) => {
    p.advance = steps(u, 4)
    p.yaw = s * TAU * steps(u, 4)
    p.stretch -= .083 * skips(u, 4)
    both(p, hold, .173, .055, .015, -.971, 'open')
  }],
  ['Level check', 757, ({ p, s, u, hold, land }) => {
    const level = wave(u, 1.5) * s
    p.advance = .576 * ramp(u, 0, .689) + .424 * ramp(u, .682, 1)
    p.side = .113 * level
    p.headRoll = .275 * level
    p.headYaw = .286 * s * hold
    p.roll = -.251 * level
    both(p, hold, .129, .121, .105, -1.309, 'fist')
    p.headPitch += .227 * land
    emote(p, 'oops', land)
  }],
  ['Back it up', 816, ({ p, s, u, hold, land }) => {
    // A three-point turn. Keep the reverse correction short even on a long file.
    p.advance = .387 * ramp(u, 0, .362) - .073 * ramp(u, .362, .534) + .686 * ramp(u, .534, 1)
    p.yaw = 1.93 * s * beat(u, 0, .339, .69, 1)
    p.headYaw = .576 * s * hold
    p.side = -.196 * s * arc(u)
    hand(p, s, hold, .086, .201, .14, -.65 + .713 * wave(u, 2.47), 'open', .18)
    hand(p, opposite(s), land, .027, .206, .175, -.138, 'open')
    emote(p, 'angry', hold)
  }],
]

const queen: Routine[] = [
  ['Opening night', 819, ({ p, s, u, air, hold }) => {
    p.advance = ramp(u, .22, .802)
    p.lift += .199 * beat(u, 0, .235, .764, 1)
    p.pitch -= .205 * air
    p.stretch += .142 * air
    p.headPitch -= .293 * air
    hand(p, s, hold, .153, .395, .078, -.572, 'open')
    hand(p, opposite(s), hold, -.21, .166, .221, -.68, 'open')
    blink(p, air ** 2)
    emote(p, 'shock', hold)
  }],
  ['From the balcony', 750, ({ p, s, u, hold }) => {
    const waveTo = s * wave(u)
    p.advance = .573 * ramp(u, 0, .358) + .427 * ramp(u, .626, 1)
    p.side = -.163 * waveTo
    p.yaw = .756 * waveTo
    p.roll = -.153 * waveTo
    p.headRoll = .108 * s * hold
    p.headYaw = .364 * s * hold
    hand(p, s, hold, .071, .364, .076, -.43 + .477 * wave(u, 2.62), 'open', .136)
    emote(p, 'smile', hold)
  }],
  ['Curtain call', 805, ({ p, t, u, hold }) => {
    const bow = accent(t, .558, .787, .99)
    p.advance = ramp(u, 0, .713)
    both(p, hold, .124, .075, .102, -.873, 'fist')
    p.pitch += .33 * bow
    both(p, bow, 0, .037, 0)
    p.headPitch += .247 * bow
    p.stretch -= .136 * bow
    blink(p, bow)
    emote(p, 'smug', hold)
  }],
  ['One more encore', 815, ({ p, s, u, air, hold }) => {
    p.advance = .709 * ramp(u, 0, .46) - .103 * ramp(u, .46, .649) + .394 * ramp(u, .649, 1)
    p.lift += .157 * arc(u, .494, 1)
    p.yaw = 1.23 * s * air
    p.headYaw = -.613 * s * air
    hand(p, opposite(s), hold, .076, .209, .041, -.718, 'open')
    p.headRoll = -.142 * s * hold
    emote(p, 'smile', hold)
  }],
  ['Full house', 732, ({ p, s, u, air, hold, land }) => {
    p.advance = ease(1 - (1 - u) ** 1.49)
    p.lift += .34 * arc(u, 0, .78)
    p.roll = -.236 * s * air
    p.headRoll = .229 * s * hold
    both(p, air, .174, .327, -.021, -.849, 'open', .175)
    palms(p, land)
    emote(p, 'smile', hold)
  }],
  ['Dress circle', 815, ({ p, s, u, air, hold }) => {
    p.advance = ease(u)
    p.yaw = s * TAU * ramp(u, .113, .924)
    p.side = -.191 * s * air
    p.lift += .158 * air
    both(p, hold, .102, .085, .031, -1.224, 'open')
    hand(p, s, air, -.093, .368, .087)
    emote(p, 'smug', hold)
  }],
  ['Behind the fan', 783, ({ p, s, t, u, hold }) => {
    const fan = beat(t, .043, .216, .523, .739)
    p.advance = .348 * ramp(u, 0, .346) + .652 * ramp(u, .552, 1)
    p.side = .165 * s * fan
    p.roll = .174 * s * fan
    p.stretch -= .123 * fan
    p.headRoll = .239 * s * hold
    p.headYaw = -.316 * s * fan
    hand(p, s, fan, -.224, .207, .221, -.543 + wave(u, 2.58) * .341, 'fist', .43)
    emote(p, 'smug', hold)
  }],
  ['The press line', 839, ({ p, s, u, air, hold }) => {
    const flash = skips(u, 3)
    p.advance = steps(u, 3)
    p.yaw = .953 * s * wave(u) * air
    p.roll = .136 * s * wave(u, 1.5)
    p.headYaw = .523 * s * wave(u) * air
    p.headRoll = -.157 * s * flash
    both(p, hold, -.084, .076, .106, -.453)
    blink(p, .74 * flash ** 5)
    emote(p, 'smile', hold)
  }],
  ['Sforzando', 692, ({ p, s, u, hold, land }) => {
    const accentNote = arc(u, .223, .872)
    p.advance = ease(u ** 1.66)
    p.lift += .293 * accentNote
    p.pitch += .208 * land
    p.stretch += .195 * accentNote - .111 * land
    hand(p, s, hold, .042, .35, .082, -.213, 'point', .217)
    emote(p, 'angry', hold)
  }],
  ['Hands off the hair', 756, ({ p, s, t, u, hold }) => {
    const pat = beat(t, .045, .238, .443, .603)
    const warn = beat(t, .35, .55, .724, .9)
    p.advance = ramp(u, .391, .984)
    p.roll = .157 * s * (pat - warn)
    p.yaw = -.811 * s * warn
    p.pitch -= .181 * warn
    hand(p, opposite(s), pat, -.132, .491, .041, -.922, 'open')
    hand(p, s, warn, .08, .213, .243, -.134, 'open', .245)
    p.headRoll = -.145 * s * pat
    p.headYaw = .42 * s * warn
    emote(p, 'angry', hold)
  }],
  ['Exit upstage', 808, ({ p, s, u, air, hold }) => {
    const turn = beat(u, .05, .366, .582, .96)
    p.advance = .172 * ramp(u, 0, .355) + .828 * ramp(u, .355, .82)
    p.side = .157 * s * turn
    p.yaw = s * 2.71 * turn
    p.headYaw = -.913 * s * turn
    p.headPitch -= .157 * hold
    hand(p, s, air, .116, .247, -.042, -.916, 'open')
    emote(p, 'smug', hold)
  }],
  ['Arpeggio', 791, ({ p, s, u, hold }) => {
    const notes = skips(u, 3)
    const third = 1 / 3
    p.advance = .188 * ramp(u, 0, third) + .31 * ramp(u, third, 2 * third) + .502 * ramp(u, 2 * third, 1)
    p.lift += (.083 + .259 * u) * notes
    p.headPitch -= .188 * notes
    p.side = -.085 * s * wave(u, 1.5)
    hand(p, s, hold, .107, .125 + .242 * notes, .087, -.559, 'open')
    emote(p, 'smile', hold)
  }],
]

const king: Routine[] = [
  ['After you', 719, ({ p, s, t, u, hold }) => {
    const invite = beat(t, .015, .179, .368, .601)
    p.advance = ramp(u, .396, .974)
    p.side = -.174 * s * invite
    p.roll = -.211 * s * invite
    p.yaw = .671 * s * invite
    p.headYaw = .48 * s * invite
    hand(p, s, invite, .195, .101, .142, -1.279, 'open')
    emote(p, 'smile', invite)
    emote(p, 'oops', hold - invite)
  }],
  ['Exit strategy', 680, ({ p, s, u, air, hold }) => {
    p.advance = .781 * ramp(u, 0, .467) + .219 * ramp(u, .62, 1)
    p.side = .121 * s * wave(u)
    p.lift = .14 * arc(u, 0, .467)
    p.yaw = .533 * s * wave(u)
    p.headYaw = .589 * s * wave(u, 1.5)
    p.pitch += .132 * air
    both(p, hold, -.127, .104, .167)
    emote(p, 'scared', hold)
  }],
  ['Royal salute', 749, ({ p, s, t, u, hold }) => {
    const brave = beat(t, .041, .206, .468, .659)
    p.advance = ramp(u, .162, .777)
    p.lift = .212 * beat(u, 0, .221, .735, 1)
    p.yaw = -.412 * s * brave
    p.headPitch -= .166 * brave
    salute(p, s, brave)
    hand(p, opposite(s), hold, -.219, .071, .222)
    emote(p, 'smug', brave)
    emote(p, 'scared', hold - brave)
  }],
  ['Clear a path', 733, ({ p, s, u, hold, land, recover }) => {
    p.advance = ramp(u, 0, .821)
    p.pitch += .218 * hold - .381 * land
    p.roll = -.155 * s * hold
    p.stretch -= .142 * recover
    hand(p, s, hold, .048, .198, .257, -.961, 'point', .212)
    both(p, land, -.069, .193, .111, -.41, 'open')
    emote(p, 'angry', hold)
    emote(p, 'shock', land)
  }],
  ['Travelling incognito', 773, ({ p, s, t, u, hold }) => {
    const peek = accent(t, .378, .513, .721)
    p.advance = .51 * ramp(u, 0, .333) + .151 * ramp(u, .333, .667) + .339 * ramp(u, .667, 1)
    p.side = .176 * s * arc(u)
    p.roll = s * (.138 * hold - .215 * peek)
    both(p, hold, -.179, .311, .221, -.58, 'open', .149)
    hand(p, s, peek, .16, -.17, -.032)
    p.headYaw = .347 * s * peek
    p.stretch -= .215 * hold
    p.lift += .048 * skips(u, 3)
    emote(p, 'oops', hold)
  }],
  ['Test the floor', 811, ({ p, s, u, hold }) => {
    const tap = arc(u, 0, .402)
    p.advance = .327 * tap + ramp(u, .402, 1)
    p.lift += .196 * tap + .292 * arc(u, .402, 1)
    p.headPitch += .266 * tap
    p.roll = .124 * s * tap
    both(p, hold, .085, .051, .059, -.518, 'open')
    emote(p, 'scared', tap)
    emote(p, 'smile', hold - tap)
  }],
  ['Mind the crown', 757, ({ p, s, u, air, hold }) => {
    p.advance = ease(1 - (1 - u) ** 1.43)
    p.lift += .356 * air
    p.roll = .219 * s * wave(u)
    p.headRoll = -.224 * s * wave(u)
    p.headPitch -= .195 * air
    both(p, hold, -.074, .492, .017, -.506, 'open')
    emote(p, 'shock', hold)
  }],
  ['As planned', 785, ({ p, s, u, hold, land }) => {
    p.advance = steps(u, 2)
    p.lift += .19 * skips(u, 2)
    p.roll = .229 * s * wave(u)
    p.side = .14 * s * wave(u)
    p.headPitch -= .152 * hold
    hand(p, s, hold, -.203, .098, .225, -.569)
    emote(p, 'smug', hold)
    emote(p, 'oops', land)
  }],
  ['No sudden moves', 832, ({ p, s, u, hold }) => {
    p.advance = steps(u, 4)
    p.stretch -= .246 * hold
    p.headYaw = .388 * s * hold
    p.pitch += .152 * hold
    both(p, hold, .116, .072, .145, -.791, 'open')
    emote(p, 'scared', hold)
  }],
  ['By royal decree', 762, ({ p, s, t, u, hold }) => {
    const proclaim = beat(t, .027, .184, .406, .585)
    const whisper = beat(t, .439, .554, .771, .925)
    p.advance = .452 * ramp(u, 0, .277) + .548 * ramp(u, .65, 1)
    p.yaw = .491 * s * (proclaim - whisper)
    p.pitch -= .18 * proclaim
    p.lift = .178 * arc(u, .598, 1)
    hand(p, s, proclaim, .038, .368, .124, -.13, 'fist', .221)
    hand(p, opposite(s), whisper, -.154, .281, .187, -.233, 'open')
    p.stretch += .124 * proclaim - .163 * whisper
    p.headYaw = .349 * s * whisper
    emote(p, 'smug', hold)
    emote(p, 'oops', whisper)
  }],
  ['Personal shield', 670, ({ p, s, u, air, hold, land }) => {
    p.advance = ease(u)
    p.lift = .183 * arc(u, 0, .617)
    both(p, hold, -.155, .206, .337, -.39, 'open', .352)
    p.pitch -= .293 * air
    p.side = -.191 * s * air
    p.headRoll = .186 * s * hold
    blink(p, land)
    emote(p, 'scared', hold)
  }],
  ['Strategic retreat', 781, ({ p, s, u, air, hold }) => {
    p.advance = ease(u ** 1.62)
    p.yaw = s * 2.23 * air
    p.headYaw = -.732 * s * hold
    p.lift += .142 * skips(u, 3)
    pump(p, s * wave(u, 1.5))
    emote(p, 'oops', hold)
  }],
]

const routines: Record<Role, Routine[]> = { p: pawn, n: knight, b: bishop, r: rook, q: queen, k: king }

export const variantCount = (role: Role) => routines[role].length

export function moveVariant(spec: MoveSpec) {
  const count = variantCount(spec.role)
  return Number.isFinite(spec.variant)
    ? ((Math.trunc(spec.variant!) % count) + count) % count
    : Math.floor(random(spec.seed, 7) * count)
}

const lookup = (spec: MoveSpec) => routines[spec.role][moveVariant(spec)]
export const moveName = (spec: MoveSpec) => lookup(spec)[0]
export const quietDuration = (spec: MoveSpec) => lookup(spec)[1]

/** Vary timing, emphasis, handedness and glance without adding frame noise. */
export function performRoutine(p: Pose, spec: MoveSpec, t: number) {
  const s = mirror(spec.seed)
  const amplitude = .908 + .174 * random(spec.seed, 1)
  t += .023 * (random(spec.seed, 2) * 2 - 1) * wave(t)
  const u = phase(t, .116, .789)
  const prep = accent(t, 0, .112, .243)
  const air = arc(u)
  const hold = beat(t, .038, .227, .651, .933)
  const land = accent(t, .699, .791, .921)
  const recover = accent(t, .799, .889, 1)
  const heavy = spec.role === 'r' ? .55 : 1
  p.aim = (.172 + .134 * random(spec.seed, 3)) * hold
  p.pitch = heavy * (.062 * air - .083 * prep + .082 * land - .042 * recover)
  p.headPitch = heavy * (-.042 * air + .086 * land)
  p.stretch += amplitude * heavy * (-.129 * prep + .059 * air - .132 * land + .047 * recover)
  p.headYaw = s * .143 * (prep - land)
  if (spec.role === 'b') p.lift = .091 * hold
  if (spec.role === 'q') p.lift = .071 * hold
  lookup(spec)[2]({ p, s, t, u, prep, air, hold, land, recover })
  // Carry some momentum through pauses on long files and diagonals. Without
  // this a corner-to-corner dash could skip a full square between frames.
  if (spec.distance > 4) p.advance += .56 * ramp(spec.distance, 4, 10) * (coast(u) - p.advance)
  p.side *= amplitude
  // On a diagonal the bases pass only sqrt(1/2) squares from either file.
  // Keep a narrow line there. The knight always passes above the files.
  if (spec.role !== 'n' && !Number.isInteger(spec.distance)) p.side *= .26
  p.headRoll *= amplitude
  p.headPitch *= amplitude
  p.aim = clamp(p.aim)
  for (const which of [-1, 1] as const) {
    const h = glove(p, which)
    h.y *= amplitude
    h.roll *= amplitude
  }
  // Preserve headroom for inverted bases and the tallest neighbours.
  p.lift *= spec.role === 'n' ? .991 + .018 * random(spec.seed, 4) : amplitude
}
