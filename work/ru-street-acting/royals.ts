import { TAU, wave } from '../choreography/motion'
import type { Actor } from './actor'

// The judge can find a better mark on the very same paddle.
export function marks(a: Actor) {
  const { p, s, n, live } = a
  const two = a.on(.177, .268, .534, .626)
  const turn = a.at(.376, .46)
  const five = a.at(.549, .651)
  if (a.i) {
    const glide = a.on(.018, .114, .282, .413)
    const land = a.hit(.12, .159, .23)
    const pivot = a.hit(.376, .431, .498)
    const accept = a.at(.658, .758)
    const nod = a.hit(.685, .757, .838)
    p.aim -= .109 * turn + .476 * glide
    p.yaw += s * (-.593 * glide + .13 * pivot)
    p.roll += s * (.241 * glide - .132 * pivot)
    p.pitch += .134 * land + .13 * turn - .223 * accept
    p.stretch += .098 * glide - .186 * land - .081 * pivot + .056 * accept
    p.headYaw += s * (-.741 * glide + .511 * two * (1 - turn))
    p.headPitch += -.154 * glide + .26 * turn + .27 * nod - .28 * accept
    a.hand(n, glide, .403, .985, .025, -.539)
    a.hand(s, glide, .425, .514, .052, -.749)
    a.hand(s, turn, .234, .509, .29, .78, 'fist')
    a.hand(n, turn, .075, .534, .351, .541)
    a.hand(n, accept, .17, .574, .242, .95)
    a.face('smug', live)
    a.face('angry', turn)
    a.face('smile', accept)
    a.shut(nod)
    return
  }
  const jolt = a.hop(.456, .601, .186)
  const fumble = a.hit(.516, .58, .642)
  const rattle = five * wave(a.t, 16.7, a.phase)
  p.aim -= .279 * two + .235 * five
  p.pitch += .124 * two - .231 * jolt - .108 * five
  p.stretch += -.084 * two + .186 * jolt - .136 * fumble + .07 * five
  p.headRoll += s * (-.243 * two + .209 * five + .045 * rattle)
  p.headPitch += -.202 * turn + .188 * fumble
  p.headYaw += s * .147 * turn
  a.hand(s, live, .318, .241, .187, -.25, 'fist')
  a.hand(s, two, .368, .447, .231, -.052, 'fist')
  a.hand(n, two, .314, .39, .153, -1.14)
  a.hand(s, fumble, .31, .32, .283, .051, 'fist')
  a.hand(n, jolt, .448, .777, .158, -.645)
  a.hand(s, five, .397, .69 + .023 * rattle, .176, -.041, 'fist')
  a.hand(n, five, .373, .533, .263, -.698)
  a.face('smug', live)
  a.face('shock', jolt + fumble)
  a.face('smile', five)
}

// The vanished monocle gives itself away when it goes down.
export function bublik(a: Actor) {
  const { p, s, n, live } = a
  const catchEye = a.at(.373, .454)
  const point = a.at(.598, .792)
  const crunch = a.hit(.524, .57, .616) + a.hit(.631, .686, .72)
  const gulp = a.hit(.768, .812, .875)
  if (a.i) {
    const inspect = a.on(.011, .105, .319, .448)
    p.aim -= .374 * inspect
    p.yaw += s * (-.284 * inspect + .12 * catchEye)
    p.pitch += -.092 * inspect + .151 * catchEye
    p.headPitch += -.17 * inspect + .237 * catchEye + .114 * point
    p.headYaw -= s * .44 * inspect
    p.headRoll += s * (.213 * inspect - .237 * catchEye - .068 * crunch)
    a.hand(s, inspect, .223, .703, .221, .462, 'fist')
    a.hand(n, live, .242, .337, .167, 1.078, 'fist')
    a.hand(s, point, .062, .526, .44, 1.012, 'point')
    a.face('smug', live)
    a.face('angry', catchEye)
    a.face('smug', point)
    return
  }
  const mimic = a.on(.138, .257, .481, .552)
  const startle = a.hit(.418, .487, .551)
  const eat = a.on(.48, .555, .694, .764)
  const empty = a.at(.699, .788)
  p.aim -= .324 * mimic + .354 * empty
  p.roll += s * (.137 * mimic - .161 * startle + .098 * empty)
  p.pitch += -.097 * mimic - .163 * startle + .122 * crunch - .197 * gulp
  p.stretch += .15 * mimic + .126 * startle - .159 * crunch + .166 * gulp
  p.headPitch += -.091 * mimic + .147 * eat + .16 * crunch - .134 * gulp
  p.headYaw -= s * (.235 * mimic + .349 * eat - .22 * empty)
  p.headRoll += s * (.192 * mimic - .165 * crunch - .209 * empty)
  a.hand(s, live, .34, .295, .158, -.342, 'fist')
  a.hand(s, mimic, .148, .596, .322, .543, 'fist')
  a.hand(n, mimic, .279, .363, .206, 1.024, 'fist')
  a.hand(s, eat, .1, .457, .3, .217, 'fist')
  a.hand(n, eat, .146, .422 - .036 * crunch, .277, 1.276, 'fist')
  a.both(empty, .425, .533 + .039 * gulp, .252, -.625)
  a.shut(crunch)
  a.face('smug', live)
  a.face('shock', startle)
  a.face('oops', eat + empty)
  a.face('kiss', crunch + gulp)
}

export function frog(a: Actor) {
  const { p, s, n, live } = a
  const croak = a.hit(.236, .28, .329) + a.hit(.364, .409, .462)
  const kiss = a.on(.454, .54, .616, .712)
  if (a.i) {
    const pose = a.on(.017, .103, .339, .442)
    const catchIt = a.at(.359, .44)
    const send = a.at(.548, .631)
    p.aim -= .351 * pose + .155 * catchIt
    p.pitch += -.1 * pose - .128 * kiss + .165 * send
    p.roll += .147 * s * pose
    p.headYaw -= .423 * s * pose
    p.headPitch += -.093 * pose + .29 * catchIt - .107 * send
    p.headRoll += s * (.181 * pose - .26 * catchIt + .35 * kiss)
    a.hand(s, live, .109, .554, .262, 1.096, 'fist')
    a.hand(n, pose, .399, .556, .158, -.81)
    a.hand(n, kiss, .069, .67, .339, 1.356, 'fist')
    a.hand(n, send, .066, .557, .458, 1.286)
    a.face('smug', live)
    a.face('smile', catchIt)
    a.face('kiss', kiss)
    a.shut(kiss)
    return
  }
  const point = a.on(.012, .057, .093, .151)
  const echo = a.on(.084, .144, .165, .237)
  const squat = a.on(.163, .226, .438, .537)
  const hop = a.hop(.222, .334, .133) + a.hop(.35, .468, .174)
  const freeze = a.at(.47, .576)
  const jump = a.hop(.606, .772, .319)
  const panic = a.at(.596, .68)
  const land = a.hit(.719, .783, .851)
  p.aim -= .312 * (echo + squat + panic)
  p.stretch += .094 * echo - .288 * squat + .136 * hop + .213 * jump - .161 * panic - .117 * land
  p.pitch += -.102 * echo + .291 * squat - .197 * hop - .149 * freeze
  p.roll += s * (.196 * echo + .147 * hop - .146 * panic)
  p.headPitch += -.073 * echo - .226 * squat - .159 * freeze + .208 * land
  p.headRoll += s * (.312 * echo - .135 * croak)
  p.headYaw -= s * (.479 * (echo + squat) + .242 * panic)
  a.hand(s, point, .167, .544, .407, .423, 'point')
  a.hand(s, echo, .109, .481, .262, 1.096, 'fist')
  a.hand(n, echo, .413, .562, .183, -.926)
  a.both(squat, .346, .338 + .069 * hop, .182, -1.385, 'open', 1.196)
  a.both(panic, .122, .562 + .015 * land, .29, 1.207)
  a.shut(land)
  a.face('smug', live)
  a.face('kiss', croak)
  a.face('shock', freeze)
  a.face('scared', panic)
}

export function drum(a: Actor) {
  const { p, s, n, live } = a
  const first = a.hit(.134, .19, .244)
  const second = a.hit(.289, .35, .412)
  const stamp = a.hit(.486, .53, .593)
  if (a.i) {
    const toe = a.hop(.073, .188, .066) - a.hop(.231, .347, .066)
    const halt = a.on(.36, .422, .489, .539)
    const look = a.at(.356, .439)
    const down = a.at(.619, .802)
    p.aim -= .443 * (live - look) + .135 * look
    p.yaw -= s * (.455 * (live - look) - .136 * halt)
    p.pitch += -.093 * (live - down) + .127 * stamp + .173 * down
    p.stretch += -.069 * (first + second) + .154 * halt - .197 * stamp
    p.roll += s * (.086 * toe - .134 * halt)
    p.headPitch += .219 * look + .313 * down
    p.headYaw -= s * .214 * (live - look)
    p.headRoll -= s * (.123 * halt + .211 * down)
    a.hand(s, live, .112, .555, .251, .947, 'fist')
    a.hand(n, live, .345, .384 + .061 * toe, .157, -.841)
    a.hand(n, halt, .201, .787, .26, -.05, 'point')
    a.hand(n, down, .187, .654, .273, .78, 'fist')
    a.face('smug', live)
    a.face('angry', look)
    a.face('smile', down)
    return
  }
  const blow = first + second
  const spring = a.hop(.534, .677, .247)
  const hide = a.at(.586, .681)
  const land = a.hit(.628, .678, .739)
  const peek = a.at(.717, .806)
  p.aim -= .161 * live + .156 * hide
  p.pitch += .187 * blow - .224 * spring - .072 * peek
  p.stretch += -.154 * blow + .142 * spring - .258 * hide - .117 * land + .062 * peek
  p.headRoll += s * (.229 * (first - second) - .143 * peek)
  p.headPitch += .239 * blow - .096 * hide
  p.headYaw -= s * .236 * hide
  a.hand(s, live, .201, .797, .271, -.413, 'fist')
  a.hand(n, live, .204, .571 + .231 * a.on(.19, .266, .334, .362), .309, -.243, 'fist')
  a.hand(s, first, .125, .46, .35, .064, 'fist')
  a.hand(n, second, .125, .46, .35, .064, 'fist')
  a.both(spring, .456, .786, .133, -.628)
  a.both(hide, .19, .622 + .03 * peek, .365, .167, 'fist')
  a.face('smug', live)
  a.face('oops', a.at(.386, .445))
  a.face('shock', spring)
  a.face('scared', hide)
  a.shut(land)
}

// First silence the wrong mouth. Leave time for the puppet to get in one more word.
export function puppet(a: Actor) {
  const { p, s, n, live } = a
  const talk = a.hit(.196, .24, .271) + a.hit(.271, .301, .331) + a.hit(.331, .36, .398)
  const glare = a.at(.382, .474)
  const peep = a.hit(.611, .658, .711)
  const clamp = a.at(.665, .746)
  if (a.i) {
    const order = a.on(.036, .154, .284, .406)
    const turn = a.hit(.36, .439, .497)
    p.aim -= .408 * order + .095 * glare
    p.yaw += s * (-.467 * order + .212 * turn)
    p.stretch += .103 * order - .126 * turn + .076 * glare
    p.pitch += -.11 * order + .118 * glare
    p.headYaw += s * (-.672 * order - .206 * glare + .242 * clamp)
    p.headPitch += .279 * glare - .168 * peep + .093 * clamp
    p.headRoll += s * (.132 * order - .259 * glare + .434 * clamp)
    a.hand(s, live, .181, .406, .218, .691, 'fist')
    a.hand(n, order, .412, .622, .24, -1.029, 'point')
    a.hand(n, glare, .222, .381, .158, .878, 'fist')
    a.face('smug', live)
    a.face('angry', glare)
    a.face('smug', clamp)
    return
  }
  const show = a.on(.061, .185, .399, .491)
  const jump = a.hop(.426, .568, .112)
  const hush = a.on(.452, .539, .657, .724)
  const snap = a.hit(.7, .75, .813)
  p.aim -= .363 * show + .274 * glare
  p.stretch += -.041 * talk + .118 * jump - .169 * glare - .094 * snap
  p.pitch += .097 * talk - .187 * jump + .126 * snap
  p.roll += s * (.128 * show + .167 * clamp)
  p.headYaw -= s * (.647 * show + .326 * hush - .27 * peep + .178 * clamp)
  p.headRoll += s * (.231 * show - .12 * hush - .273 * clamp)
  p.headPitch += -.109 * glare + .161 * peep
  a.hand(s, live, .42, .55 - .062 * talk + .052 * peep, .17, -.153 + .292 * talk, 'fist')
  a.hand(n, show, .178, .391, .294, 1.126, 'fist')
  a.hand(n, hush, .052, .603, .317, 1.327)
  a.hand(s, clamp, .274, .55, .32, .032, 'fist')
  a.hand(n, clamp, -.108, .731, .524, 1.393)
  a.face('smile', live)
  a.face('shock', glare)
  a.face('scared', peep + clamp)
  a.shut(snap)
}

export function whirligig(a: Actor) {
  const { p, s, n, live } = a
  if (a.i) {
    const turn = a.on(.022, .177, .351, .449)
    const stop = a.at(.351, .433)
    const pivot = a.hit(.337, .415, .49)
    const follow = a.at(.677, .814)
    p.aim -= .149 * stop
    p.yaw += s * (-1.371 * turn + .149 * pivot)
    p.pitch += -.093 * turn + .104 * stop
    p.headPitch += -.112 * turn + .226 * stop
    p.headYaw -= s * (.315 * turn + .296 * follow)
    p.headRoll -= .282 * s * follow
    p.stretch += .093 * turn - .12 * pivot
    a.hand(s, live, .119, .441, .236, .889, 'fist')
    a.hand(n, turn, .387, .483, .102, -.981)
    a.hand(n, stop, .329, .668, .305, -.321)
    a.face('smug', live)
    a.face('angry', stop)
    a.face('smug', follow)
    return
  }
  const pump = a.on(.057, .148, .218, .312)
  const push = a.hit(.14, .214, .285)
  const whirl = a.on(.211, .316, .564, .693)
  const brake = a.at(.444, .527)
  const overshoot = a.hit(.577, .679, .757)
  const grab = a.at(.641, .722)
  const shake = grab * wave(a.t - .712, 11.146) * (1 - a.at(.736, .904))
  // Pass the queen twice. The neck tries to keep watching as the body turns.
  a.spin = s * TAU * 2 * a.at(.199, .677)
  p.aim -= .287 * pump + .331 * grab
  p.stretch += .14 * pump - .334 * push + .125 * whirl - .129 * grab + .047 * shake
  p.yaw += s * (.162 * shake - .196 * push)
  p.roll += s * (.141 * pump + .083 * whirl + .114 * shake)
  p.headYaw += s * (-.442 * whirl + .914 * overshoot - .472 * grab - .164 * shake)
  p.headPitch -= .21 * pump
  p.headRoll -= s * (.284 * grab + .097 * shake)
  a.hand(s, pump, .112 + .4 * (1 - pump), 1.003 - .107 * push, .131, .52, 'fist')
  a.hand(n, pump, .238, .33, .14, .513, 'fist')
  a.both(whirl, .338, .463, .038, -.531, 'fist')
  a.both(brake, .544, .533, .071, -1.092)
  a.both(grab, .292, .573, .069, .246)
  a.face('smug', live)
  a.face('smile', whirl)
  a.face('shock', brake)
  a.face('oops', grab)
  a.shut(a.hit(.655, .711, .758))
}

// Pass the yawn intact, right down to the shape of the arms.
export function yawn(a: Actor) {
  const { p, s, n, live } = a
  const wide = a.i ? a.at(.662, .792) : a.on(.18, .329, .427, .598)
  const caught = a.at(.395, .47)
  p.aim -= .324 * wide
  p.pitch -= .376 * wide
  p.stretch += .141 * wide
  p.headPitch -= .225 * wide
  p.headYaw -= s * .415 * wide
  p.headRoll += .109 * s * wide
  a.face('smug', live)
  a.face('shock', wide)
  a.shut(wide)
  a.both(wide, .475, .727, -.031, -.932, 'open', 1.14)
  if (a.i) {
    const tiny = a.on(.018, .112, .17, .28)
    const accuse = caught * (1 - wide)
    const fight = a.hit(.6, .67, .752)
    p.aim -= .386 * (live - caught)
    p.yaw -= .513 * s * (live - caught)
    p.pitch += -.082 * tiny + .116 * accuse
    p.stretch -= .126 * fight
    p.headYaw -= s * .409 * (live - caught)
    p.headPitch += .231 * accuse
    p.headRoll -= s * (.179 * tiny + .234 * fight)
    a.hand(n, tiny + fight, .082, .687, .288, 1.163, 'fist')
    a.hand(s, accuse, .181, .443, .289, .471, 'point')
    a.face('oops', tiny)
    a.face('angry', accuse)
    a.shut(tiny)
    return
  }
  const point = a.on(.071, .154, .188, .267)
  const flinch = a.hop(.457, .628, .158)
  const close = a.at(.482, .627)
  const snap = a.hit(.555, .63, .696)
  const peek = a.at(.721, .819)
  p.aim -= .247 * close
  p.pitch += .112 * snap
  p.stretch += .128 * flinch - .22 * close - .102 * snap
  p.headRoll += s * (.158 * close - .258 * peek)
  p.headYaw += s * (-.424 * close + .573 * peek)
  a.hand(s, point, .234, .539, .374, .643, 'point')
  a.hand(s, close, .144 + .261 * (1 - close), .885, .079, 1.493)
  a.hand(n, close, .102, .513, .275, 1.434)
  a.face('scared', caught)
  a.face('oops', peek)
  a.shut(snap)
}
