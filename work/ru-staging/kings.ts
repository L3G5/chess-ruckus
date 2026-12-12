import { retire } from '../choreography/duet'
import { accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, skips, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

export const kings: Row = {
  p: act('kp', ({ p, s, t, victim, offer, meet, reply }) => {
    const climb = ramp(t, .203, .312) + ramp(t, .327, .453)
    if (victim) {
      const up = beat(t, .08, .177, .399, .506)
      const one = accent(t, .176, .26, .341)
      const two = accent(t, .308, .37, .451)
      const bed = ramp(t, .406, .576)
      const slide = ramp(t, .531, .698)
      face(p, bed)
      p.side += s * .172 * bed
      p.lift += .304 * climb + .071 * arc(t, .447, .58)
      hand(p, s, up, -.065, .082 + .339 * (1 - one), .217, -.14)
      hand(p, opposite(s), up, -.065, .097 + .332 * (1 - two), .18, -.134)
      both(p, bed, .024, .226, -.239, -.52, 'open')
      p.headPitch -= .37 * up
      p.stretch += .123 * (one + two) - .115 * slide
      p.roll += s * (.167 * (one - two) - 1.492 * bed)
      p.headRoll += s * .209 * bed
      blink(p, bed)
      emote(p, 'smile', up + bed)
      retire(p, t, .538, .694, .432 * s)
    } else {
      const spread = beat(t, .546, .696, .802, .953)
      hand(p, s, offer + meet, .023, .318, .124, -.248, 'point')
      hand(p, opposite(s), meet, -.081, .053, .132, -1.246, 'open')
      p.pitch -= .153 * meet
      p.headPitch -= .26 * climb * (1 - reply) * (offer + meet)
      both(p, spread, .158, .13, -.082, -1.319, 'open')
      p.stretch -= .229 * spread
      p.pitch -= .157 * spread
      blink(p, reply)
      emote(p, 'smug', offer + spread)
    }
  }),
  n: act('kn', ({ p, s, t, victim, offer, meet, reply }) => {
    face(p, beat(t, .018, .088, .189, .311))
    const bronze = beat(t, .115, .27, .422, .536)
    const bird = accent(t, .422, .469, .535)
    if (victim) {
      const duck = ramp(t, .469, .548)
      const delay = phase(t, .513, .726)
      const gallop = skips(delay, 2)
      face(p, ramp(t, .272, .417))
      p.pitch -= .361 * bronze
      p.headPitch += .273 * bronze - .57 * bird
      p.lift += .189 * bronze + .115 * gallop
      p.stretch += .118 * bronze - .351 * duck + .129 * gallop
      p.yaw -= s * 1.543 * duck
      p.pitch += .295 * duck
      p.headRoll += s * .286 * bird
      hand(p, s, bronze, .029, .232, .118, -.294)
      hand(p, opposite(s), bronze, .047, .117, .204, -.682)
      both(p, duck, .063, .094, -.151, -1.134, 'open')
      emote(p, 'smug', bronze)
      emote(p, 'scared', bird + duck)
      retire(p, t, .533, .711, -.708 * s)
    } else {
      const protect = beat(t, .466, .574, .751, .911)
      both(p, bronze, -.059, .276, .173, -.306, 'point')
      p.headRoll += s * .214 * offer
      p.headPitch -= .22 * meet
      p.pitch -= .129 * bronze
      p.headYaw += s * .621 * reply
      both(p, protect, -.016, .485, .037, -.419, 'open', .182)
      p.stretch -= .271 * protect
      p.roll += s * .219 * protect
      blink(p, bird)
      emote(p, 'smile', bronze)
      emote(p, 'scared', protect)
    }
  }),
  b: act('kb', ({ p, s, t, victim, offer, meet, reply }) => {
    const tune = beat(t, .092, .212, .439, .567)
    const angle = accent(t, .129, .222, .301) - accent(t, .3, .371, .439)
    if (victim) {
      const fritz = beat(t, .457, .507, .617, .69)
      const snow = fritz * wave(phase(t, .454, .678), 3.47)
      const dot = ramp(t, .562, .659)
      p.aim *= 1 - tune
      both(p, tune + fritz, .049, .387, .047, -.31, 'point')
      p.roll += s * (.264 * angle + .105 * snow)
      p.stretch += .114 * tune + .192 * snow - .164 * dot
      p.headYaw += s * .408 * snow
      p.side += s * .097 * snow
      p.lift += .372 * dot
      blink(p, fritz)
      emote(p, 'smile', meet)
      p.scale *= 1 - ramp(t, .553, .667)
    } else {
      const tap = accent(t, .522, .597, .668) + accent(t, .674, .749, .816)
      both(p, tune, .073, .317, .068, -.396, 'point')
      p.left.x += .138 * angle
      p.right.x += .138 * angle
      p.pitch -= .229 * tune
      p.headRoll -= s * .349 * angle
      p.headYaw += s * .277 * offer
      hand(p, s, tap, -.092, .122, .308, -.179)
      hand(p, opposite(s), reply, .054, .071, .107, -1.23, 'open')
      p.pitch += .134 * tap
      emote(p, 'smile', meet)
      emote(p, 'angry', reply)
    }
  }),
  r: act('kr', ({ p, s, t, victim, offer, meet, reply }) => {
    const first = accent(t, .211, .316, .382)
    const yank = accent(t, .384, .481, .581)
    const pull = .66 * first + yank
    face(p, meet)
    if (victim) {
      const root = beat(t, .077, .194, .417, .481)
      const fly = ramp(t, .461, .64)
      p.stretch -= .241 * root - .364 * pull
      p.lift += .824 * arc(t, .458, .756)
      p.roll += s * (.157 * first - .887 * fly)
      p.headPitch += .361 * fly
      both(p, root, -.018, .027, -.112, -.608)
      both(p, fly, .168, .127, .002, -1.191, 'open')
      emote(p, 'angry', root)
      emote(p, 'shock', fly)
      retire(p, t, .515, .707, .635 * s)
    } else {
      const hold = beat(t, .104, .197, .443, .532)
      const recoil = accent(t, .466, .555, .684)
      both(p, hold, -.141, .044, .304 - .097 * pull, -.219)
      both(p, recoil, .087, .182, .029, -.754, 'open')
      both(p, reply, .162, .153, .052, -.22, 'open')
      p.pitch += .121 * hold - .326 * pull - .347 * recoil
      p.headPitch -= .489 * reply
      p.stretch -= .166 * offer - .157 * recoil
      p.roll += s * .248 * recoil
      p.aim *= 1 - reply
      blink(p, yank)
      emote(p, 'angry', hold)
      emote(p, 'oops', recoil)
      emote(p, 'smile', reply)
    }
  }),
  q: act('kq', ({ p, s, t, victim, offer, meet, reply }) => {
    const spring = arc(t, .419, .591)
    if (victim) {
      const bed = ramp(t, .23, .406)
      const down = accent(t, .332, .423, .482)
      const lean = ramp(t, .522, .587) + ramp(t, .589, .663)
      face(p, bed)
      p.lift += .238 * bed + .393 * spring
      p.side += s * .233 * lean
      p.stretch += -.278 * down + .176 * spring
      p.roll -= s * (.19 * spring + .412 * lean)
      p.headRoll += s * .244 * lean
      p.headPitch += .332 * down
      both(p, offer, -.13, .067, .154, -.646)
      both(p, bed, .049, -.046, -.048, -.722)
      both(p, lean * .5, .124, .281, .083, -.392, 'open')
      blink(p, down)
      emote(p, 'smug', offer)
      emote(p, 'angry', meet)
      emote(p, 'scared', lean)
      retire(p, t, .535, .709)
    } else {
      const pea = beat(t, .118, .191, .311, .422)
      const place = accent(t, .293, .397, .491)
      const hide = beat(t, .559, .631, .81, .881)
      hand(p, s, pea + hide, -.099, .164, .188, -.717)
      hand(p, s, place, -.103, -.039, .272, -1.156, 'open')
      hand(p, opposite(s), spring, .031, .312, .045, -.463, 'open')
      p.headPitch += .281 * pea - .502 * spring + .233 * hide
      p.stretch -= .196 * place
      p.pitch -= .221 * spring
      p.headYaw += s * .568 * hide
      p.yaw += s * .444 * reply
      emote(p, 'smile', pea)
      emote(p, 'shock', spring)
      emote(p, 'oops', hide)
    }
  }),
}
