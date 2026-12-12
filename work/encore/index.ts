import type { Act } from '../choreography/duet'
import { retire } from '../choreography/duet'
import type { Pose, Role } from '../choreography/model'
import {
  TAU, accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave,
} from '../choreography/motion'

// The shared approach leaves both actors turned slightly towards the audience.
// Finish the turn for gestures where the hands have to line up across the gap.
function facePartner(p: Pose, weight: number) {
  p.aim += weight * (1 - p.aim)
}

export const encores: Record<Role, Record<Exclude<Role, 'k'>, Act>> = {
  p: {
    p: ['Rock, paper, payroll', ({ p, s, t, meet, reply, victim }) => {
      const count = accent(t, .13, .249, .318) + accent(t, .32, .382, .441)
      const play = beat(t, .429, .489, .542, .622)
      facePartner(p, meet)
      p.stretch -= .19 * count
      p.pitch += .13 * count
      p.headPitch += .22 * play
      hand(p, s, count, -.097, .268, .15, -.6)
      hand(p, opposite(s), count + meet, -.107, -.01, .129, -.87, 'open')
      hand(p, s, play, -.097, .092, .232, -.32, victim ? 'fist' : 'open', .33)
      emote(p, 'angry', count + meet)
      if (victim) {
        // Rock insists on being a rock. Tuck both arms in for the roll.
        const tuck = ramp(t, .501, .568)
        p.roll -= s * 4.84 * ramp(t, .514, .721)
        p.stretch -= .26 * tuck
        p.lift += .126 * arc(t, .517, .693) + .01 * tuck
        both(p, tuck, -.132, .047, .074, -.66, 'fist')
        blink(p, tuck)
        emote(p, 'oops', tuck)
        retire(p, t, .56, .723, .649 * s)
      } else {
        // Consult the winning hand, turn it over and show the audience.
        hand(p, s, reply, .035, .264, .08, -1.84, 'open', .3)
        p.headYaw += .87 * s * reply
        p.roll += s * .245 * reply
        p.aim *= 1 - reply
        emote(p, 'smug', play + reply)
      }
    }],
    n: ['One sugar lump', ({ p, s, t, meet, reply, victim }) => {
      const beg = beat(t, .146, .362, .423, .51)
      const sniff = accent(t, .398, .497, .56)
      facePartner(p, meet)
      if (victim) {
        p.pitch -= .54 * beg
        p.headPitch += .48 * sniff
        p.stretch += .19 * beg - .29 * sniff
        p.lift += .183 * arc(t, .199, .486)
        both(p, beg, -.113, .164, .222, -.78)
        // Follow the missing lump down, nose first, until only the tail is up.
        facePartner(p, ramp(t, .436, .539))
        const dive = ramp(t, .512, .648)
        p.pitch += 1.11 * dive
        p.yaw += s * 1.569 * ramp(t, .464, .575)
        p.headPitch += .4 * dive
        both(p, dive, .131, .143, -.091, -1.1, 'open')
        p.lift += .068 * dive
        emote(p, 'smile', beg)
        emote(p, 'oops', sniff + dive)
        retire(p, t, .551, .723, .404 * s)
      } else {
        const treat = beat(t, .092, .231, .497, .557)
        hand(p, s, treat, -.1, .065, .329, -1.29, 'open')
        p.stretch -= .177 * treat
        p.headPitch -= .477 * beg
        p.pitch -= .223 * sniff
        both(p, reply, .182, .199, .131, -1.41, 'open')
        p.headRoll -= s * .355 * reply
        p.yaw += s * .65 * reply
        emote(p, 'smile', treat)
        emote(p, 'shock', sniff + reply)
      }
    }],
    b: ['Wind-up sermon', ({ p, s, t, offer, meet, reply, victim }) => {
      const turn = phase(t, .286, .501)
      const release = ramp(t, .497, .688)
      if (victim) {
        p.stretch -= .377 * turn - .78 * ramp(t, .503, .595)
        p.yaw += s * (1.18 * turn - 1.41 * TAU * release)
        p.headYaw -= s * .74 * turn * (1 - release)
        both(p, meet, -.179, .07, .176, -1.29)
        both(p, release, .203, .121, .004, -1.42, 'open')
        p.lift += 1.26 * release
        emote(p, 'angry', meet)
        emote(p, 'shock', release)
        retire(p, t, .565, .723)
      } else {
        const grip = beat(t, .137, .28, .512, .603)
        facePartner(p, grip)
        hand(p, s, grip, -.096 + .11 * wave(turn), .019 + .084 * wave(turn, 1, .25), .351, -.35)
        hand(p, opposite(s), grip, .115, .072, -.106, -.9, 'open')
        p.roll += s * (.289 * offer - .17 * wave(turn))
        p.stretch += .18 * grip - .317 * reply
        p.pitch -= .29 * reply
        p.headPitch -= .543 * reply
        hand(p, s, reply, -.018, .41, .075, -.19, 'point')
        emote(p, 'angry', grip)
        emote(p, 'oops', reply)
      }
    }],
    r: ['You must be this tall', ({ p, s, t, offer, meet, reply, victim }) => {
      const reach = beat(t, .31, .478, .531, .663)
      const lower = ramp(t, .492, .602)
      facePartner(p, meet)
      if (victim) {
        // Keep the measuring hand at head height even as the rest gives way.
        const measure = beat(t, .091, .254, .648, .753)
        hand(p, s, measure, -.097, .46 + .212 * reach + .24 * lower, .336, -1.498, 'open')
        p.headPitch += .33 * offer - .369 * reach
        p.stretch -= .456 * lower
        p.lift += .024 * lower
        p.roll += s * (.2 * reach - .78 * lower)
        p.headRoll += s * .414 * lower
        hand(p, opposite(s), lower, .05, .32, .068, -.32, 'open')
        emote(p, 'angry', measure)
        emote(p, 'shock', lower)
        retire(p, t, .59, .734, .59 * s)
      } else {
        p.stretch += .401 * reach - .234 * offer
        p.lift += .328 * arc(t, .33, .652)
        p.headPitch += -.22 * offer + .36 * reach
        both(p, reach, .079, -.056, -.08, -.33)
        hand(p, s, reply, -.101, .555, .102, -1.51, 'open')
        p.headRoll += s * .352 * reply
        emote(p, 'sad', offer)
        emote(p, 'smug', reach + reply)
      }
    }],
    q: ['Staff photo', ({ p, s, t, offer, meet, reply, victim }) => {
      const flash = accent(t, .472, .502, .558)
      if (victim) {
        const pose = ramp(t, .231, .416)
        // Lock the head, hands and eye line into the photograph.
        facePartner(p, pose)
        p.headYaw = -s * .49 * pose
        p.headRoll += s * .294 * pose
        hand(p, s, pose, .088, .512, .087, -.581, 'open')
        hand(p, opposite(s), pose, -.12, -.015, .142, -.96)
        p.roll -= s * (.126 * pose + 1.38 * ramp(t, .518, .662))
        p.lift += .215 * ramp(t, .591, .666)
        blink(p, flash)
        emote(p, 'smile', pose)
        retire(p, t, .568, .747, .27 * s)
      } else {
        const shoot = beat(t, .092, .257, .547, .681)
        facePartner(p, shoot)
        both(p, shoot, -.123, .19, .26, -.1)
        p.pitch -= .155 * shoot + .118 * flash
        p.headPitch -= .199 * meet
        p.stretch += .186 * flash - .148 * reply
        p.side -= s * .181 * offer
        p.headPitch += .545 * reply
        both(p, reply, -.143, .034, .215, -.63, 'open')
        blink(p, flash)
        emote(p, 'oops', reply)
      }
    }],
  },
  n: {
    p: ['Ground crew', ({ p, s, t, meet, reply, victim }) => {
      const signal = accent(t, .154, .268, .352) + accent(t, .351, .45, .504)
      const blast = ramp(t, .467, .604)
      if (victim) {
        const guide = beat(t, .045, .139, .49, .578)
        both(p, guide, .146, .132, .054, -1.39)
        both(p, signal, -.241, .267, .05, 1.43)
        p.stretch += .141 * signal
        p.pitch -= .172 * meet + 1.384 * blast
        p.headPitch -= .318 * meet
        p.lift += .095 * blast + .093 * arc(t, .598, .685)
        both(p, blast, .152, .036, .009, -1.52, 'open')
        emote(p, 'angry', guide)
        emote(p, 'shock', blast)
        retire(p, t, .554, .725)
      } else {
        const brake = beat(t, .498, .584, .655, .843)
        p.pitch += .225 * meet - .475 * brake
        p.stretch += .147 * meet
        p.roll += s * .28 * signal
        both(p, meet, .241, .048, -.114, -1.412, 'open')
        both(p, brake, -.061, .195, .316, -.096, 'open', .23)
        p.headPitch += .381 * reply
        emote(p, 'smile', meet)
        emote(p, 'oops', brake)
      }
    }],
    n: ['Flying lesson', ({ p, s, t, meet, reply, victim }) => {
      if (victim) {
        const curl = beat(t, .374, .48, .717, .74)
        const roll = ramp(t, .451, .622)
        p.pitch -= .194 * meet
        p.roll += s * (3.142 * roll - .316 * accent(t, .607, .638, .689))
        // The second horse has no room to complete its turn.
        p.lift += .142 * arc(t, .45, .638) + .154 * roll
        both(p, curl, -.131, -.025, .128, -1.256)
        p.headYaw += s * .351 * roll
        emote(p, 'smile', meet)
        emote(p, 'shock', roll)
        retire(p, t, .564, .702, -.366 * s)
      } else {
        p.roll += s * TAU * ramp(t, .124, .479)
        const wings = beat(t, .047, .173, .452, .568)
        both(p, wings, .171, .163, -.014, -1.378, 'open')
        p.side -= .205 * s * wings
        p.headPitch += .44 * meet
        blink(p, accent(t, .137, .296, .474))
        // Check why the other set of hooves is pointing up.
        p.roll -= s * .452 * reply
        p.headRoll -= s * .616 * reply
        hand(p, s, reply, -.028, .38, .04, -.64, 'open')
        emote(p, 'smug', wings)
        emote(p, 'oops', reply)
      }
    }],
    b: ['Splash zone', ({ p, s, t, offer, meet, reply, react, victim }) => {
      const shake = wave(phase(t, .345, .538), 2)
      if (victim) {
        const duck = beat(t, .416, .495, .652, .726)
        both(p, duck, -.046, .529, .182, -.57, 'open', .236)
        p.pitch -= .31 * duck
        p.headPitch += .334 * duck
        p.headRoll += s * .22 * shake
        p.stretch -= .324 * duck
        // Feet go sideways before the rest of him catches up.
        p.side += s * .184 * accent(t, .471, .571, .71)
        p.roll += s * (.47 * react - .81 * ramp(t, .568, .709))
        p.lift += .036 * react
        emote(p, 'scared', duck)
        blink(p, duck)
        retire(p, t, .547, .699, .56 * s)
      } else {
        p.yaw += s * (.711 * offer - .376 * shake)
        p.headYaw += s * 1.06 * shake
        p.roll += s * .271 * shake
        p.headRoll -= s * .513 * shake
        both(p, meet, .106, .175, -.09, -.982)
        p.stretch += .242 * reply
        p.headPitch -= .226 * reply
        hand(p, s, reply, -.012, .277, .188, -.424, 'open')
        blink(p, meet)
        emote(p, 'smile', meet + reply)
      }
    }],
    r: ['Drawbridge limbo', ({ p, s, t, offer, meet, reply, victim }) => {
      const lower = beat(t, .38, .491, .536, .665)
      if (victim) {
        const duck = ramp(t, .295, .419)
        const fold = ramp(t, .489, .588)
        p.stretch += .157 * offer - .314 * duck - .239 * fold
        p.pitch -= .147 * duck + .769 * fold
        p.lift += .044 * fold
        p.headPitch += .441 * fold - .381 * offer
        both(p, offer, .034, .421, .077, -.387, 'point')
        both(p, duck, .144, .054, .099, -1.348, 'open')
        p.yaw += s * .876 * fold
        emote(p, 'smug', offer)
        emote(p, 'scared', lower)
        blink(p, fold)
        retire(p, t, .535, .696, -.462 * s)
      } else {
        // Make a point of just barely clearing the already lowered tower.
        p.stretch -= .463 * lower
        p.pitch -= .739 * lower
        p.headPitch += .782 * lower
        both(p, lower, -.039, -.151, .218, -1.386, 'open')
        p.roll += s * .273 * offer
        p.stretch += .255 * reply
        hand(p, s, reply, -.078, .423, .153, -1.571, 'open')
        emote(p, 'angry', meet)
        emote(p, 'smug', reply)
      }
    }],
    q: ['Who’s the pony?', ({ p, s, t, offer, meet, reply, victim }) => {
      // The rider and horse fall into the same rhythm, one beat apart.
      const a = victim ? .352 : .219
      const lead = arc(t, a, a + .14)
      const trail = arc(t, a + .14, a + .26)
      const trot = lead - trail
      hand(p, s, lead + .41 * trail, -.061, .259, .254, -.39)
      hand(p, opposite(s), trail + .41 * lead, -.087, .275, .197, -.348)
      p.roll += s * .342 * trot
      p.yaw -= s * .517 * trot
      if (victim) {
        hand(p, s, offer, .16, .424, .085, -.812, 'point')
        p.headPitch -= .24 * offer
        facePartner(p, ramp(t, .38, .482))
        p.lift += .164 * lead + .235 * trail + .286 * arc(t, .612, .735)
        p.stretch -= .173 * accent(t, .438, .492, .548)
        p.roll += s * .447 * ramp(t, .601, .723)
        both(p, ramp(t, .545, .654), .151, .379, .075, -.875, 'open')
        emote(p, 'smug', offer)
        emote(p, 'shock', meet + trail)
        retire(p, t, .553, .694, -.467 * s)
      } else {
        p.lift += .189 * lead + .136 * trail
        p.pitch -= .312 * meet
        p.headPitch += .32 * meet
        hand(p, s, reply, .075, .18, .123, -1.407, 'point')
        p.headYaw -= .673 * s * reply
        emote(p, 'smile', lead + trail)
        emote(p, 'smug', reply)
      }
    }],
  },
  b: {
    p: ['Fishing for compliments', ({ p, s, t, offer, meet, reply, victim }) => {
      const strike = accent(t, .435, .521, .648)
      if (victim) {
        facePartner(p, ramp(t, .281, .437))
        p.pitch += .164 * meet
        p.stretch += .423 * strike
        p.lift += .879 * arc(t, .465, .619) + .198 * arc(t, .619, .722)
        p.roll += s * (1.188 * ramp(t, .494, .571) - 2.176 * ramp(t, .594, .681))
        p.headRoll -= .423 * s * strike
        both(p, meet, -.147, .139, .201, -.54, 'open')
        both(p, ramp(t, .514, .577), -.054, -.021, -.058, -.321)
        emote(p, 'smile', offer)
        emote(p, 'oops', meet + strike)
        retire(p, t, .573, .728, -.421 * s)
      } else {
        const cast = beat(t, .218, .32, .436, .524)
        p.pitch += .168 * cast - .424 * strike
        p.roll += .276 * s * offer
        hand(p, s, offer, .039, .416, -.02, -.53)
        hand(p, s, cast, -.143, -.052, .31, -1.124, 'point')
        hand(p, s, strike, -.115, .319, .185, -.54)
        hand(p, opposite(s), meet, -.185, .121, .189, -1.077)
        p.headPitch += .197 * cast - .336 * strike
        both(p, reply, .222, .198, .176, -.284, 'open')
        p.aim *= 1 - reply
        p.stretch += .149 * reply
        emote(p, 'shock', strike)
        emote(p, 'smug', reply)
      }
    }],
    n: ['Count backwards', ({ p, s, t, offer, reply, victim }) => {
      const sway = wave(phase(t, .19, .588), 1)
      if (victim) {
        const sleep = ramp(t, .442, .54)
        const snore = accent(t, .551, .598, .652)
        p.headYaw -= s * .689 * sway
        p.roll += s * (.253 * sway + .35 * sleep)
        p.headPitch += .542 * sleep - .36 * snore
        p.stretch -= .498 * ramp(t, .518, .666) - .182 * snore
        hand(p, s, sleep, -.099, .234, .162, -.93, 'open')
        hand(p, opposite(s), sleep, .008, -.113, -.079, -.44)
        blink(p, sleep)
        emote(p, 'smile', sleep)
        retire(p, t, .585, .723, -.27 * s)
      } else {
        const watch = beat(t, .089, .181, .547, .632)
        facePartner(p, watch)
        hand(p, s, watch, -.181 + .249 * sway, .402, .226, -.132 + .401 * sway)
        p.pitch -= .111 * watch
        p.yaw += s * .293 * offer
        p.headRoll -= s * .313 * sway
        emote(p, 'smug', watch)
        // It works on the hypnotist, too.
        p.pitch -= .27 * reply
        p.stretch += .234 * reply
        hand(p, opposite(s), reply, -.189, .218, .213, -.537, 'open')
        blink(p, reply)
        emote(p, 'oops', reply)
      }
    }],
    b: ['After you', ({ p, s, t, meet, reply, victim }) => {
      facePartner(p, beat(t, .115, .29, .693, .793))
      const bow = victim ? accent(t, .132, .279, .402) : accent(t, .249, .389, .503)
      const again = victim ? ramp(t, .379, .588) : accent(t, .402, .492, .583)
      hand(p, s, bow + .65 * again, .171, .114, .093, -1.37, 'open')
      hand(p, opposite(s), bow + .61 * again, -.167, .01, .168, -1.32, 'open')
      p.stretch -= .213 * bow + .165 * again
      p.headPitch += .424 * bow + .257 * again
      p.pitch += .15 * bow
      emote(p, 'smile', bow + meet)
      if (victim) {
        // A third bow, turned clear of the partner, just keeps going.
        p.yaw -= s * 1.489 * ramp(t, .334, .499)
        p.pitch += 1.52 * again
        p.lift += .158 * ramp(t, .458, .598)
        p.headPitch -= .53 * again
        blink(p, again)
        emote(p, 'oops', again)
        retire(p, t, .576, .715, -.247 * s)
      } else {
        p.pitch += .14 * again
        p.side += s * .241 * beat(t, .299, .476, .64, .824)
        p.roll += s * .365 * reply
        p.yaw -= s * .97 * reply
        p.headPitch += .408 * reply
        hand(p, s, reply, -.018, .07, .177, -1.116, 'open')
        emote(p, 'shock', reply)
      }
    }],
    r: ['Launch window', ({ p, s, t, meet, reply, victim }) => {
      const count = accent(t, .215, .295, .361) + accent(t, .356, .401, .463)
      if (victim) {
        const exhaust = ramp(t, .486, .72)
        p.stretch += .124 * count - .321 * meet + .343 * ramp(t, .51, .598)
        p.roll += s * .083 * wave(phase(t, .355, .523), 3)
        p.lift += 2.034 * exhaust
        both(p, meet + .92 * exhaust, -.063, -.099, -.038, -.086)
        p.headPitch -= .473 * ramp(t, .308, .458)
        emote(p, 'scared', meet)
        emote(p, 'shock', exhaust)
        retire(p, t, .574, .721)
      } else {
        hand(p, s, count, .04, .437, .103, -.406, 'point')
        const ears = beat(t, .389, .479, .574, .738)
        both(p, ears, -.024, .267, -.058, -.138, 'open')
        p.stretch -= .372 * ears
        p.roll -= s * .252 * ears
        p.yaw -= s * .78 * ears
        blink(p, ears)
        p.pitch -= .443 * reply
        p.headPitch -= .308 * reply
        hand(p, opposite(s), reply, -.186, .461, .215, -1.17, 'open')
        emote(p, 'scared', ears)
        emote(p, 'shock', reply)
      }
    }],
    q: ['Allergic to royalty', ({ p, s, t, offer, meet, reply, victim }) => {
      const inhale = beat(t, .133, .351, .419, .489)
      const sneeze = accent(t, .413, .492, .635)
      if (victim) {
        hand(p, s, offer, .093, .372, .049, -.446, 'open')
        const blast = ramp(t, .487, .672)
        p.stretch += .13 * inhale - .243 * sneeze
        facePartner(p, ramp(t, .32, .451))
        p.pitch -= .062 * inhale + 2.927 * blast
        p.lift += .273 * arc(t, .492, .696) + .338 * blast
        p.headPitch -= .291 * sneeze
        both(p, blast, .181, .059, -.088, -1.291, 'open')
        emote(p, 'smug', inhale)
        emote(p, 'shock', meet + blast)
        retire(p, t, .55, .736, .359 * s)
      } else {
        p.pitch += .118 * sneeze - .443 * inhale
        p.stretch += .316 * inhale - .384 * sneeze
        p.headPitch += .409 * sneeze
        both(p, inhale, .153, .123, -.018, -.829, 'open')
        hand(p, s, sneeze, -.181, .201, .235, -.597, 'open')
        p.lift += .174 * arc(t, .496, .62)
        blink(p, sneeze)
        hand(p, s, reply, -.111, .127, .267, -1.371, 'open')
        p.headPitch += .528 * reply
        p.headYaw += s * .634 * reply
        emote(p, 'scared', inhale)
        emote(p, 'oops', sneeze + reply)
      }
    }],
  },
  r: {
    p: ['Drill practice', ({ p, s, t, offer, meet, reply, victim }) => {
      const salute = victim ? ramp(t, .341, .465) : beat(t, .114, .219, .445, .531)
      hand(p, s, salute, -.111, victim ? .36 : .427, .141, -1.094, 'open')
      hand(p, opposite(s), salute, -.028, -.092, -.104)
      p.stretch += .14 * salute
      emote(p, 'angry', salute)
      if (victim) {
        const pogo = arc(t, .468, .606) + .519 * arc(t, .606, .732)
        // Nothing, including the saluting hand, breaks ranks.
        p.lift += .764 * pogo
        p.stretch += .222 * pogo - .52 * accent(t, .576, .606, .644)
        p.side -= s * .147 * pogo
        p.yaw += 1.767 * s * ramp(t, .589, .729)
        emote(p, 'oops', pogo)
        retire(p, t, .584, .735, -.35 * s)
      } else {
        p.pitch -= .13 * offer
        p.lift += .193 * arc(t, .247, .461)
        p.stretch -= .294 * accent(t, .395, .481, .562)
        p.headPitch -= .396 * meet
        p.headPitch += .243 * reply
        p.headYaw += .773 * s * reply
        both(p, reply, -.13, .057, .182, -1.18)
        emote(p, 'shock', meet)
        emote(p, 'sad', reply)
      }
    }],
    n: ['Parallel parking', ({ p, s, t, offer, meet, reply, victim }) => {
      const back = accent(t, .21, .331, .409) + accent(t, .408, .479, .557)
      if (victim) {
        const turn = ramp(t, .157, .383)
        p.pitch -= .237 * offer
        facePartner(p, turn)
        p.yaw += s * (Math.PI * turn + TAU * ramp(t, .483, .714))
        p.headYaw -= 1.12 * s * turn
        hand(p, s, turn, .047, .291, -.177, -.315, 'open')
        hand(p, opposite(s), turn, -.103, .044, .266, -.59)
        p.side += s * (.136 * back - .31 * wave(phase(t, .494, .698)))
        p.roll -= s * .312 * ramp(t, .489, .571)
        p.stretch -= .141 * back
        emote(p, 'oops', turn)
        retire(p, t, .542, .697, -.422 * s)
      } else {
        const stop = beat(t, .445, .513, .56, .665)
        both(p, back, -.037, .197, .279, -.599, 'open')
        both(p, stop, .083, .141, .13, -.335, 'open', .249)
        p.side += s * .147 * back
        p.headPitch += .324 * back
        p.roll -= s * .163 * offer
        p.yaw += s * 1.395 * reply
        p.headYaw -= s * .619 * reply
        emote(p, 'angry', meet)
        emote(p, 'oops', reply)
      }
    }],
    b: ['Empty your pockets', ({ p, s, t, offer, meet, reply, victim }) => {
      if (victim) {
        const invert = ramp(t, .29, .536)
        const rattle = wave(phase(t, .523, .694), 2)
        facePartner(p, ramp(t, .142, .281))
        p.roll += s * (Math.PI * invert + .169 * rattle)
        p.lift += .246 * arc(t, .279, .558) + .315 * invert + .117 * Math.abs(rattle)
        both(p, offer, .172, .157, .072, -1.129, 'open')
        both(p, invert, .065, .307, .062, -.365, 'open')
        p.stretch -= .124 * invert
        emote(p, 'smile', offer)
        emote(p, 'oops', invert)
        retire(p, t, .59, .722, -.426 * s)
      } else {
        const palm = beat(t, .183, .365, .611, .706)
        facePartner(p, palm)
        hand(p, s, palm, -.148, -.038, .348, -1.332, 'open', .252)
        hand(p, opposite(s), offer, .044, .291, .092, -.282, 'point')
        p.headPitch += .369 * palm
        p.stretch -= .204 * meet
        p.pitch += .092 * palm
        p.roll -= .196 * s * reply
        hand(p, s, reply, -.154, .165, .197, -.86, 'open')
        hand(p, opposite(s), reply, -.118, .238, .215, -.93, 'point')
        p.headYaw += s * .537 * reply
        emote(p, 'angry', palm)
        emote(p, 'smug', reply)
      }
    }],
    r: ['Flat-pack fortress', ({ p, s, t, offer, meet, reply, victim }) => {
      const left = ramp(t, .231, .332)
      const right = ramp(t, .369, .47)
      const fold = ramp(t, .51, .589)
      if (victim) {
        p.roll += s * (.398 * left - .931 * right + .542 * fold)
        facePartner(p, ramp(t, .268, .476))
        p.yaw += s * 1.57 * right
        p.stretch -= .112 * left + .154 * right + .265 * fold
        p.lift += .145 * arc(t, .474, .579)
        p.headRoll -= s * (.263 * left - .53 * right)
        both(p, meet, .143, .116, .007, -1.421, 'open')
        both(p, fold, -.176, .011, .19, -1.231)
        emote(p, 'scared', left)
        emote(p, 'oops', fold)
        retire(p, t, .611, .741)
      } else {
        const turn = left - 2 * right + fold
        p.yaw += s * .62 * turn
        p.roll -= s * .23 * turn
        hand(p, s, offer, .169, .234, .068, -1.384, 'point')
        hand(p, opposite(s), meet, .169, .236, .068, -1.348, 'point')
        // The part that was supposed to hold it all together.
        hand(p, s, reply, -.113, .242, .243, -.147)
        p.headPitch += .304 * reply
        p.headRoll += .391 * s * reply
        p.headYaw += .688 * s * reply
        emote(p, 'smug', meet)
        emote(p, 'shock', reply)
      }
    }],
    q: ['Red carpet inspection', ({ p, s, t, offer, meet, reply, victim }) => {
      const lay = beat(t, .125, .289, .443, .511)
      const pull = beat(t, .443, .511, .595, .719)
      facePartner(p, lay + pull)
      if (victim) {
        const trip = ramp(t, .483, .634)
        p.headPitch -= .276 * offer
        p.lift += .033 * trip + .145 * arc(t, .279, .471) + .416 * arc(t, .494, .719)
        p.pitch -= 1.76 * trip
        p.headPitch += .49 * trip
        both(p, lay, .165, .063, .015, -1.381, 'open')
        both(p, trip, .16, .41, .082, -.619, 'open')
        p.roll += .217 * s * trip
        emote(p, 'smug', lay)
        emote(p, 'shock', trip)
        retire(p, t, .549, .748, .316 * s)
      } else {
        both(p, lay, -.08, -.171, .275)
        both(p, pull, -.108, .059, .169, -.517)
        p.stretch -= .169 * lay
        p.pitch += .126 * lay - .489 * pull
        p.headPitch += .426 * lay + .219 * meet
        p.lift += .17 * arc(t, .505, .667)
        p.roll += .214 * s * reply
        hand(p, s, reply, -.146, .332, .187, -.69, 'open')
        emote(p, 'smile', lay)
        emote(p, 'oops', pull + reply)
      }
    }],
  },
  q: {
    p: ['An audience of one', ({ p, s, t, offer, meet, reply, victim }) => {
      if (victim) {
        const applaud = beat(t, .118, .219, .627, .714)
        const clap = accent(t, .232, .301, .369) + accent(t, .371, .434, .481)
          + accent(t, .481, .516, .553) + accent(t, .553, .588, .627)
        facePartner(p, ramp(t, .328, .496))
        p.headPitch -= .368 * applaud
        both(p, applaud, .138, .202, .148, -.453, 'open')
        both(p, clap, -.326, -.147, .079, .331)
        p.stretch += .143 * clap
        p.lift += .164 * arc(t, .295, .425) + .252 * arc(t, .425, .514) + 1.177 * ramp(t, .514, .744)
        p.roll += .391 * s * ramp(t, .515, .719)
        emote(p, 'smile', applaud)
        emote(p, 'shock', ramp(t, .509, .559))
        retire(p, t, .586, .711, -.604 * s)
      } else {
        const louder = accent(t, .144, .263, .356) + accent(t, .334, .469, .61)
        both(p, louder, .183, .393, .074, -.825, 'open')
        p.stretch += .214 * louder
        p.roll += s * .292 * offer
        p.headPitch -= .182 * meet
        p.yaw += s * 1.07 * reply
        hand(p, s, reply, .047, .375, .095, -.104, 'open', .296)
        p.headRoll -= .351 * s * reply
        p.pitch -= .269 * reply
        emote(p, 'smug', offer + meet)
        emote(p, 'oops', reply)
      }
    }],
    n: ['Eau de stable', ({ p, s, t, offer, meet, reply, victim }) => {
      const spritz = accent(t, .427, .485, .543)
      if (victim) {
        const fan = wave(phase(t, .466, .652), 2)
        const flee = ramp(t, .554, .707)
        p.headPitch -= .214 * offer
        p.pitch -= .263 * offer + .471 * spritz + .151 * accent(t, .018, .114, .223)
        p.yaw += s * (2.941 * flee + .233 * fan)
        p.roll += s * .227 * fan
        both(p, beat(t, .369, .479, .64, .734), .041 + .121 * fan, .256, .153, -.61 + .739 * fan, 'open')
        p.lift += .162 * arc(t, .56, .628) + .286 * arc(t, .628, .734)
        p.stretch -= .179 * accent(t, .555, .617, .683)
        blink(p, spritz)
        emote(p, 'scared', meet + flee)
        retire(p, t, .593, .746, -.523 * s)
      } else {
        const bottle = beat(t, .102, .264, .546, .682)
        facePartner(p, bottle)
        hand(p, s, bottle, .034, .263, .194, -.049)
        hand(p, s, spritz, -.034, -.065, .069)
        hand(p, opposite(s), bottle, -.111, .144, .164, -.74, 'open')
        p.pitch -= .198 * bottle
        p.roll -= .263 * s * offer
        p.headPitch += .18 * spritz
        // The queen thinks there might be something wrong with the tester.
        hand(p, s, reply, -.024, .244, .229, -.437)
        p.headYaw += .898 * s * reply
        p.headPitch += .32 * reply
        blink(p, reply)
        emote(p, 'smug', bottle)
        emote(p, 'oops', reply)
      }
    }],
    b: ['Cut!', ({ p, s, t, offer, meet, reply, victim }) => {
      const snap = ramp(t, .419, .497)
      if (victim) {
        const report = ramp(t, .115, .332)
        const die = ramp(t, .548, .692)
        p.yaw += s * .387 * report
        p.headYaw -= s * .449 * report
        hand(p, s, report * (1 - die), -.168, .213, .209, -.293, 'open')
        hand(p, opposite(s), report, .189, .193, .066, -1.406, 'point')
        // First a dead stop. Then a very theatrical expiration.
        hand(p, s, die, -.102, .453, .169, -1.344, 'open')
        facePartner(p, ramp(t, .306, .48))
        p.lift += .037 * die
        p.pitch -= 1.281 * die
        p.roll -= .365 * s * die
        p.headPitch -= .203 * die
        blink(p, die)
        emote(p, 'smile', report)
        emote(p, 'shock', snap)
        emote(p, 'sad', die)
        retire(p, t, .609, .771, .29 * s)
      } else {
        const slate = beat(t, .124, .257, .558, .667)
        p.aim += slate * (.626 - p.aim)
        hand(p, opposite(s), slate, -.102, .084, .29)
        hand(p, s, slate, -.102, .409 - .239 * snap, .29)
        p.yaw -= s * .131 * offer
        p.headRoll -= s * .197 * meet
        p.stretch -= .167 * accent(t, .44, .511, .598)
        p.aim *= 1 - reply
        p.headYaw -= .64 * s * reply
        hand(p, s, reply, .157, .322, .031, -.986, 'point')
        emote(p, 'angry', slate + reply)
      }
    }],
    r: ['Heavy lifting', ({ p, s, t, offer, meet, reply, victim }) => {
      const squat = beat(t, .18, .369, .458, .539)
      const heave = ramp(t, .458, .585)
      facePartner(p, beat(t, .18, .369, .658, .816))
      if (victim) {
        p.stretch += .136 * squat - .262 * heave
        p.headPitch += .464 * squat
        p.roll -= 1.494 * s * heave
        p.lift += .792 * heave
        both(p, squat, -.143, .086, .143, -1.148)
        both(p, heave, .193, .207, .039, -1.101, 'open')
        emote(p, 'smug', squat)
        emote(p, 'shock', heave)
        retire(p, t, .591, .726, .458 * s)
      } else {
        const carry = beat(t, .461, .588, .653, .817)
        both(p, offer, .132, .31, -.032, -.468)
        hand(p, s, squat, -.216, -.235, .39, -1.221, 'open')
        hand(p, s, carry, -.139, .198, .493, -1.285, 'open', .208)
        hand(p, s, accent(t, .466, .513, .561), 0, 0, .113)
        p.stretch += .165 * carry - .351 * squat
        p.headPitch += .332 * squat - .375 * carry
        p.pitch += .054 * carry
        p.roll -= s * .184 * squat
        p.yaw = s * .892 * beat(t, .637, .744, .79, .957)
        hand(p, opposite(s), reply, .116, .414, .027, .145, 'fist', .243)
        p.headYaw -= .811 * s * reply
        emote(p, 'angry', meet)
        emote(p, 'smug', carry + reply)
      }
    }],
    q: ['Mirror rehearsal', ({ p, s, t, offer, meet, reply, victim }) => {
      const sway = beat(t, .065, .216, .267, .42) - beat(t, .283, .417, .482, .612)
      const pose = beat(t, .077, .226, .485, .604)
      facePartner(p, pose)
      p.roll += .387 * s * sway
      p.headRoll -= .267 * s * sway
      hand(p, s, pose, -.039, .245 + .157 * sway, .193, -.385, 'open')
      hand(p, opposite(s), pose, -.039, .245 - .157 * sway, .193, -.385, 'open')
      emote(p, 'smile', offer + meet)
      if (victim) {
        const panic = wave(phase(t, .482, .695), 1.5)
        p.side -= .231 * s * panic
        p.roll += .316 * s * panic
        p.yaw -= .728 * s * panic
        p.stretch -= .545 * ramp(t, .547, .647)
        both(p, ramp(t, .514, .587), .137, .436, -.049, -.815, 'open')
        emote(p, 'scared', ramp(t, .463, .525))
        retire(p, t, .573, .711)
      } else {
        blink(p, accent(t, .435, .489, .543))
        p.headPitch += .319 * reply
        p.headRoll += .517 * s * reply
        p.roll -= .194 * s * reply
        hand(p, s, reply, -.147, .145, .194, -.686, 'point')
        emote(p, 'smug', reply)
      }
    }],
  },
  k: {
    p: ['I dub thee', ({ p, s, t, meet, reply, victim }) => {
      const one = accent(t, .184, .319, .388)
      const two = accent(t, .359, .448, .504)
      const prick = accent(t, .457, .511, .575)
      facePartner(p, meet)
      if (victim) {
        const leak = ramp(t, .508, .585)
        const whirl = phase(t, .504, .744)
        p.roll += .22 * s * (one - two)
        p.stretch += .379 * meet - .461 * leak
        both(p, meet, .109, .026, .088, -1.221, 'open')
        p.lift += .691 * arc(t, .514, .751)
        p.side -= .222 * s * wave(whirl)
        p.yaw += s * 1.39 * TAU * whirl
        p.pitch -= .628 * leak
        p.headPitch -= .163 * meet
        emote(p, 'smile', meet)
        emote(p, 'shock', prick + leak)
        retire(p, t, .552, .724, .382 * s)
      } else {
        hand(p, s, one, -.063, .067, .31, -1.16, 'open')
        hand(p, opposite(s), two, -.072, .147, .321, -1.14, 'open')
        hand(p, s, prick, -.164, .256, .433, -1.108, 'point', .139)
        p.roll += s * .259 * (one - two)
        p.headPitch += .156 * meet
        p.pitch -= .227 * reply + .103 * accent(t, .508, .571, .654)
        p.yaw += s * .925 * reply
        hand(p, s, reply, -.13, .255, .207, -.267, 'point')
        p.headYaw += .713 * s * reply
        emote(p, 'smug', meet)
        emote(p, 'oops', reply)
      }
    }],
    n: ['Royal dentist', ({ p, s, t, offer, meet, reply, victim }) => {
      const pull = beat(t, .486, .539, .57, .673)
      const examine = beat(t, .206, .368, .52, .641)
      facePartner(p, examine)
      if (victim) {
        p.pitch -= .226 * offer + .179 * examine + .116 * accent(t, .024, .106, .197)
        p.headPitch -= .256 * examine
        p.stretch += .117 * meet - .356 * pull
        p.headYaw -= s * 1.19 * pull
        p.roll += .67 * s * pull
        p.lift += .243 * arc(t, .483, .647)
        both(p, pull, -.063, .316, .147, -.21, 'open')
        // Keep the sore cheek covered through the retreat.
        hand(p, s, ramp(t, .565, .655), -.111, .231, .214, -.471, 'open')
        blink(p, pull)
        emote(p, 'smile', examine)
        emote(p, 'sad', ramp(t, .478, .528))
        retire(p, t, .58, .731, -.534 * s)
      } else {
        p.roll += s * .246 * offer
        p.stretch -= .184 * examine
        p.pitch -= .457 * pull
        p.headPitch += .314 * examine
        hand(p, s, examine, -.255, .513, .496, -.493)
        hand(p, s, pull, .24, -.057, -.347, .392)
        hand(p, opposite(s), pull, .141, .288, -.057, -.37, 'open')
        p.lift += .146 * arc(t, .498, .651)
        hand(p, s, reply, -.057, .273, .216, -.081)
        p.headYaw += s * .846 * reply
        p.headRoll -= s * .312 * reply
        emote(p, 'angry', examine)
        emote(p, 'scared', pull)
        emote(p, 'smug', reply)
      }
    }],
    b: ['Hide and seek', ({ p, s, t, offer, meet, reply, victim }) => {
      const peer = beat(t, .402, .487, .605, .717)
      if (victim) {
        const hide = ramp(t, .276, .422)
        const curl = ramp(t, .483, .606)
        p.headYaw += .812 * s * wave(phase(t, .046, .283))
        p.stretch -= .492 * curl
        p.lift += .009 * curl
        facePartner(p, hide)
        p.pitch -= .386 * hide
        p.headPitch += .617 * curl
        p.roll += s * .571 * curl
        both(p, hide, -.174, .279, .214, -.267, 'open', .256)
        p.side -= .186 * s * offer
        blink(p, hide)
        emote(p, 'scared', hide)
        retire(p, t, .547, .698, -.59 * s)
      } else {
        const count = beat(t, .077, .19, .457, .614)
        p.yaw -= s * 1.306 * count
        p.stretch -= .237 * count
        blink(p, count * (1 - peer))
        both(p, count, -.181, .347, .243, -.43, 'open', .227)
        hand(p, s, peer, .209, -.058, -.061, -.319, 'open')
        p.roll -= .406 * s * peer
        p.headYaw += .669 * s * peer
        p.headPitch += .47 * reply
        hand(p, opposite(s), reply, -.017, .038, .277, -1.184, 'point')
        emote(p, 'smile', meet)
        emote(p, 'smug', reply)
      }
    }],
    r: ['Wrong way round', ({ p, s, t, offer, meet, reply, victim }) => {
      if (victim) {
        const door = ramp(t, .346, .662)
        p.yaw += s * 1.533 * TAU * door
        both(p, beat(t, .127, .318, .616, .697), .232, .094, .017, -1.531, 'open')
        p.side += s * .167 * wave(door)
        p.headRoll -= s * .292 * door
        p.stretch += .241 * arc(t, .413, .591)
        emote(p, 'angry', offer)
        emote(p, 'shock', meet + door)
        retire(p, t, .571, .729, -.622 * s)
      } else {
        const back = beat(t, .204, .443, .514, .857)
        hand(p, s, offer, .198, .199, .031, -1.4, 'point')
        hand(p, opposite(s), meet, .196, .172, .08, -1.322, 'point')
        p.yaw += s * Math.PI * back
        p.side += s * .203 * back
        p.lift += .138 * arc(t, .204, .45)
        p.headYaw -= 1.183 * s * reply
        p.roll += .34 * s * reply
        both(p, reply, .131, .159, .112, -1.325, 'open')
        emote(p, 'smug', offer + meet)
        emote(p, 'oops', reply)
      }
    }],
    q: ['The royal budget', ({ p, s, t, offer, meet, reply, victim }) => {
      const quote = beat(t, .083, .259, .363, .483)
      const coin = beat(t, .282, .415, .569, .696)
      if (victim) {
        const rage = ramp(t, .454, .529)
        facePartner(p, rage)
        both(p, quote, .252, .317, .088, -.682, 'open')
        p.stretch += .157 * quote
        p.headPitch += .347 * coin
        p.pitch -= .281 * rage
        both(p, rage, .091, .486, -.078, -.386, 'open')
        p.lift += .262 * arc(t, .462, .56) + .232 * arc(t, .56, .66)
        p.stretch -= .221 * (accent(t, .524, .56, .594) + accent(t, .629, .66, .695))
        p.yaw += s * 1.752 * ramp(t, .514, .661)
        p.roll += s * .294 * wave(phase(t, .48, .676))
        emote(p, 'smile', quote)
        emote(p, 'angry', rage)
        retire(p, t, .608, .754, .553 * s)
      } else {
        facePartner(p, coin)
        p.stretch -= .247 * offer
        p.pitch -= .211 * meet
        hand(p, s, coin, -.109, .167, .322, -.036)
        hand(p, opposite(s), coin, -.132, .044, .181, -.741)
        // Back into the pocket before she can change her mind.
        p.yaw -= s * .924 * reply
        p.headYaw += s * 1.219 * reply
        hand(p, s, reply, -.097, -.111, -.191, -.281)
        hand(p, opposite(s), reply, -.142, .278, .189, -.882, 'open')
        emote(p, 'scared', offer)
        emote(p, 'smile', coin)
        emote(p, 'smug', reply)
      }
    }],
  },
}
