import { restPose } from './model'
import type { MoveSpec, Pose, Role } from './model'
import {
  TAU, accent, arc, beat, blink, both, clamp, emote, finish,
  hand, mirror, opposite, phase, ramp, random, wave,
} from './motion'

import { retire, type Act, type Scene } from './duet'
import { encores } from '../encore'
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
    n: ['Designated driver', ({ p, s, t, offer, meet, reply, react, victim }) => {
      // The little driver turns an imaginary wheel. The horse oversteers.
      const steer = .218 * offer - .201 * meet + .296 * accent(t, .49, .574, .689)
      if (victim) {
        p.roll += s * (steer + .181 * accent(t, .51, .582, .676))
        p.yaw += s * 2.47 * ramp(t, .592, .709)
        p.lift = .206 * arc(t, .543, .686)
        hand(p, s, offer, .046, .377, .091, -.33)
        both(p, react, .091, .17, .045, -.683, 'open')
        emote(p, 'oops', meet + react)
        retire(p, t, .548, .763, -.541 * s)
      } else {
        both(p, meet, -.123, .162, .278, -.612)
        p.left.y += .39 * s * steer
        p.right.y -= .39 * s * steer
        p.roll += steer * s
        p.side += s * .33 * steer
        p.pitch -= .314 * reply
        both(p, reply, .124, .242, .088, -.82, 'open')
        emote(p, 'angry', meet)
        emote(p, 'shock', reply)
      }
    }],
    b: ['Gag order', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        hand(p, s, offer, -.17, .204, .204, -.313, 'open')
        both(p, meet + react * .48, -.181, .211, .224, -.42, 'open')
        p.stretch += .114 * offer - .53 * ramp(t, .494, .562)
        // One last syllable tries to escape.
        p.stretch += .29 * accent(t, .565, .613, .656)
        p.headPitch -= .39 * react
        blink(p, accent(t, .466, .529, .6))
        emote(p, 'oops', react)
        retire(p, t, .587, .718)
      } else {
        p.lift += .212 * arc(t, .23, .547)
        p.stretch += .153 * meet
        hand(p, s, meet, -.138, .245, .343, -.14, 'open', .35)
        hand(p, opposite(s), reply, -.227, .159, .219, .06, 'point')
        p.headPitch += -.204 * meet + .293 * reply
        emote(p, 'angry', meet + reply)
      }
    }],
    r: ['Is anybody in?', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const knock = accent(t, .222, .293, .367) + accent(t, .377, .451, .542)
      if (victim) {
        p.headPitch += .34 * knock
        p.stretch += .098 * knock
        // A solid door. Then the whole house hinges backwards.
        p.pitch -= 1.29 * ramp(t, .507, .681)
        p.lift += .031 * ramp(t, .521, .659)
        both(p, react, .137, .26, .015, -.548, 'open')
        retire(p, t, .554, .778)
      } else {
        hand(p, s, offer + .84 * meet, .01, .221, .076, -.217, 'fist', .17)
        hand(p, s, knock, -.149, -.058, .245, -.12)
        p.pitch += .101 * knock - .23 * reply
        p.headPitch += -.236 * meet + .51 * reply
        p.roll -= .231 * s * reply
        hand(p, opposite(s), reply, .058, .106, .128, -1.22, 'open')
      }
      emote(p, 'shock', react + reply)
    }],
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
    p: ['All aboard', ({ p, s, t, offer, meet, reply, react, victim }) => {
      both(p, meet, -.123, victim ? .51 : -.154, .167, -.277, 'open')
      p.headPitch += (victim ? -.476 : .32) * meet
      emote(p, 'smile', meet)
      if (victim) {
        // Reaches the stirrup, hangs for a beat, loses grip.
        p.stretch += .205 * meet
        p.lift += .369 * arc(t, .389, .646)
        p.roll -= .85 * s * ramp(t, .51, .655)
        p.headYaw += s * .55 * react
        both(p, react, .112, .191, .025, -1.021, 'open')
        emote(p, 'scared', react)
        retire(p, t, .557, .708, .483 * s)
      } else {
        p.pitch += .265 * meet - .304 * reply
        p.roll += s * .274 * offer
        both(p, reply, .131, .252, -.067, -.638, 'open')
        emote(p, 'oops', reply)
      }
    }],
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
    b: ['Bless the round', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        // The blessing tracks across the sky, then turns into a dive.
        hand(p, s, meet, -.141 + .174 * wave(phase(t, .343, .512)), .534, .123, -.25, 'open')
        p.headPitch -= .392 * meet
        p.lift += .168 * arc(t, .386, .541)
        p.stretch -= .51 * ramp(t, .487, .576)
        p.headPitch += .571 * react
        both(p, react, -.116, .05, .126, -.75)
        blink(p, react)
        retire(p, t, .56, .715)
      } else {
        hand(p, s, offer, .093, .379, .012, -.32)
        both(p, meet, -.19, .053, .257, -.447)
        p.pitch += .316 * meet
        p.headPitch += .399 * meet
        p.headRoll = -.275 * s * reply
        p.stretch -= .171 * meet
        blink(p, meet)
        emote(p, 'smug', reply)
      }
    }],
    r: ['Last orders', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        // The barrier swings open just late enough to catch the horse.
        const slam = accent(t, .183, .279, .381)
        hand(p, s, offer + .568 * meet, .022, .347, .205, -.105, 'open', .278)
        p.stretch -= .22 * slam
        p.yaw += s * 1.66 * ramp(t, .481, .601)
        p.roll += s * .432 * react
        hand(p, opposite(s), react, .15, .086, .026, -1.56, 'point')
        emote(p, 'angry', offer + meet + react)
        retire(p, t, .562, .716, -.56 * s)
      } else {
        p.roll += s * (.519 * meet - .346 * reply)
        p.side += s * .222 * meet
        both(p, meet, .107, .153, -.066, -1.325, 'open')
        p.headRoll -= s * .313 * meet
        p.pitch -= .216 * reply
        emote(p, 'oops', meet + reply)
      }
    }],
    q: ['Royal carriage', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        // A gloved hand up. She tries to board facing the audience.
        hand(p, s, meet, -.08, .528, .139, -.164, 'open')
        hand(p, opposite(s), offer + .93 * react, .126, .314, .067, -.822, 'open')
        p.aim *= 1 - react
        p.headPitch -= .28 * meet
        p.lift += .144 * arc(t, .504, .695)
        p.roll -= .303 * s * react
        emote(p, 'smug', offer + meet + react)
        retire(p, t, .527, .672, .577 * s)
      } else {
        p.pitch += .249 * meet
        p.headPitch += .253 * meet
        p.yaw -= s * .482 * meet
        hand(p, s, meet, -.143, -.163, .233, -.57)
        hand(p, opposite(s), reply, .151, .213, .041, -1.108, 'open')
        p.stretch += .154 * offer
        emote(p, 'smile', reply)
      }
    }],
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
    n: ['Loose lips', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        p.pitch -= .24 * offer
        p.headPitch += .271 * meet
        // The hiccup is powerful enough to send him heels over head.
        const flip = ramp(t, .505, .742)
        p.lift += .541 * arc(t, .505, .781)
        p.pitch -= 3.71 * flip
        both(p, react, .113, .121, -.031, -.932, 'open')
        emote(p, 'shock', meet + react)
        retire(p, t, .534, .775, .237 * s)
      } else {
        hand(p, s, offer, -.031, .316, .056, -.32, 'open')
        p.headYaw = -.439 * s * offer
        p.pitch -= .37 * meet
        p.side -= s * .165 * meet
        both(p, meet, .07, .311, .101, -.235, 'open')
        hand(p, s, reply, -.22, .289, .216, -.16, 'open')
        blink(p, meet)
        emote(p, 'oops', meet + reply)
      }
    }],
    b: ['Two solemn vows', ({ p, s, t, offer, meet, reply, victim }) => {
      const whisper = victim ? offer : meet
      const listen = victim ? meet : offer
      p.headYaw = s * (.374 * whisper - .555 * listen)
      p.roll += s * (.19 * whisper - .254 * listen)
      hand(p, s, whisper, -.173, .234, .208, -.319, 'open')
      hand(p, opposite(s), listen, -.031, .328, .064, -.14, 'open')
      emote(p, 'shock', listen)
      emote(p, 'smug', whisper)
      if (victim) {
        // Can't decide which way to run with the news.
        p.yaw += s * (-1.45 * accent(t, .492, .568, .64) + 2.78 * ramp(t, .57, .707))
        p.lift += .094 * arc(t, .569, .705)
        p.stretch -= .235 * accent(t, .517, .567, .619)
        retire(p, t, .586, .749, -.496 * s)
      } else {
        p.yaw -= 1.027 * s * reply
        hand(p, opposite(s), reply, -.171, .141, .22, -.052, 'point')
      }
    }],
    r: ['The walls have ears', ({ p, s, t, offer, meet, reply, victim }) => {
      const ring = wave(phase(t, .481, .784), 2.5) * (1 - ramp(t, .523, .737))
      if (victim) {
        p.headYaw = s * .386 * meet
        hand(p, s, meet, -.21, .167, .226, -.087, 'point')
        p.roll -= .304 * s * ring
        p.headRoll += .319 * s * ring
        p.lift += .047 * Math.abs(ring)
        emote(p, 'angry', meet)
        retire(p, t, .599, .744)
      } else {
        p.side -= s * .174 * offer
        hand(p, s, meet, -.04, .331, .048, -.169, 'open', .283)
        p.headYaw = -.842 * s * meet
        p.headRoll = -.31 * s * meet
        p.roll += s * (.191 * meet + .14 * ring)
        p.pitch += .067 * meet - .164 * reply
        emote(p, 'shock', reply)
      }
    }],
    q: ['An exclusive', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        p.headPitch -= .312 * meet
        both(p, meet, .142, .255, .041, -1.093, 'open')
        p.stretch += .14 * meet
        // Keeps singing even during the exit glide.
        p.lift += .58 * arc(t, .478, .724)
        p.roll -= .52 * s * ramp(t, .486, .679)
        p.pitch -= .23 * react
        hand(p, opposite(s), react, -.123, .223, .192, -.356, 'open')
        emote(p, 'smile', meet + react)
        retire(p, t, .534, .738, .412 * s)
      } else {
        hand(p, s, meet, -.136, .284, .342, -.131, 'fist', .228)
        hand(p, s, reply, -.207, .18, .231, -.287, 'fist')
        p.roll += .189 * s * offer
        p.headRoll = s * .193 * meet
        p.headYaw = -.54 * s * reply
        p.pitch -= .276 * reply
        p.aim *= 1 - reply
        emote(p, 'smug', reply)
      }
    }],
  },
  r: {
    p: ['Timecard stamped', ({ p, s, t, offer, meet, reply, victim }) => {
      const stamp = beat(t, .379, .485, .537, .652)
      if (victim) {
        hand(p, s, offer, -.104, .128, .236, -.967, 'open')
        // The timecard goes flat, then skids away like a coin.
        p.stretch -= .56 * ramp(t, .431, .506)
        p.yaw += TAU * s * ramp(t, .536, .711)
        p.headPitch -= .318 * meet
        blink(p, stamp)
        retire(p, t, .548, .692, -.643 * s)
      } else {
        const raise = beat(t, .114, .25, .363, .484)
        hand(p, s, raise, .044, .464, .119)
        hand(p, s, stamp, -.133, -.057, .342, -.18, 'fist', .288)
        p.lift += .132 * arc(t, .201, .485)
        p.stretch -= .207 * stamp
        p.headPitch += .299 * stamp
        hand(p, opposite(s), reply, .096, .168, .095, -1.39, 'point')
      }
    }],
    n: ['Walk a straight line', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        const sway = wave(phase(t, .148, .552)) * .262
        both(p, offer * .46 + meet, .195, .112, .012, -1.47, 'open')
        p.roll += s * (sway + 1.24 * ramp(t, .518, .718))
        p.lift += .029 * ramp(t, .537, .64)
        p.side = -.216 * s * sway
        p.headRoll -= s * (sway + .324 * react)
        emote(p, 'oops', meet + react)
        retire(p, t, .529, .777, -.207 * s)
      } else {
        hand(p, s, meet, -.122, -.021, .315, -.897, 'point', .129)
        p.headPitch += .281 * meet
        p.headRoll -= s * .389 * reply
        emote(p, 'angry', offer + meet)
        emote(p, 'sad', reply)
      }
    }],
    b: ['Noise complaint', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        hand(p, s, offer, -.156, .203, .193, -.451, 'open')
        both(p, meet, -.194, .129, .255, -.497, 'open')
        // A startled hop. The mouth is still firmly shut on landing.
        p.lift += .509 * arc(t, .487, .659)
        p.stretch += .199 * react - .543 * ramp(t, .612, .654)
        p.pitch -= .301 * react
        p.yaw += s * 1.41 * ramp(t, .603, .729)
        emote(p, 'oops', meet + react)
        retire(p, t, .576, .732, .413 * s)
      } else {
        hand(p, s, meet, -.211, .229, .232, -.063, 'point', .225)
        p.roll = .116 * s * meet
        p.stretch += .181 * meet
        p.headPitch -= .265 * react
        both(p, reply, -.221, .037, .177, -1.33)
        emote(p, 'angry', meet + reply)
      }
    }],
    r: ['Boundary dispute', ({ p, s, t, offer, meet, reply, victim }) => {
      const shove = accent(t, .313, .41, .495) + accent(t, .49, .554, .627)
      p.aim += .161 * meet
      both(p, meet, -.118, .088, .244, -.162, 'open', .147)
      p.stretch -= .184 * shove
      p.headYaw = s * .226 * reply
      emote(p, 'angry', offer + meet)
      if (victim) {
        p.pitch -= .107 * shove
        p.stretch += .385 * arc(t, .562, .727)
        p.lift += .82 * arc(t, .558, .729)
        p.yaw += s * 1.571 * ramp(t, .565, .682)
        retire(p, t, .586, .717)
      } else {
        p.pitch += .082 * shove
        p.stretch -= .149 * accent(t, .516, .55, .614)
        p.headPitch -= .377 * reply
        both(p, reply, .096, .079, -.051, -1.128, 'open')
      }
    }],
    q: ['Maximum occupancy', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        p.headPitch -= .33 * meet
        hand(p, s, meet, -.168, .157, .202, -.536, 'open')
        // Turns on a heel, looks back over one shoulder, flounces off.
        p.yaw -= 2.63 * s * ramp(t, .482, .588)
        p.headYaw += 1.04 * s * react
        p.lift += .12 * arc(t, .593, .729)
        hand(p, opposite(s), react, .116, .356, .025, -.416, 'open')
        emote(p, 'shock', meet)
        emote(p, 'angry', react)
        retire(p, t, .581, .749, -.506 * s)
      } else {
        hand(p, s, offer, -.037, .361, .104, 0, 'open')
        hand(p, s, meet, -.038, .216, .227, -.024, 'open', .298)
        hand(p, opposite(s), meet + .648 * reply, .163, .176, .035, -1.446, 'point')
        p.yaw += s * .623 * offer
        p.headYaw -= s * .558 * reply
      }
    }],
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
    n: ['Royal escort', ({ p, s, t, offer, meet, reply, react, victim }) => {
      // Partners lean into the dip. Only one comes back up.
      const dip = accent(t, .408, .589, .749)
      if (victim) {
        hand(p, s, offer, -.099, .337, .143, -.974, 'open')
        hand(p, s, meet, -.113, .146, .27, -.746, 'open')
        p.roll -= s * (.265 * dip + .812 * ramp(t, .577, .706))
        p.pitch -= .136 * dip
        p.headPitch += .287 * meet
        hand(p, opposite(s), react, .099, .304, .05, -.676, 'open')
        blink(p, meet)
        emote(p, 'shock', react)
        retire(p, t, .563, .761, -.387 * s)
      } else {
        hand(p, s, meet, -.077, .159, .247, -.734, 'open')
        hand(p, opposite(s), dip, .176, .305, .061, -.968, 'open')
        p.side += s * .158 * offer
        p.roll += .251 * s * dip
        p.headPitch += .17 * meet
        p.yaw -= s * 1.047 * reply
        emote(p, 'smug', meet + reply)
      }
    }],
    b: ['Hold my note', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const note = beat(t, .233, .481, .638, .789)
      if (victim) {
        both(p, note, -.053, .337, .054, -.079, 'open')
        p.pitch -= .167 * meet
        p.lift += .627 * ramp(t, .495, .719)
        p.stretch += .341 * react
        p.roll += .1 * s * wave(t, 11) * note
        p.headRoll -= .203 * s * wave(t, 11) * note
        blink(p, note)
        emote(p, 'oops', react)
        retire(p, t, .574, .754)
      } else {
        hand(p, s, offer, -.207, .156, .193, -.564, 'open')
        both(p, note, .162, .361, .098, -.764, 'open')
        p.stretch += .196 * note
        p.headPitch -= .287 * note
        p.aim *= 1 - .573 * note
        emote(p, 'shock', note)
        emote(p, 'smug', reply)
      }
    }],
    r: ['Bring the house down', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const down = beat(t, .393, .503, .599, .71)
      if (victim) {
        p.roll += .146 * wave(t, 5.33) * meet
        p.stretch += .188 * meet - .745 * ramp(t, .439, .512)
        p.stretch += .228 * arc(t, .512, .604)
        p.lift += .144 * arc(t, .512, .604)
        both(p, react, .177, .015, .014, -1.51, 'open')
        emote(p, 'shock', meet + react)
        retire(p, t, .59, .73)
      } else {
        hand(p, s, offer, .086, .43, .097, -.537, 'point')
        hand(p, s, down, .052, -.054, .27, -2.166, 'point')
        p.lift += .19 * arc(t, .11, .506)
        p.pitch += .113 * down
        p.headPitch += .237 * down
        both(p, reply, .141, .176, .035, -.875, 'open')
      }
    }],
    q: ['Duelling divas', ({ p, s, t, offer, meet, reply, victim }) => {
      const shine = victim ? offer : meet
      const encore = victim ? beat(t, .461, .552, .706, .785) : reply
      hand(p, s, shine + .74 * encore, .116, .38, .013, -.671, 'open')
      hand(p, opposite(s), shine, -.162, .137, .201, -.74, 'open')
      p.aim *= 1 - .81 * shine
      p.yaw += s * .448 * shine
      p.headPitch -= .247 * shine
      emote(p, 'smug', shine + encore)
      if (victim) {
        p.yaw += TAU * s * ramp(t, .49, .707)
        p.lift += .359 * arc(t, .494, .728)
        p.roll -= .118 * s * encore
        retire(p, t, .563, .724, .297 * s)
      } else {
        p.yaw += TAU * s * ramp(t, .52, .864)
        p.lift += .294 * arc(t, .52, .864)
        p.headRoll += s * .224 * reply
        p.stretch -= .18 * offer
      }
    }],
  },
  k: {
    p: ['The royal shield', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const hide = victim ? meet : offer
      both(p, hide, -.142, .234, .253, -.384, 'open')
      p.stretch -= .258 * hide
      emote(p, 'scared', meet)
      if (victim) {
        // Pops above the frightened king, then tumbles out of sight.
        p.lift += .724 * arc(t, .504, .762)
        p.roll += s * 3.21 * ramp(t, .545, .729)
        p.headPitch -= .327 * offer
        both(p, react, .095, .188, .062, -1.023, 'open')
        retire(p, t, .523, .713, -.168 * s)
      } else {
        p.pitch -= .227 * meet
        p.headYaw -= .624 * s * meet
        p.stretch -= .228 * react
        blink(p, react)
        hand(p, s, reply, .023, .306, .026, -.519, 'open')
        emote(p, 'smug', reply)
      }
    }],
    n: ['A lift, please', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        p.roll += s * (.224 * offer - .145 * meet)
        p.pitch -= .181 * meet
        p.stretch -= .306 * meet
        p.headPitch += .31 * meet
        p.stretch += .348 * react
        p.lift += .294 * arc(t, .529, .691)
        p.yaw -= s * .984 * react
        emote(p, 'smile', meet)
        emote(p, 'oops', react)
        retire(p, t, .537, .734, -.521 * s)
      } else {
        hand(p, s, offer, .039, .423, .072, -.227, 'open')
        both(p, meet, -.141, .102, .245, -.413)
        // Overshoots the saddle entirely.
        p.lift += .937 * arc(t, .497, .795)
        p.roll += .385 * s * reply
        p.pitch -= .246 * reply
        both(p, reply, .168, .231, -.084, -1.15, 'open')
        emote(p, 'oops', reply)
      }
    }],
    b: ['Classified', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        p.headRoll = -.222 * s * offer
        hand(p, s, meet, -.178, .197, .206, -.237, 'open')
        // Seals up the story like the lid on a jar.
        p.yaw += s * 4.52 * ramp(t, .512, .665)
        p.stretch -= .411 * ramp(t, .515, .661)
        both(p, react, -.163, .081, .139, -1.17)
        emote(p, 'smug', meet)
        retire(p, t, .593, .742)
      } else {
        both(p, meet, -.035, .403, .074, -.146, 'open')
        p.headYaw = -.546 * s * meet
        p.yaw += 1.43 * s * meet
        p.stretch -= .138 * meet
        blink(p, meet)
        hand(p, s, reply, -.219, .251, .207, -.117, 'point')
        emote(p, 'scared', meet)
      }
    }],
    r: ['Panic room', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        both(p, meet, .159, .121, .02, -1.272, 'open')
        p.stretch += .176 * offer
        p.roll += .163 * s * meet
        p.lift += .237 * arc(t, .484, .559) + .096 * arc(t, .559, .655)
        p.side -= .166 * s * arc(t, .486, .617)
        p.stretch -= .319 * accent(t, .527, .559, .599)
        p.roll -= .392 * s * react
        emote(p, 'shock', meet + react)
        retire(p, t, .562, .739, .556 * s)
      } else {
        both(p, meet, -.067, .159, .248, -.231, 'open')
        p.stretch -= .327 * meet
        p.side += .198 * s * (offer - meet)
        p.roll += .232 * s * (offer - meet)
        p.headYaw = .637 * s * reply
        emote(p, 'scared', meet + reply)
      }
    }],
    q: ['An autograph, please', ({ p, s, t, offer, meet, reply, react, victim }) => {
      if (victim) {
        const ink = wave(phase(t, .394, .61), 2)
        hand(p, s, meet, -.143 + .113 * ink, .109, .252, -.805, 'point')
        p.headPitch += .243 * meet
        // A final exaggerated flourish pulls the queen along with it.
        p.roll -= .144 * s * ink
        p.side += .163 * s * wave(phase(t, .545, .764))
        p.lift += .471 * arc(t, .545, .711)
        p.roll += .139 * s * react
        hand(p, s, react, .147, .257, -.078, -1.041, 'point')
        retire(p, t, .556, .749, -.193 * s)
      } else {
        both(p, meet, -.152, .097, .251, -1.164, 'open')
        p.pitch += .179 * offer
        p.headPitch += .375 * reply
        p.headRoll -= .24 * s * reply
        hand(p, s, reply, -.112, .257, .247, -.24, 'open')
        emote(p, 'smile', meet)
        emote(p, 'oops', reply)
      }
    }],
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
    p, t, victim, s: victim ? opposite(s) : s,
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
