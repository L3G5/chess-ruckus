import { retire } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

export const bishops: Row = {
  p: act('bp', ({ p, s, t, victim, offer, meet, reply }) => {
    const crack = accent(t, .359, .465, .508)
    const flick = beat(t, .451, .505, .538, .631)
    if (victim) {
      const shell = ramp(t, .453, .506)
      face(p, meet + (1 - meet) * shell)
      both(p, offer + crack, -.153, .136, .167, -.476)
      both(p, shell, .085, .182, .013, -1.158, 'open')
      p.stretch += .127 * offer - .293 * crack + .157 * shell
      p.roll -= s * (4.89 * ramp(t, .48, .696) - .213 * crack)
      p.lift += .31 * arc(t, .475, .663) + .041 * shell
      p.headRoll += s * .217 * offer
      emote(p, 'smile', offer)
      emote(p, 'shock', shell)
      retire(p, t, .503, .682, .733 * s)
    } else {
      const seed = beat(t, .11, .237, .407, .506)
      const another = beat(t, .554, .708, .766, .923)
      hand(p, s, seed + another, -.169, .215, .184, -.207)
      hand(p, opposite(s), seed + reply, -.088, -.015, .14, -1.313, 'open')
      hand(p, s, flick, .138, .255, .175, -.949, 'point', .299)
      p.roll -= s * .22 * flick
      p.headYaw += s * (.355 * seed + .708 * flick - .325 * another)
      p.headPitch += .201 * seed + .249 * crack + .286 * another
      blink(p, crack)
      emote(p, 'smug', seed + flick + another)
    }
  }),
  n: act('bn', ({ p, s, t, victim, offer, meet, reply }) => {
    const peek = beat(t, .137, .29, .341, .461)
    const pop = accent(t, .413, .481, .538)
    if (victim) {
      const button = beat(t, .062, .211, .399, .478)
      const dive = ramp(t, .486, .657)
      face(p, ramp(t, .349, .496))
      p.stretch -= .307 * button - .224 * pop
      p.headPitch += .26 * button
      p.pitch += 2.61 * dive
      p.yaw += s * 1.282 * ramp(t, .417, .53)
      p.lift += .257 * arc(t, .423, .613) + .073 * dive
      both(p, button + dive, -.053, .061, -.137, -.452)
      both(p, pop, .177, .226, .058, -.908, 'open')
      blink(p, button + dive)
      emote(p, 'smug', button)
      emote(p, 'shock', pop)
      retire(p, t, .503, .69, -.458 * s)
    } else {
      const basket = beat(t, .319, .45, .545, .659)
      const stuff = accent(t, .56, .646, .763)
      hand(p, s, peek, .094, .012, .193, -.876, 'open')
      both(p, basket, -.093, .054, .244, -.882)
      hand(p, s, stuff, -.084, -.074, .263, -1.354, 'open')
      p.stretch -= .23 * peek + .12 * stuff
      p.roll -= s * (.306 * peek - .217 * stuff)
      p.headRoll += s * .419 * peek
      p.headPitch += -.286 * peek + .379 * reply
      p.headYaw += s * .891 * accent(t, .291, .392, .455)
      p.pitch -= .179 * meet + .269 * peek
      emote(p, 'oops', offer)
      emote(p, 'smug', basket + reply)
    }
  }),
  b: act('bb', ({ p, s, t, victim, offer, meet, reply }) => {
    const line = beat(t, .127, .293, .538, .673)
    const whisper = beat(t, .276, .379, .451, .532)
    face(p, line)
    if (victim) {
      const pull = ramp(t, .48, .664)
      const listen = ramp(t, .143, .31)
      hand(p, s, listen, .084 + .153 * pull, .307, .048, -.249)
      hand(p, opposite(s), offer, -.01, .25, .083, -.67, 'open')
      hand(p, opposite(s), pull, .168, -.032, -.031, -1.286, 'open')
      p.headRoll -= s * (.396 * whisper + .512 * pull)
      p.yaw -= s * .386 * whisper
      p.roll -= s * .978 * pull
      p.stretch += .274 * pull
      p.lift += .102 * arc(t, .516, .701)
      emote(p, 'smile', listen)
      emote(p, 'scared', pull)
      retire(p, t, .533, .713, .568 * s)
    } else {
      hand(p, s, line, -.17, .193, .198, -.15)
      hand(p, opposite(s), whisper, .092, .252, .149, -.275, 'open')
      hand(p, s, reply, .028, .352, .103, -.596)
      hand(p, opposite(s), reply, .083, .037, .131, -1.229, 'open')
      p.stretch += .139 * offer - .131 * meet
      p.headPitch += .18 * whisper
      p.headRoll -= s * .345 * reply
      p.roll += s * .197 * reply
      emote(p, 'smug', whisper)
      emote(p, 'oops', reply)
    }
  }),
  r: act('br', ({ p, s, t, victim, offer, meet, reply }) => {
    const one = accent(t, .236, .321, .399)
    const two = accent(t, .393, .48, .557)
    if (victim) {
      const party = beat(t, .051, .182, .385, .471)
      const step = ramp(t, .495, .541) + ramp(t, .556, .608) + ramp(t, .62, .667)
      const finger = ramp(t, .444, .527)
      const swing = wave(phase(t, .135, .433), 1.53)
      const quiet = wave(phase(t, .485, .699), 1.5)
      both(p, party, .064, .339, .015, -.342)
      p.left.y += .112 * party * swing
      p.right.y -= .112 * party * swing
      hand(p, s, finger, .061, .256, .107, -.26 + .641 * quiet, 'point')
      p.roll += s * (.217 * party * swing - .095 * quiet)
      p.headPitch += .412 * finger
      p.lift += .121 * one + .16 * step
      p.stretch -= .228 * two
      emote(p, 'smile', party)
      emote(p, 'oops', finger)
      retire(p, t, .555, .721, -.576 * s)
    } else {
      const mop = beat(t, .099, .189, .564, .665)
      const rap = .823 * one + two
      hand(p, s, mop, .084, -.022 + .402 * rap, .183, -.114)
      hand(p, opposite(s), mop, -.075, .086, .142, -.749)
      hand(p, opposite(s), reply, .009, .302, .063, -.351, 'open')
      p.stretch += -.141 * offer + .178 * rap
      p.headPitch -= .41 * (mop + .49 * reply)
      p.roll -= s * (.147 * meet - .213 * reply)
      p.headRoll += s * .378 * reply
      emote(p, 'angry', mop)
      emote(p, 'smile', reply)
    }
  }),
  q: act('bq', ({ p, s, t, victim, offer, reply }) => {
    const tune = accent(t, .261, .393, .45) + accent(t, .448, .502, .572)
    if (victim) {
      const staticBurst = ramp(t, .379, .44) + ramp(t, .492, .551) + ramp(t, .604, .672)
      const repeat = accent(t, .346, .408, .456) + accent(t, .457, .518, .566) + accent(t, .567, .628, .677)
      const sing = ramp(t, .129, .243)
      hand(p, s, sing, .084, .29 - .247 * repeat, .142, -.644, 'open')
      hand(p, opposite(s), sing, -.125, .075 + .182 * repeat, .137, -.36)
      p.side += s * .205 * staticBurst
      p.headPitch -= .389 * (sing - repeat)
      p.stretch += .139 * offer - .247 * repeat
      p.yaw += .579 * s * repeat
      p.roll -= s * .179 * repeat
      blink(p, repeat)
      emote(p, 'smug', sing)
      emote(p, 'shock', repeat)
      retire(p, t, .56, .704)
    } else {
      const radio = beat(t, .143, .281, .71, .842)
      hand(p, opposite(s), radio, -.104, .063 + .156 * reply, .203, -.132)
      hand(p, s, radio, -.224, .108 + .136 * reply, .214, -.126 - .47 * Math.PI * tune)
      p.roll -= s * .139 * tune
      p.headPitch += .249 * (radio - reply)
      p.headYaw -= s * .512 * offer
      p.yaw -= s * .355 * reply
      p.headRoll += s * .467 * reply
      emote(p, 'angry', tune)
      emote(p, 'smile', reply)
    }
  }),
}
