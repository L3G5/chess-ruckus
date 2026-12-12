import { wave } from '../choreography/motion'
import type { Actor } from './actor'

// The smaller snowball changes jobs halfway through the wind-up.
export function snowball(a: Actor) {
  const { p, s, n, live } = a
  const peek = a.at(.674, .751)
  if (a.i) {
    const stoop = a.on(.032, .214, .368, .464)
    const strain = a.hit(.31, .386, .433)
    const raise = a.at(.371, .527)
    const catchBall = a.hit(.484, .536, .605)
    const track = a.at(.733, .815)
    p.aim += .091 * stoop
    p.stretch += -.168 * stoop - .104 * strain + .073 * raise - .114 * catchBall
    p.pitch += .142 * stoop - .113 * raise + .093 * catchBall
    p.headPitch += .32 * stoop - .151 * raise + .405 * a.at(.548, .63)
    p.roll -= .158 * s * track
    p.headRoll -= .285 * s * track
    a.shut(strain)
    a.face('smug', live)
    a.face('smile', raise)
    // Take the weight at the sides, clear the forehead, then settle overhead.
    const high = a.at(.408, .508)
    a.both(a.at(.024, .176), .26 + .078 * (1 - raise),
      .229 + .721 * raise, .317 + .161 * a.at(.301, .386) + .06 * a.hit(.37, .438, .485) - .378 * high,
      .26 + .488 * raise, 'open')
    return
  }
  const pack = a.on(.032, .112, .291, .369)
  const pat = a.hit(.127, .18, .22) + a.hit(.235, .29, .333)
  const wind = a.on(.286, .38, .46, .589)
  const look = a.at(.394, .522)
  const recoil = a.hit(.474, .541, .644)
  const hide = a.at(.529, .655)
  p.aim -= .284 * wind + .197 * hide
  p.pitch += .098 * pack - .137 * wind - .246 * recoil - .085 * hide
  p.stretch += -.053 * pat + .117 * wind + .14 * recoil - .248 * hide
  p.headPitch += .235 * pack - .322 * look + .155 * peek
  p.headYaw += s * (.294 * wind - .214 * hide - .146 * peek)
  p.headRoll += s * (.179 * wind + .321 * peek)
  p.roll += s * (.123 * wind + .063 * peek)
  a.hand(s, pack, .127, .382 - .038 * pat, .338, .21, 'fist')
  a.hand(n, pack, .243 - .174 * pat, .595 - .081 * pat, .348, 1.036, 'open')
  a.hand(s, wind, .478, .796, .074, -.55, 'fist')
  a.hand(n, wind, .223, .473, .44, .19, 'point')
  a.hand(n, recoil, .451, .691, .19, -.844)
  a.hand(s, hide, .039 + .113 * peek, .572, .339, .223, 'fist')
  a.hand(n, hide, .131 - .052 * peek, .5, .312, .96, 'fist')
  a.face('smug', live)
  a.face('shock', look)
  a.face('scared', hide)
  a.shut(a.hit(.572, .614, .677))
}

// The mittens have a strict shared travel allowance.
export function string(a: Actor) {
  const { p, s, n, live } = a
  const first = a.on(.042, .143, .29, .381)
  const other = a.on(.321, .405, .512, .605)
  const tug = a.hit(.232, .285, .355) - a.hit(.455, .502, .574)
  if (a.i) {
    const offer = first - other
    const tuck = a.at(.615, .771)
    p.aim -= .253 * (first + other)
    p.yaw += s * .374 * offer
    p.headYaw += s * (.241 * offer - .52 * tuck)
    p.headRoll -= s * (.266 * offer + .241 * tuck)
    p.pitch += .112 * (first + other)
    p.roll -= s * .12 * offer
    p.stretch -= .178 * tuck
    a.hand(n, first, .287, .543, .175, .161, 'point')
    a.hand(s, other, .277, .542, .178, .161, 'point')
    a.both(tuck, -.13, .4, .241, 1.377, 'fist')
    a.face('smug', live)
    a.face('smile', tuck)
    a.shut(tuck)
    return
  }
  const lunge1 = a.on(.206, .272, .289, .34)
  const lunge2 = a.on(.418, .491, .507, .561)
  const stretch = a.on(.535, .612, .63, .672)
  const squeeze = a.at(.627, .69)
  const snap = a.hit(.645, .69, .751)
  const jerk = a.hop(.633, .741, .097)
  p.aim += .061 * (lunge1 + lunge2) - .336 * squeeze
  p.yaw += s * (.21 * (first - other) - .335 * tug)
  p.pitch += .188 * (lunge1 + lunge2) - .183 * squeeze
  p.stretch += .111 * (lunge1 + lunge2) + .153 * jerk - .193 * squeeze - .094 * snap
  p.roll += s * (.147 * tug + .14 * squeeze)
  p.headYaw += s * (-.342 * first - .092 * other - .192 * lunge2 - .773 * squeeze)
  p.headPitch += .276 * (first + other) + .29 * squeeze
  p.headRoll -= s * .286 * snap
  a.hand(n, first, .439, .633, .065, -.464)
  a.hand(s, other, .447, .635, .044, -.464)
  a.hand(n, lunge1, .144, .572, .532, .136)
  a.hand(s, lunge2, .144, .572, .532, .136)
  a.hand(s, lunge1, .151, .34, .233, .7, 'fist', .69)
  a.hand(n, lunge2, .151, .34, .233, .7, 'fist', .69)
  a.both(stretch, .58, .439, .128, -1.04, 'open', 1.13)
  a.hand(n, squeeze, -.162, .37, .271, 1.56, 'fist')
  a.hand(s, squeeze, -.147, .497, .238, 1.48, 'fist')
  for (const h of [p.left, p.right]) {
    h.gesture = 'fist'
    h.scale = Math.min(h.scale, 1 - .13 * live)
  }
  a.face('angry', live)
  a.face('shock', Math.abs(tug) + squeeze)
  a.face('oops', a.at(.746, .798))
  a.shut(snap)
}

// B invites a test. A can already feel the result.
export function keeper(a: Actor) {
  const { p, s, n, live } = a
  const taps = a.hit(.568, .629, .685) + a.hit(.692, .749, .811)
  if (a.i) {
    const brace = a.on(.058, .23, .35, .425)
    const fit = a.hit(.319, .394, .48)
    const spring = a.hop(.366, .495, .124)
    const ready = a.at(.354, .45)
    const pat = a.at(.49, .566)
    p.aim -= .23 * ready
    p.pitch += .089 * brace + .134 * ready - .109 * taps
    p.stretch += -.207 * brace + .13 * spring - .105 * a.hit(.459, .501, .566) - .043 * taps
    p.headRoll += s * (.128 * ready - .234 * taps)
    p.headYaw -= .325 * s * ready
    a.both(brace, .291, .77, .176, .404)
    a.both(fit, .237, .609, .243, .596)
    a.both(ready, .414, .415, .092, -.958)
    a.hand(n, pat, .397 - .194 * taps, .551, .311, .886, 'point')
    a.face('oops', live)
    a.face('smile', ready)
    a.shut(fit)
    return
  }
  const test = a.on(.03, .121, .165, .26)
  const wind = a.on(.144, .28, .318, .459)
  const stop = a.on(.323, .451, .533, .64)
  const tremor = stop * wave(a.t, 18)
  const study = a.at(.51, .628)
  const nurse = a.at(.632, .729)
  p.aim += .148 * stop - .267 * (study + .36 * wind)
  p.stretch += .122 * wind - .113 * stop - .131 * nurse
  p.roll += s * (.13 * wind - .108 * stop + .202 * nurse)
  p.pitch += -.174 * wind + .13 * stop - .203 * study
  p.headPitch += .202 * test + .446 * study - .186 * nurse
  p.headYaw -= s * (.994 * test + 1.009 * study - .535 * nurse)
  p.headRoll += s * (.241 * wind - .419 * nurse)
  a.hand(n, test, .245, .525, .261, -.143, 'open', 1.15)
  a.hand(n, wind, .444, .892, -.047, -.458, 'open', 1.21)
  a.hand(s, wind, .288, .37, .301, .065, 'fist')
  a.hand(n, stop, .155, .665, .443 + .025 * tremor, .145 + .059 * tremor, 'open', 1.13)
  a.hand(n, study, .244 - .112 * nurse, .466 - .045 * nurse, .302, -.38)
  a.hand(s, nurse, .012, .347, .305, 1.259, 'fist')
  a.face('angry', live)
  a.face('shock', stop)
  a.face('sad', study)
  a.shut(a.hit(.734, .782, .844))
}

function sway(a: Actor, delay: number) {
  return a.hit(.343 + delay, .429 + delay, .492 + delay)
    - .714 * a.hit(.492 + delay, .551 + delay, .604 + delay)
    + .409 * a.hit(.604 + delay, .652 + delay, .731 + delay)
}

export function rocker(a: Actor) {
  const { p, s, n, live } = a
  if (a.i) {
    const rock = sway(a, 0)
    const beam = a.at(.655, .741)
    p.aim -= .209 * live
    p.roll += .824 * s * rock
    p.stretch += .088 * a.hit(.683, .741, .8)
    p.headRoll += s * .109 * rock
    p.headYaw -= .259 * s * live
    a.both(live, .367, .446, .024, -.36, 'fist', 1.32)
    a.face('smug', live)
    a.face('smile', beam)
    a.shut(a.on(.128, .234, .634, .724))
    return
  }
  // The head follows the doll, the stomach follows the head.
  const wind = a.on(.058, .243, .283, .352)
  const sweep = a.on(.262, .356, .372, .493)
  const reel = sway(a, .069)
  const sick = a.at(.668, .796)
  p.aim -= .217 * wind + .207 * sick
  p.yaw += s * (-.43 * wind + .432 * sweep)
  p.roll += s * (.14 * wind + .286 * reel + .393 * sick)
  p.pitch += .144 * wind - .103 * sweep + .183 * sick
  p.stretch -= .109 * wind + .202 * sick
  p.headYaw -= s * (.491 * sweep + .361 * sick)
  p.headRoll += s * (.584 * reel - .185 * sick)
  p.headPitch += .304 * sick
  a.hand(s, wind, .48, .25, .023, -1.379)
  a.hand(s, sweep, .038, .373, .561, 1.257)
  a.hand(n, sweep, .475, .453, -.137, -.586)
  a.hand(n, sick, .062, .521, .31, 1.46)
  a.hand(s, sick, .068, .306, .278, 1.19, 'fist')
  a.face('angry', live)
  a.face('shock', a.at(.388, .451))
  a.face('oops', sick)
  a.shut(a.hit(.731, .791, .87))
}

// A is poised to swing. The only direct hit is a feather.
export function pillow(a: Actor) {
  const { p, s, n, live } = a
  const rip = a.hit(.331, .393, .47)
  const puff = a.hit(.626, .693, .752)
  const tickle = a.hit(.748, .813, .872)
  if (a.i) {
    const guard = a.on(.07, .217, .443, .637)
    const check = a.on(.445, .501, .55, .661)
    const emerge = a.at(.53, .679)
    p.stretch += -.212 * guard + .096 * emerge
    p.headYaw -= s * .324 * check
    p.pitch += -.145 * guard + .137 * emerge
    p.headPitch -= .243 * check + .225 * emerge - .176 * tickle
    p.headRoll += s * (.203 * guard - .246 * check + .239 * tickle)
    a.both(guard, .18, .845, .131, 1.092)
    a.hand(n, check, .312, .531, .212, -.232)
    a.hand(n, emerge, .154, .495, .262, .924, 'fist')
    a.face('scared', live)
    a.face('shock', check)
    a.face('smile', emerge)
    a.shut(guard - check)
    return
  }
  const load = a.on(.029, .176, .268, .35)
  const haul = a.on(.254, .362, .388, .506)
  const deflate = a.at(.402, .549)
  const inhale = a.hit(.531, .622, .69)
  p.aim -= .238 * load + .294 * haul + .362 * deflate
  p.pitch += .171 * load - .222 * haul - .138 * inhale + .112 * puff
  p.stretch += -.203 * load + .081 * haul + .127 * rip - .087 * deflate + .113 * inhale - .119 * puff
  p.roll += s * (-.117 * load + .215 * haul - .158 * rip)
  p.headPitch += -.191 * haul - .334 * deflate + .244 * tickle
  p.headYaw -= s * (.216 * load + .504 * deflate)
  p.headRoll -= s * (.18 * load + .237 * tickle)
  a.hand(s, live, .453, .485, .274, .378, 'fist')
  a.hand(n, live, -.133, .473, .327, 1.13)
  a.hand(s, haul, .479, .764, -.084, -.185, 'fist')
  a.hand(n, haul, -.153, .764, .22, 1.036)
  a.hand(s, deflate, .246, .263, .273, .076, 'fist')
  a.hand(n, deflate, .098, .268, .286, .214, 'fist')
  a.face('angry', live)
  a.face('shock', rip + deflate)
  a.face('kiss', puff)
  a.face('oops', tickle + a.at(.812, .85))
  a.shut(rip + tickle)
}

export function blink(a: Actor) {
  const { p, s, n, live } = a
  const count = a.hit(.524, .56, .599) + a.hit(.619, .66, .7) + a.hit(.72, .76, .801)
  const stare = a.on(.102, .216, .388, .459)
  p.aim += .063 * stare
  p.pitch += .18 * stare
  p.headPitch -= .147 * stare
  a.face('angry', live)
  if (a.i) {
    const draw = a.hit(.341, .429, .482)
    const blow = a.hit(.423, .488, .567)
    const brag = a.at(.486, .573)
    p.pitch += -.231 * draw + .219 * blow
    p.stretch += .123 * draw - .167 * blow + .113 * brag - .097 * count
    p.headPitch += .173 * count
    p.headRoll -= s * .178 * brag
    a.both(draw, .411, .393, -.06, -1.08)
    a.hand(s, brag, .379, .588 - .134 * count, .215 + .086 * count, -.14 - .57 * count, 'point', 1.137)
    a.hand(n, brag, .192, .328, .223, 1.156, 'fist')
    a.face('shock', draw)
    a.face('kiss', blow)
    a.face('smug', brag)
    return
  }
  const eyes = a.on(.021, .071, .096, .159)
  const you = a.on(.089, .157, .187, .253)
  const prop = a.at(.175, .293)
  const flinch = a.hit(.474, .542, .643)
  const lost = a.at(.516, .652)
  p.pitch += -.291 * flinch - .132 * lost + .046 * count
  p.stretch += .1 * prop - .128 * count - .192 * lost
  p.headRoll += s * (.117 * count + .236 * lost)
  p.headYaw -= s * .41 * lost
  p.aim -= .262 * lost
  a.hand(n, eyes, .215, .662, .244, 1.487, 'point')
  a.hand(n, you, .145, .474, .461, .005, 'point')
  a.both(prop, .251, .635 - .031 * count, .193, .28, 'open')
  a.shut(count)
  a.face('shock', prop)
  a.face('scared', flinch + lost)
  a.face('sad', a.at(.8, .844))
}

// They know the ending too well to stop.
export function ladushki(a: Actor) {
  const { p, s, n, live } = a
  const start = a.on(.036, .176, .223, .307)
  const one = a.hit(.217, .31, .375)
  const two = a.hit(.339, .43, .495)
  const together = a.hit(.469, .54, .611)
  const clap = one + two + together
  const wings = a.on(.54, .614, .653, .738)
  const flap = wings * wave(a.t - .604, 14)
  const perch = a.at(.648, .742)
  const surprise = a.at(.751, .843)
  p.aim += .424 * clap - .351 * (wings + perch)
  p.pitch += .053 * clap - .069 * wings
  p.stretch += -.091 * clap + .105 * wings - .135 * a.hit(.692, .747, .823)
  p.headYaw -= s * (.372 * clap + .39 * (wings + perch))
  p.headRoll += s * (.13 * (one - two) - .165 * perch)
  a.hand(s, start, a.i ? .219 : .486, a.i ? .535 : .77, a.i ? .219 : -.018, a.i ? .183 : -.541)
  a.hand(s, one, .11, .609, .406, .112)
  a.hand(n, two, .141, .556, .433, .064)
  a.hand(n, one, .406, .617, .065, -.416)
  a.hand(s, two, .428, .479, .08, -.583)
  a.both(together, .145, .477, .401, -.097)
  a.both(wings, .394, .729 + .092 * flap, .027, -.661 + .502 * flap)
  // Arc around the ears before coming in over the scalp.
  a.both(perch, .193 + .265 * (1 - perch), .893 + .079 * (1 - perch), .082, 1.39)
  if (a.i) {
    p.headRoll += s * .275 * surprise
    a.face('smile', live)
    a.shut(a.hit(.701, .761, .82))
  } else {
    p.headYaw -= .685 * s * surprise
    p.headPitch -= .305 * surprise
    p.stretch -= .123 * surprise
    a.face('angry', live)
    a.face('smile', a.at(.355, .406))
    a.face('oops', surprise)
  }
}
