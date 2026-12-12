import { retire } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

export const pawns: Row = {
  // First in line slips out for just a moment. Two palms close on the vacancy.
  p: act('pp', ({ p, s, t, victim, offer, meet, reply }) => {
    const sideways = beat(t, .116, .288, .566, .823)
    const shuffle = arc(t, .184, .322) - arc(t, .329, .472)
    p.yaw += s * (.97 * sideways + .137 * shuffle)
    p.headYaw -= s * (.65 * sideways + .36 * shuffle)
    p.roll += s * .177 * shuffle
    p.stretch -= .12 * Math.abs(shuffle)
    if (victim) {
      const leave = ramp(t, .43, .662)
      hand(p, s, offer, .067, .291, .056, -.27, 'open')
      hand(p, opposite(s), meet, .17, .118, .083, -.455, 'point')
      p.headYaw -= s * .55 * leave
      p.lift += .09 * arc(t, .444, .553) + .085 * arc(t, .555, .667)
      p.roll += s * .34 * leave
      both(p, leave, -.112, .099, .12, -.82, 'open')
      emote(p, 'smile', offer)
      emote(p, 'oops', leave)
      retire(p, t, .559, .743, -.727 * s)
    } else {
      const grab = beat(t, .526, .689, .784, .949)
      both(p, sideways, .083, .069, .085, -.568, 'open')
      both(p, grab, -.206, .114, .151, -.17, 'fist', .18)
      p.headPitch += .313 * grab
      p.yaw -= s * .57 * grab
      p.stretch += .22 * meet - .21 * grab
      p.aim *= 1 - reply
      emote(p, 'smile', offer)
      emote(p, 'smug', grab)
    }
  }),
  n: act('pn', ({ p, s, t, victim, offer, reply }) => {
    const cap = beat(t, .152, .354, .405, .512)
    const tug = accent(t, .39, .496, .61)
    both(p, cap, .033, victim ? .432 : .311, .016, -.07, 'fist')
    p.headPitch += .138 * cap
    p.stretch += .187 * cap - .24 * tug
    if (victim) {
      const blind = ramp(t, .45, .517)
      const grope = blind * wave(phase(t, .481, .716), 1.43)
      blink(p, blind)
      both(p, tug, .102, .167, .011, -.371)
      both(p, blind, -.057, .096, .212, -.686, 'open')
      hand(p, s, grope, .011, .142, .092, -.731)
      hand(p, opposite(s), -grope, .011, .142, .092, -.731)
      p.pitch -= .27 * blind
      p.headYaw += s * .563 * grope
      p.yaw += s * (1.02 * ramp(t, .482, .681) - .3 * grope)
      p.roll -= s * .19 * grope
      p.side += s * .136 * arc(t, .457, .609)
      emote(p, 'smile', cap)
      emote(p, 'oops', blind)
      retire(p, t, .558, .729, -.632 * s)
    } else {
      const waveBack = wave(phase(t, .534, .854), 1.81)
      both(p, tug, .105, -.025, .172, -.87, 'fist')
      p.headPitch -= .34 * offer
      p.headYaw += s * .86 * reply
      p.roll += s * .314 * reply
      hand(p, s, reply, .164, .284 + .09 * waveBack, .056, -.24 + .61 * waveBack, 'open')
      hand(p, opposite(s), reply, .117, .035, .119, -.69, 'point')
      emote(p, 'angry', tug)
      emote(p, 'shock', reply)
    }
  }),
  b: act('pb', ({ p, s, t, victim, reply }) => {
    const pinch = beat(t, .11, .258, .332, .44)
    const show = beat(t, .228, .34, .493, .61)
    if (victim) {
      const ears = ramp(t, .315, .494)
      const drift = ramp(t, .481, .738)
      const flap = ears * wave(phase(t, .439, .683), 1.7)
      both(p, pinch, -.191, .096, .185, -.24, 'point')
      both(p, ears, .195, .322 + .17 * flap, .049, -.782 + .597 * flap, 'open', .44)
      p.stretch += -.137 * pinch + .217 * ears
      p.pitch -= .193 * ears
      p.roll += s * (.118 * flap + .651 * drift)
      p.headRoll -= s * .73 * drift
      p.lift += .97 * drift + .089 * arc(t, .492, .609)
      emote(p, 'smug', pinch)
      emote(p, 'shock', ears)
      retire(p, t, .559, .731, .535 * s)
    } else {
      const present = beat(t, .102, .224, .487, .612)
      const shoo = beat(t, .513, .618, .683, .809)
      hand(p, s, present, -.143, .111, .226, -1.17, 'open')
      hand(p, opposite(s), show, -.171, .221, .192, -.604, 'point')
      hand(p, s, shoo, .152, .28, .137, -1.28, 'open', .264)
      p.headYaw += s * (.47 * present + .325 * shoo)
      p.headPitch += .322 * show - .644 * reply
      p.pitch -= .235 * reply
      blink(p, accent(t, .537, .589, .646))
      emote(p, 'smile', present)
      emote(p, 'oops', reply)
    }
  }),
  r: act('pr', ({ p, s, t, victim, offer, reply }) => {
    const first = accent(t, .223, .318, .392)
    const second = accent(t, .39, .488, .585)
    const brush = .76 * first + second
    if (victim) {
      const up = arc(t, .244, .416)
      const swept = ramp(t, .463, .584)
      const tip = ramp(t, .555, .707)
      face(p, swept)
      p.stretch += .111 * up - .175 * accent(t, .382, .423, .49)
      p.lift += .195 * up + .314 * arc(t, .447, .658) + .026 * tip
      p.yaw += s * 1.28 * swept
      p.pitch -= 1.31 * tip
      p.headPitch += .334 * first - .29 * swept
      p.roll -= s * .159 * up
      both(p, first, -.068, .011, -.119, -.47)
      both(p, swept, .142, .196, .086, -.932, 'open')
      emote(p, 'smug', up)
      emote(p, 'shock', swept)
      retire(p, t, .524, .728, -.68 * s)
    } else {
      const grip = beat(t, .104, .191, .559, .688)
      const dust = beat(t, .599, .729, .811, .944)
      face(p, grip)
      hand(p, s, grip, .093 - .43 * brush, -.011, .161, .235 - 1.62 * brush)
      hand(p, opposite(s), grip, .018, .032, -.108, -.566)
      hand(p, opposite(s), dust, -.161, .194, .183, -.287, 'open')
      p.yaw -= s * (.29 * grip - .635 * brush)
      p.stretch -= .144 * brush
      p.headPitch += .326 * offer + .23 * dust
      p.headYaw -= s * (.619 * dust + .281 * brush)
      p.roll -= s * (.131 * brush + .24 * reply)
      emote(p, 'angry', grip)
      emote(p, 'smug', reply)
    }
  }),
  q: act('pq', ({ p, s, t, victim, offer, meet, reply }) => {
    const offerUp = beat(t, .25, .423, .471, .595)
    face(p, meet)
    if (victim) {
      const take = ramp(t, .312, .458)
      const catchIt = accent(t, .443, .512, .612)
      const pass = ramp(t, .507, .651)
      hand(p, s, offer, .123, .332, .094, -.811, 'open')
      both(p, take, -.056, .097 + .16 * pass - .162 * catchIt, .253, -1.27, 'open')
      p.stretch += .104 * offer - .355 * catchIt
      p.headPitch += .341 * catchIt
      p.headYaw += s * .818 * accent(t, .452, .536, .677)
      p.yaw += s * 1.607 * pass
      p.roll -= s * .226 * catchIt
      p.pitch += .492 * pass
      emote(p, 'smug', offer)
      emote(p, 'scared', catchIt + pass)
      retire(p, t, .566, .747, .695 * s)
    } else {
      const second = beat(t, .557, .642, .81, .919)
      const heave = beat(t, .112, .212, .482, .58)
      both(p, heave + second, -.059, .035 + .14 * offerUp + .064 * second, .198 + .089 * offerUp, -1.24, 'open')
      p.stretch += -.195 * offer + .173 * offerUp - .185 * accent(t, .519, .614, .714)
      p.pitch -= .211 * offer + .125 * second
      p.headPitch += .19 * offer - .339 * offerUp - .29 * second
      p.left.y -= .053 * second
      p.right.y -= .053 * second
      p.aim *= (1 - reply) * (1 - ramp(t,.54,.636))
      p.headRoll += s * .212 * second
      emote(p, 'angry', offer)
      emote(p, 'smile', offerUp)
      emote(p, 'smug', second)
    }
  }),
}
