import { restPose } from './model'
import type { MoveSpec, Pose, Role } from './model'
import {
  TAU, accent, arc, beat, blink, both, clamp, emote, finish,
  hand, mirror, opposite, phase, ramp, random, wave,
} from './motion'

import { retire, type Act, type Scene } from './duet'
import { encores } from '../encore'
import {autograph} from '../ru-autograph'
import {lastOrders} from '../ru-last-orders'
import {carriage} from '../ru-carriage'
import {allAboard} from '../ru-handhold'
import {hiccups} from '../ru-hiccups'
import {gagOrder} from '../ru-short-speech'
import {blessing} from '../ru-blessing'
import {gossip} from '../ru-ear-trumpet'
import {houseCall} from '../ru-wall-doctor'
import {duelling} from '../ru-duelling'
import {boundary} from '../ru-level'
import {steering} from '../ru-instructor'
import {micTurn} from '../ru-mic-turn'
import {takeASeat} from '../ru-balcony-bow'
import {straightLine} from '../ru-folding-rule'
import {tuning} from '../ru-tuning-fork'
import {royalBox} from '../ru-royal-box'
import {shush} from '../ru-quiet'
import {cover} from '../ru-crown-cover'
import {giveALift} from '../ru-lift'
import {preserve} from '../ru-pickles'
import {blind} from '../ru-blind'
import {timecard} from '../ru-timecard'
import {royalEscort} from '../ru-royal-dip'
import {anybodyHome} from '../ru-door-knock'
import { interludeActs } from '../ru-staging'

/** Partners mirror hands, so a pair of lead palms can meet. Each scene
 * authors both sides of the exchange, including how the loser leaves. */
const duets: Record<Role, Record<Exclude<Role, 'k'>, Act>> = {
  p: {
    p: ['The secret handshake', ({ p, s, t, offer, meet, reply, react, victim }) => {
      // A low fake, a high five, then one palm stays up a very long time.
      const fake = accent(t, .17, .305, .399)
      hand(p, s, fake, -.12, -.08, .231, -1.31, 'open')
      hand(p, s, meet, -.128, .342, .229, -.108, 'open', .25)
      p.headYaw = s * .215 * meet
      p.aim += .145 * meet
      p.stretch -= .135 * fake
      p.roll += s * .137 * offer
      emote(p, 'smile', meet)
      if (victim) {
        const jump = arc(t, .509, .784)
        p.stretch += .255 * jump - .106 * accent(t, .451, .505, .55)
        p.lift += .91 * jump
        p.roll -= .47 * s * jump
        both(p, react, .103, .218, -.062, -.86, 'open')
        emote(p, 'shock', react)
        retire(p, t, .598, .748, s * .423)
      } else {
        p.pitch -= .253 * reply
        p.headPitch -= .436 * reply
        hand(p, s, reply, -.046, .483, .078, -.09, 'open')
        emote(p, 'oops', reply)
      }
    }],
    n: steering,
    b: gagOrder,
    r: anybodyHome,
    q: ['The understudy', ({ p, s, t, offer, meet, reply, react, victim }) => {
      // The pawn waits, studies the queen, then copies her curtain call.
      const waveAtCrowd = victim ? offer : reply
      p.aim *= 1 - .95 * waveAtCrowd
      hand(p, s, waveAtCrowd, .086, .421, .041, -.45 + .63 * wave(t, 5), 'open', .16)
      hand(p, opposite(s), waveAtCrowd, -.149, .029, .188, -1.08, 'open')
      p.roll += s * .203 * waveAtCrowd
      p.headPitch -= .23 * waveAtCrowd
      emote(p, 'smug', waveAtCrowd)
      if (victim) {
        const curtsy = ramp(t, .484, .621)
        p.aim *= 1 - curtsy
        p.stretch -= .391 * curtsy
        p.headPitch += .42 * curtsy
        p.pitch += .294 * curtsy
        both(p, react, .158, .028, .067, -1.18, 'open')
        emote(p, 'oops', meet)
        retire(p, t, .586, .755, .4 * s)
      } else {
        p.headPitch -= .357 * meet
        p.stretch += .232 * reply
        p.lift += .173 * arc(t, .54, .795)
        emote(p, 'smile', offer)
      }
    }],
  },
  n: {
    p: allAboard,
    n: ['Double toast', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const clink = accent(t, .415, .468, .498) + accent(t, .499, .525, .575)
      const balance = beat(t, .271, .445, .537, .62)
      p.aim += (1 - p.aim) * balance
      hand(p, s, balance, .014, victim ? .51 : -.118, .111, -.14)
      hand(p, s, clink, 0, victim ? .047 : -.054, .076)
      hand(p, opposite(s), offer, .093, .134, .024, -.718, 'open')
      p.roll += s * (.243 * offer - .073 * react)
      p.headPitch += (victim ? -.336 : .225) * meet
      emote(p, 'smile', meet)
      if (victim) {
        p.lift = .344 * beat(t, .363, .461, .53, .652)
        p.stretch += .147 * balance
        p.pitch -= .785 * ramp(t, .53, .614)
        p.yaw += 1.78 * s * ramp(t, .532, .699)
        hand(p, s, react, .047, .135, -.042, .316)
        emote(p, 'oops', react)
        retire(p, t, .536, .685, .601 * s)
      } else {
        p.pitch -= .152 * meet
        p.yaw += s * .717 * offer
        p.roll += s * .385 * reply
        hand(p, s, reply, .057, .391, .101, .08)
        emote(p, 'smug', reply)
      }
    }],
    b: blessing,
    r: lastOrders,
    q: carriage,
  },
  b: {
    p: ['Anonymous source', ({ p, s, t, meet, reply, react, victim }) => {
      // A public announcement, followed by two frantic attempts to hide.
      if (victim) {
        both(p, meet, -.159, .229, .214, -.262, 'open')
        p.stretch -= .225 * meet
        p.lift = .343 * arc(t, .497, .636) + .134 * arc(t, .636, .745)
        p.side = -.246 * s * arc(t, .497, .636)
        p.roll = s * .46 * wave(phase(t, .491, .74))
        p.headYaw -= s * .698 * react
        blink(p, meet)
        emote(p, 'scared', meet + react)
        retire(p, t, .57, .771, .479 * s)
      } else {
        hand(p, s, beat(t, .04, .19, .5, .59), -.174, .215, .182, -.368)
        hand(p, opposite(s), meet, .179, .149, .092, -1.514, 'point', .23)
        p.yaw -= s * .839 * meet
        p.headYaw -= .37 * s * meet
        p.roll -= s * .164 * reply
        emote(p, 'smug', meet + reply)
      }
    }],
    n: hiccups,
    b: gossip,
    r: houseCall,
    q: micTurn,
  },
  r: {
    p: timecard,
    n: straightLine,
    b: shush,
    r: boundary,
    q: royalBox,
  },
  q: {
    p: ['Bouquet for one', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        both(p, meet, -.147, .304, .252, -.293, 'open')
        p.headPitch -= .31 * meet
        // One touch and the fan swoons, hands clasped to the heart.
        p.pitch -= 1.16 * ramp(t, .512, .649)
        p.lift += .024 * ramp(t, .512, .649)
        p.headRoll += s * .383 * react
        both(p, react, -.166, .064, .128, -.692, 'open')
        blink(p, react)
        emote(p, 'smile', meet + react)
        retire(p, t, .573, .768, -.318 * s)
      } else {
        // An offer, one loose petal for the admirer, the rest for herself.
        hand(p, s, offer, .019, .243, .157, -.172, 'fist')
        hand(p, s, meet, -.162, .101, .089, -.062, 'fist')
        hand(p, opposite(s), meet, -.167, .061, .247, -.382, 'open')
        hand(p, s, reply, -.057, .273, .197, .119, 'fist')
        p.pitch += .173 * meet
        p.headPitch += .173 * meet - .264 * reply
        p.roll -= s * .268 * offer
        p.stretch += .176 * reply
        emote(p, 'smug', reply)
      }
    }],
    n: royalEscort,
    b: tuning,
    r: takeASeat,
    q: duelling,
  },
  k: {
    p: cover,
    n: giveALift,
    b: preserve,
    r: blind,
    q: autograph,
  },
}

const passBy: Act = ['The back-door exchange', ({ p, s, t, offer, meet, reply, victim }) => {
  if (victim) {
    p.lift += .241 * arc(t, .504, .741)
    p.yaw += 2.69 * s * ramp(t, .506, .671)
    retire(p, t, .544, .755)
    p.headYaw += .719 * s * meet
    p.yaw -= .434 * s * offer
    both(p, meet, .057, .156, .105, -.653, 'open')
    emote(p, 'shock', meet)
  } else {
    p.yaw += .379 * s * meet
    p.headYaw += .635 * s * reply
    hand(p, s, meet, .206, .171, -.028, -1.41, 'open', .234)
    emote(p, 'smug', reply)
  }
}]

const tip: Act = ['Tip jar', ({ p, s, t, offer, meet, reply, victim }) => {
  if (victim) {
    p.yaw += TAU * s * ramp(t, .51, .715)
    p.lift += .153 * arc(t, .51, .686)
    retire(p, t, .522, .694, -.478 * s)
    hand(p, s, meet, -.067, .224, .262, -1.44, 'open', .221)
    p.headRoll += .227 * s * meet
    emote(p, 'smug', meet)
  } else {
    hand(p, s, offer, -.224, .089, .373, -.67, 'open')
    hand(p, s, meet, .048, .045, .208, -1.097, 'open')
    p.pitch += .25 * meet
    p.headPitch += .241 * meet
    p.roll += .211 * s * reply
    emote(p, 'kiss', offer + meet)
    emote(p, 'oops', reply)
  }
}]

const court: Act = ['Court manners', ({ p, s, t, meet, reply, victim }) => {
  if (victim) {
    p.roll -= s * 2.93 * ramp(t, .532, .723)
    p.lift += .315 * arc(t, .529, .766)
    retire(p, t, .543, .762, .216 * s)
    p.headPitch += .148 * meet
    p.stretch -= .11 * meet
    blink(p, meet)
    emote(p, 'kiss', meet)
  } else {
    hand(p, s, meet, -.184, .182, .217, -1.24, 'open', .12)
    both(p, reply, .12, .108, .068, -.67, 'open')
    p.headPitch += .16 * meet + .22 * reply
    p.stretch -= .157 * reply
    emote(p, 'smug', meet + reply)
  }
}]

function duet(spec: MoveSpec): Act | undefined {
  if (!spec.captured || spec.captured === 'k') return
  if (spec.special === 'enPassant') return passBy
  if (spec.cheeky && spec.role === 'n' && spec.captured === 'q') return tip
  if (spec.cheeky && spec.role === 'q' && spec.captured === 'n') return court
  if (spec.interlude && !spec.special) return interludeActs[spec.role][spec.captured]
  if (spec.encore && !spec.special) return encores[spec.role][spec.captured]
  return duets[spec.role][spec.captured]
}

export const captureName = (spec: MoveSpec) => duet(spec)?.[0]

function staging(p: Pose, spec: MoveSpec, t: number, victim: boolean): Scene {
  const s = spec.propSide ?? mirror(spec.seed)
  return {
    p, t, spec, victim, s: victim ? opposite(s) : s,
    offer: beat(t, .031, .191, .284, .447),
    meet: beat(t, .291, .463, .509, .614),
    react: beat(t, .507, .594, .678, .783),
    reply: victim ? 0 : beat(t, .56, .691, .79, .957),
  }
}

/** The base stops just short of the partner. Let the partner finish the
 * joke before moving in. Landing beats also appear in the foley score. */
export function take(p: Pose, spec: MoveSpec, t: number) {
  const scene = staging(p, spec, t, false)
  const { s, offer, meet, reply } = scene
  const gap = (spec.captured === 'n' ? .967 : spec.captured === 'r' || spec.captured === 'q' ? .887 : .833) + .028 * random(spec.seed, 1)
  const mark = clamp(1 - gap / Math.max(.75, spec.distance))
  const prep = accent(t, 0, .102, .217)
  const run = arc(t, .104, .453)
  const landAt = spec.role === 'q' ? .864 : spec.role === 'n' ? .749 : .795
  const land = accent(t, landAt - .055, landAt + .009, .964)
  const arrive = ramp(t, .617, landAt)
  // On stage the bishop needs both hands free for the double knock.
  // Travel down the diagonal before the first tap, then hold the mark.
  const runUp = spec.propSide ? ramp(t, .033, .356) : ramp(t, .085, .457)
  p.advance = mark * runUp + (1 - mark) * arrive
  p.aim = .761 * beat(t, .036, .315, .551, .865)
  p.stretch += -.147 * prep + .031 * run - .127 * land
  p.pitch = -.097 * prep + .075 * run + .043 * meet
  p.headYaw = -.174 * s * reply
  p.headPitch = -.095 * offer
  p.side = s * (.049 + .052 * random(spec.seed, 3)) * run
  switch (spec.role) {
    case 'p':
      p.lift = .117 * arc(t, .104, .291) + .078 * arc(t, .291, .455) + .138 * arc(t, .605, landAt)
      if (spec.special === 'enPassant') {
        p.advance = ramp(t, .141, .791)
        p.lift = .242 * arc(t, .106, .792)
        p.side = 0
      }
      break
    case 'n': {
      // Clear the intervening squares, dip to meet the outstretched hand,
      // then check the descent until the landing tile is clear.
      const near = spec.captured === 'n' ? .588 : spec.captured === 'r' ? .779 : .699
      const altitude = near < .75 ? 1.221 : 1.045
      const leap = near * ramp(t, .113, .455)
      const dive = ramp(t, .381, .474)
      const fall = phase(t, .583, landAt)
      p.advance = leap + (1 - near) * ramp(t, .545, landAt)
      p.lift = (1.479 + .107 * random(spec.seed, 2)) *
        (1 - (1 - phase(t, .07, .327)) ** 2) * (1 - dive) +
        dive * (altitude * (1 - fall * fall) + .066 * arc(t, .521, landAt))
      p.pitch += .145 * meet
      p.headPitch += .196 * meet
      p.roll -= .163 * s * run
      break
    }
    case 'b':
      p.lift = .106 * (run + arc(t, .62, landAt))
      p.side += s * .148 * wave(spec.propSide ? phase(t, .063, .337) : phase(t, .111, .45))
      p.headRoll = .119 * s * meet
      break
    case 'r':
      p.side = 0
      p.stretch -= .086 * land
      p.advance = mark * ramp(t, .089, .402) + (1 - mark) * arrive
      break
    case 'q':
      p.lift = .114 * beat(t, .086, .269, .635, landAt)
      p.side += s * .114 * arc(t, .536, landAt)
      p.yaw = .321 * s * reply
      break
    case 'k':
      p.lift = .071 * run + .083 * arc(t, .614, landAt)
      p.headYaw += .433 * s * wave(t, 2.5) * offer
      break
  }
  duet(spec)?.[1](scene)
}

export function sampleVictim(spec: MoveSpec, t: number): Pose {
  t = clamp(t)
  const p = restPose()
  const act = duet(spec)
  if (!act || t === 0) return p
  if (spec.reduced) {
    p.scale = 1 - ramp(t, .104, .512)
    return p
  }
  if (t >= .8) {
    p.scale = 0
    return p
  }
  const scene = staging(p, spec, t, true)
  const { s, offer, meet } = scene
  p.aim = .757 * beat(t, .063, .28, .543, .778)
  p.headPitch = spec.role === 'n' ? -.344 * offer : .064 * offer
  p.headYaw = .172 * s * offer
  p.stretch += .063 * offer
  act[1](scene)
  if (meet > .938 && p.face === 'neutral') p.face = 'shock'
  return finish(p, spec.captured!)
}
