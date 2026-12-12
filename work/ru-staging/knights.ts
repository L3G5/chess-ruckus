import { retire } from '../choreography/duet'
import type { MoveSpec, Pose } from '../choreography/model'
import { TAU, accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, skips, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

/** Open both hands to the audience while the knight looks at the partner.
 * Resolve this after the camera chooses its side. A sine keeps the head turn
 * continuous when the move points directly away from a rotating board. */
export function presentInstrument(spec:MoveSpec, t:number, pose:Pose, bearing:number) {
  if(!spec.interlude || spec.role!=='n' || spec.reduced || spec.special || spec.cheeky) return
  const chest=spec.captured==='q'?.18:spec.captured==='n'?.16:spec.captured==='r'?.26:0
  if(!chest) return
  const front=beat(t,.02,.18,.72,.91)
  if(!front) return
  const turn=pose.aim*Math.sin(bearing)*Math.PI/2
  return {
    pose:{...pose,aim:front,headYaw:pose.headYaw+turn*(1-chest)*.56},
    bearing:turn*chest,
  }
}

export const knights: Row = {
  p: act('np', ({ p, s, t, victim, offer, reply }) => {
    const toss = accent(t, .225, .34, .459)
    const hit = accent(t, .468, .507, .567)
    if (victim) {
      const plate = ramp(t, .163, .339)
      const sail = ramp(t, .517, .733)
      both(p, plate, -.146, .122, .231, -1.37, 'open')
      p.headPitch -= .491 * toss
      p.stretch += .219 * toss - .39 * hit
      p.lift += .109 * arc(t, .359, .492) + .278 * arc(t, .509, .731)
      p.yaw += s * TAU * .853 * sail
      p.side -= s * .208 * arc(t, .522, .69)
      p.roll += s * .329 * arc(t, .516, .711)
      blink(p, hit + sail)
      emote(p, 'smile', toss)
      emote(p, 'oops', hit + sail)
      retire(p, t, .547, .718, .589 * s)
    } else {
      const pan = beat(t, .098, .183, .711, .814)
      const under = beat(t, .515, .648, .727, .815)
      hand(p, s, pan, .043 + .15 * under, .311 * toss + .394 * under, .232, -.49 - .674 * toss)
      hand(p, opposite(s), toss, .117, -.084, -.08, -1.24, 'open')
      hand(p, opposite(s), reply, -.13, .158, .124, -.33, 'point')
      p.pitch += -.154 * toss + .132 * hit
      p.headPitch += -.503 * toss + .182 * hit - .34 * under
      p.headYaw += s * (.651 * under + .169 * offer)
      p.roll += s * .311 * under
      p.headRoll += s * .413 * under
      emote(p, 'smug', toss)
      emote(p, 'shock', hit)
      emote(p, 'oops', under)
    }
  }),
  n: act('nn', ({ p, s, t, victim, reply }) => {
    const one = accent(t, .22, .316, .391)
    const two = accent(t, .407, .49, .552)
    const three = accent(t, .64, .735, .832)
    if (victim) {
      const hips = ramp(t, .428, .534)
      const dance = phase(t, .466, .709)
      const bounce = skips(dance, 3)
      const swing = wave(dance, 1.5)
      const answer = accent(t, .274, .367, .43)
      both(p, answer, -.05, .175, .236, -.821, 'open')
      both(p, hips, -.012 + .053 * bounce, -.063, -.119, -.571, 'fist')
      p.pitch -= .219 * hips
      p.headPitch -= .27 * answer
      p.roll += s * (.194 * one - .156 * two + .233 * swing)
      p.headRoll += s * (.358 * swing - .299 * one)
      p.yaw -= s * .99 * hips
      p.lift += .126 * hips * bounce
      p.stretch -= hips * .127 * (1 - bounce)
      emote(p, 'smile', one + answer)
      emote(p, 'smug', hips)
      retire(p, t, .547, .707, -.76 * s)
    } else {
      const ready = beat(t, .104, .229, .767, .864)
      const click = one + two + three
      both(p, ready, .034 - .204 * click, .104 + .058 * click, .272, -.143 - .539 * click)
      p.roll += s * (.217 * one - .17 * two + .143 * three)
      p.headPitch += .232 * click
      p.stretch -= .098 * click
      p.aim *= 1 - reply
      blink(p, three)
      emote(p, 'smile', ready)
      emote(p, 'smug', three)
    }
  }),
  b: act('nb', ({ p, s, t, victim, offer, meet, reply }) => {
    const waft = accent(t, .217, .333, .413) + accent(t, .414, .495, .578)
    if (victim) {
      const steam = ramp(t, .437, .577)
      const melt = ramp(t, .5, .665)
      both(p, offer, .066, .074, .061, -1.104, 'open')
      both(p, steam, .145, -.018, .067, -1.491, 'open')
      p.headPitch -= .314 * offer
      p.headRoll += s * .412 * waft
      p.pitch -= .131 * waft
      p.stretch += .17 * offer - .55 * melt
      blink(p, offer + steam)
      emote(p, 'smile', offer + meet)
      emote(p, 'oops', steam)
      retire(p, t, .537, .718)
    } else {
      const bunch = beat(t, .106, .185, .755, .857)
      const own = beat(t, .568, .68, .754, .855)
      face(p, meet)
      hand(p, s, bunch, .12 - .15 * waft, .326 - .45 * waft, .142 + .113 * waft, .046 - 1.73 * waft - .651 * own)
      hand(p, opposite(s), waft, .118, .283, -.052, -.713, 'open')
      p.roll -= s * (.183 * waft + .229 * own)
      p.pitch += .193 * waft - .245 * own
      p.headPitch += .251 * waft - .51 * reply
      p.headYaw += s * .483 * own
      blink(p, own)
      emote(p, 'smug', bunch)
      emote(p, 'smile', own)
    }
  }),
  r: act('nr', ({ p, s, t, victim, offer, reply }) => {
    if (victim) {
      const run = phase(t, .337, .706)
      const piston = wave(run * run, 2.68)
      const steam = ramp(t, .291, .462)
      const go = ramp(t, .405, .579)
      face(p, go)
      p.yaw += s * 1.571 * go
      p.pitch += .207 * go
      p.stretch += steam * .144 * piston
      p.headPitch += .234 * steam * piston
      p.side += s * .095 * arc(t, .429, .634)
      hand(p, s, steam, .066, .112 + .128 * piston, .087 + .16 * piston, -.414)
      hand(p, opposite(s), steam, .066, .112 - .128 * piston, .087 - .16 * piston, -.414)
      emote(p, 'angry', steam)
      retire(p, t, .487, .692, .715 * s)
    } else {
      const tea = beat(t, .136, .243, .742, .859)
      const mix = phase(t, .212, .584)
      const later = phase(t, .639, .792)
      const stir = wave(mix, 3) + wave(later)
      const swirl = wave(mix, 3, .25) + wave(later, 1, .25) - 1
      const clink = accent(t, .18, .265, .33) + accent(t, .342, .391, .451) + accent(t, .454, .486, .529)
      hand(p, opposite(s), tea, -.168, .052, .278, -.13)
      hand(p, s, tea, -.342 + .055 * stir, .321 - .068 * clink, .272 + .057 * swirl, .114 - .223 * stir)
      p.pitch -= .127 * tea
      p.headPitch += .252 * tea - .454 * reply
      p.headYaw += s * (.327 * offer - .757 * reply)
      p.yaw -= s * .352 * reply
      emote(p, 'smile', tea)
      emote(p, 'shock', reply)
    }
  }),
  q: act('nq', ({ p, s, t, victim, offer, reply }) => {
    if (victim) {
      const ballet = beat(t, .122, .276, .361, .484)
      const neck = ramp(t, .355, .486)
      const glide = ramp(t, .407, .615)
      const flap = wave(phase(t, .405, .674), 1.83)
      face(p, glide)
      both(p, ballet, -.063, .63, .074, .658, 'open')
      both(p, neck, .178, .159 + .142 * flap, -.042, -1.48 + .52 * flap, 'open')
      p.yaw -= s * 1.307 * glide
      p.pitch += .135 * neck
      p.stretch += .197 * neck
      p.roll -= s * (.153 * ballet + .078 * neck * flap)
      p.headPitch -= .326 * neck
      p.headYaw += s * .494 * neck
      p.lift += .081 * neck * (1 + flap)
      emote(p, 'smug', ballet)
      emote(p, 'oops', neck)
      retire(p, t, .527, .714, -.685 * s)
    } else {
      const concertina = beat(t, .117, .245, .779, .889)
      const chord = accent(t, .26, .379, .443) + accent(t, .443, .497, .629)
      both(p, concertina, .109 - .247 * chord + .099 * reply, .089, .303, -.276)
      p.left.y += s * concertina * (.116 * offer + .081 * chord - .124 * reply)
      p.right.y -= s * concertina * (.116 * offer + .081 * chord - .124 * reply)
      p.headRoll += s * .284 * chord
      p.roll -= s * .239 * reply
      p.headPitch -= .447 * reply
      p.aim *= 1 - reply
      blink(p, reply)
      emote(p, 'smile', concertina)
    }
  }),
}
