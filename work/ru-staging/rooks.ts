import { retire } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

export const rooks: Row = {
  p: act('rp', ({ p, s, t, victim, offer, meet, reply }) => {
    const snap = accent(t, .417, .472, .531)
    if (victim) {
      const elastic = beat(t, .166, .377, .409, .468)
      const ice = ramp(t, .46, .619)
      const swing = phase(t, .46, .695)
      const right = wave(swing, 1.43)
      const up = wave(swing, 1.43, .25)
      both(p, elastic, .143, -.111, .117, -.42)
      both(p, snap, -.073, .312, .021, -.823, 'open')
      hand(p, s, ice, .153, .184 + .183 * up, .062 + .207 * right, -.627 - .62 * up, 'open')
      hand(p, opposite(s), ice, .153, .184 - .183 * up, .062 - .207 * right, -.627 + .62 * up, 'open')
      p.headPitch += .529 * elastic
      p.stretch -= .228 * elastic - .27 * snap
      p.roll -= s * .579 * ice
      p.yaw += s * 1.425 * ice
      p.side -= s * .166 * arc(t, .393, .578)
      p.lift += .085 * arc(t, .437, .558)
      emote(p, 'oops', elastic)
      emote(p, 'scared', ice + snap)
      retire(p, t, .53, .693, .771 * s)
    } else {
      hand(p, s, offer, -.059, .194, .157, -.353, 'point')
      hand(p, s, meet, .066, -.033, .216, -2.156, 'point')
      hand(p, opposite(s), meet, .034, -.041, -.097, -.668)
      p.headPitch += .39 * meet + .407 * reply
      p.roll -= s * .204 * reply
      p.headYaw += s * .763 * reply
      p.stretch -= .162 * reply
      emote(p, 'angry', offer + meet)
      emote(p, 'smug', reply)
    }
  }),
  n: act('rn', ({ p, s, t, victim, offer, meet, reply }) => {
    face(p, beat(t, .018, .088, .189, .311))
    const hooks = beat(t, .165, .327, .484, .593)
    if (victim) {
      const curve = ramp(t, .239, .383)
      const tilt = accent(t, .323, .415, .488) - accent(t, .459, .53, .63)
      const fall = ramp(t, .54, .64)
      p.pitch -= .232 * curve
      p.headPitch += .619 * curve
      p.headRoll -= s * .322 * tilt
      p.roll += s * (.459 * tilt + .23 * fall)
      p.lift += .417 * ramp(t, .208, .398) * (1 - fall) + .109 * arc(t, .64, .744)
      p.stretch -= .173 * curve + .21 * accent(t, .599, .647, .712)
      both(p, curve, .124, .509, .062, -.116, 'point')
      p.left.y += s * .153 * tilt
      p.right.y -= s * .153 * tilt
      emote(p, 'smile', hooks)
      emote(p, 'scared', fall)
      retire(p, t, .566, .727, .427 * s)
    } else {
      const nail = beat(t, .556, .663, .752, .867)
      both(p, hooks, .033, .337, .198, -.113, 'fist')
      hand(p, opposite(s), nail, -.14, .109, .225, -1.207, 'open')
      p.headPitch -= .312 * offer + .319 * meet - .371 * nail
      p.headRoll += s * .24 * accent(t, .396, .532, .612)
      p.headYaw -= s * .523 * nail
      p.stretch += .138 * hooks - .236 * nail
      emote(p, 'smug', hooks)
      emote(p, 'oops', reply)
    }
  }),
  b: act('rb', ({ p, s, t, victim, offer, reply }) => {
    const right = beat(t, .196, .306, .354, .437)
    const forward = beat(t, .368, .46, .574, .714)
    if (victim) {
      const zig = ramp(t, .348, .442) - 2 * ramp(t, .445, .526) + 2 * ramp(t, .531, .602)
      const hit = accent(t, .405, .445, .491) + accent(t, .494, .529, .567) + accent(t, .567, .605, .651)
      const dart = ramp(t, .584, .661)
      face(p, ramp(t, .316, .421))
      p.side += s * .161 * zig
      p.yaw -= s * .435 * zig
      p.headYaw += s * (.39 * zig - .712 * right)
      p.roll -= s * .191 * zig
      p.stretch += .318 * dart - .156 * hit
      p.lift += .26 * dart
      both(p, hit, .107, .212, .08, -1.087, 'open')
      both(p, dart, -.068, .041, .163, -.137)
      blink(p, hit)
      emote(p, 'smile', offer)
      emote(p, 'scared', forward + dart)
      retire(p, t, .549, .697, .459 * s)
    } else {
      const grip = beat(t, .1, .194, .723, .823)
      hand(p, s, grip, .033 + .159 * right, .233 - .173 * forward, .041 + .272 * forward, -1.39 * right)
      hand(p, opposite(s), right, -.132, .101, .197, -.634, 'open')
      hand(p, opposite(s), forward, .189, .101, .019, -1.054, 'open')
      p.yaw -= s * .653 * right
      p.pitch += .118 * reply
      p.roll -= s * .211 * reply
      p.headYaw += s * (.53 * forward - .353 * reply)
      emote(p, 'angry', grip)
      emote(p, 'smug', reply)
    }
  }),
  r: act('rr', ({ p, s, t, victim, offer, reply }) => {
    const brace = beat(t, .152, .295, .457, .548)
    const stretch = beat(t, .262, .446, .465, .563)
    const loose = accent(t, .467, .506, .563)
    face(p, brace)
    hand(p, s, brace, -.099, .095, .228 - .119 * stretch, -.28)
    hand(p, opposite(s), brace, .089, .05, -.123, -.718)
    p.pitch -= .224 * stretch
    p.stretch += .137 * brace
    p.roll -= s * .111 * brace
    p.headPitch += .312 * offer
    emote(p, 'angry', brace)
    if (victim) {
      const reel = ramp(t, .473, .66)
      const whip = arc(t, .473, .681)
      hand(p, s, reel, .092, .317, .026, -.232)
      hand(p, opposite(s), whip, .112, .204, .051, -.994, 'open')
      p.roll -= s * 1.263 * reel
      face(p, ramp(t, .315, .468))
      p.yaw += s * .812 * reel
      p.headRoll += s * .282 * loose
      p.lift += .381 * whip + .038 * reel
      p.stretch -= .284 * reel
      emote(p, 'shock', loose + reel)
      retire(p, t, .521, .701, .65 * s)
    } else {
      hand(p, s, loose, .153, .218, .123, -.754, 'open')
      hand(p, s, reply, -.09, .234, .183, -.113, 'fist')
      hand(p, opposite(s), reply, -.152, .187, .227, -.798, 'point')
      p.headYaw += s * .517 * reply
      p.headRoll -= s * .291 * reply
      p.stretch -= .182 * reply
      p.aim *= 1 - reply
      emote(p, 'smug', reply)
    }
  }),
  q: act('rq', ({ p, s, t, victim, offer, meet, reply }) => {
    const rock = wave(phase(t, .18, .844), 1.52)
    if (victim) {
      const hush = accent(t, .373, .469, .541)
      const sleep = ramp(t, .405, .577)
      const sway = wave(phase(t, .489, .701), 1.09)
      face(p, sleep)
      both(p, offer, .194, .263, .082, -.756, 'open')
      hand(p, s, sleep, .027, .231, .092, -.037, 'open')
      hand(p, opposite(s), sleep, -.401, .198, .196, .416, 'open')
      p.headPitch -= .35 * offer
      p.headRoll -= s * .439 * sleep
      p.roll -= s * (.742 + .118 * sway) * sleep
      p.stretch += .137 * offer - .223 * hush
      p.lift += .095 * sleep * (1 + sway)
      blink(p, sleep)
      emote(p, 'smug', offer)
      emote(p, 'smile', sleep)
      retire(p, t, .557, .74, .417 * s)
    } else {
      const cradle = beat(t, .113, .222, .736, .882)
      const quiet = beat(t, .346, .431, .533, .618)
      hand(p, opposite(s), cradle, -.082 - .047 * quiet, .034 + .035 * rock, .207, -1.306, 'open')
      hand(p, s, cradle * (1 - quiet), -.095, .046 - .063 * rock, .196, -1.309, 'open')
      hand(p, s, quiet, -.244, .197, .203, -.058, 'point')
      p.roll += s * .123 * rock * cradle
      p.headPitch += .32 * (offer + reply)
      p.headYaw -= s * .389 * (offer + reply)
      emote(p, 'smile', cradle)
      emote(p, 'angry', meet)
    }
  }),
}
