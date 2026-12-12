import { retire } from '../choreography/duet'
import { TAU, accent, arc, beat, blink, both, emote, hand, opposite, phase, ramp, wave } from '../choreography/motion'
import { act, face, type Row } from './stage'

export const queens: Row = {
  p: act('qp', ({ p, s, t, victim, offer, meet, reply }) => {
    const coats = ramp(t, .23, .286) + ramp(t, .37, .42) + ramp(t, .454, .51)
    if (victim) {
      const ready = ramp(t, .097, .249)
      const waddle = ramp(t, .473, .572)
      const step = wave(phase(t, .473, .698), 1.87)
      both(p, ready, -.12 + .064 * coats, .173 - .066 * coats, .243, -1.22, 'open')
      p.pitch -= .074 * coats
      p.headPitch -= .149 * coats
      p.roll += s * .241 * step
      p.yaw += s * waddle * (1.146 + .229 * step)
      p.stretch += .087 * offer - .108 * coats
      p.lift += .084 * waddle * Math.abs(step)
      emote(p, 'smile', offer)
      emote(p, 'scared', waddle)
      retire(p, t, .566, .738, .674 * s)
    } else {
      const ticket = beat(t, .106, .224, .417, .519)
      const dust = accent(t, .559, .663, .753) + .71 * accent(t, .755, .806, .876)
      hand(p, s, ticket, -.044, .114, .247, -.685)
      hand(p, opposite(s), meet, .122, .291, .069, -1.16, 'open')
      hand(p, s, reply, .043, .116, .129, -.66)
      hand(p, opposite(s), dust, -.413, .137, .274, -.472, 'open')
      p.headYaw += s * .53 * reply
      p.headPitch += .22 * meet + .314 * reply
      p.stretch -= .117 * dust
      p.roll += s * .141 * offer
      emote(p, 'smile', offer)
      emote(p, 'smug', reply)
    }
  }),
  n: act('qn', ({ p, s, t, victim, reply }) => {
    face(p, beat(t, .018, .088, .189, .311))
    const pull = accent(t, .214, .332, .453)
    if (victim) {
      const mount = ramp(t, .139, .296)
      const ride = phase(t, .281, .714)
      const theta = TAU * (ride * ride * .67 + .94 * ride)
      const bob = .5 - .5 * Math.cos(theta * 1.57)
      hand(p, s, mount, -.052, .19, .172, -.063)
      hand(p, opposite(s), mount, .184, .237, -.021, -.513, 'open')
      face(p, mount)
      p.pitch -= .238 * mount
      p.headPitch += .231 * bob
      p.yaw += s * theta
      p.lift += .268 * bob
      p.side += s * .183 * Math.sin(theta)
      p.headRoll -= s * .139 * mount
      emote(p, 'smug', mount)
      retire(p, t, .555, .713)
    } else {
      const switchOn = beat(t, .096, .208, .416, .557)
      hand(p, s, switchOn, .086, .361 - .407 * pull, .162, -.117 - 1.251 * pull)
      hand(p, opposite(s), pull, .137, .195, .047, -1.033, 'open')
      hand(p, s, reply, .022, .347, .126, -.301, 'point')
      p.pitch -= .274 * pull
      p.headYaw += s * .584 * wave(phase(t, .287, .736), 1.5)
      p.roll -= s * .249 * reply
      p.aim *= 1 - reply
      emote(p, 'smug', pull)
      emote(p, 'smile', reply)
    }
  }),
  b: act('qb', ({ p, s, t, victim, offer, reply }) => {
    const up = beat(t, .131, .307, .378, .49)
    const encore = accent(t, .49, .573, .633)
    if (victim) {
      const floor = ramp(t, .373, .49)
      const finger = beat(t, .482, .56, .655, .725)
      both(p, up, -.133, .204, .173, -.157, 'open')
      hand(p, s, finger, -.053, .579, .113, -.237, 'point', .334)
      p.headPitch -= .388 * (up + encore)
      p.stretch += .216 * up - .521 * floor + .571 * encore
      p.lift += .135 * up + .082 * encore
      p.scale -= .214 * floor
      p.roll -= s * .171 * encore
      emote(p, 'smile', up + encore)
      blink(p, floor - encore)
      p.scale *= 1 - ramp(t, .62, .727)
    } else {
      const push = beat(t, .318, .488, .529, .598) + accent(t, .555, .64, .719)
      hand(p, s, up + push, -.042, .284 - .295 * push, .197, -1.257, 'open')
      hand(p, opposite(s), offer, .063, -.049, -.112, -.481)
      both(p, reply, .151, .312, .079, -.842, 'open')
      p.headPitch += .369 * push - .446 * reply
      p.pitch -= .174 * reply
      p.stretch += .133 * reply - .102 * push
      p.aim *= 1 - reply
      emote(p, 'angry', up + push)
      emote(p, 'smug', reply)
    }
  }),
  r: act('qr', ({ p, s, t, victim, offer, reply }) => {
    const first = accent(t, .241, .347, .42)
    const second = accent(t, .422, .494, .56)
    const cuckoo = first + second
    if (victim) {
      const retreat = ramp(t, .521, .637)
      const wing = ramp(t, .136, .258)
      face(p, wing)
      both(p, wing, .023, -.019, -.191, -.633)
      p.pitch += .231 * cuckoo - .438 * retreat
      p.headPitch -= .334 * cuckoo
      p.stretch += .236 * cuckoo - .171 * retreat
      p.roll += s * .134 * (first - second)
      p.lift += .088 * cuckoo + .233 * retreat
      p.headYaw -= s * .413 * retreat
      blink(p, retreat)
      emote(p, 'smile', cuckoo)
      retire(p, t, .522, .672)
    } else {
      hand(p, s, offer + first, -.082, .139, .094, -.46, 'point')
      hand(p, opposite(s), second, -.021, .332, .082, -.674, 'point')
      hand(p, s, reply, -.084, .284, .245, -1.183, 'open')
      p.headPitch -= .201 * first + .347 * second
      p.headYaw += s * .268 * (first - second)
      p.stretch += .158 * (first + second) - .183 * reply
      p.pitch += .273 * reply
      p.headRoll += s * .472 * reply
      emote(p, 'smug', offer + cuckoo)
      emote(p, 'oops', reply)
    }
  }),
  q: act('qq', ({ p, s, t, victim, offer, meet, reply }) => {
    const lid = beat(t, .213, .389, .572, .683)
    const twist = accent(t, .557, .656, .768)
    if (victim) {
      const fold = ramp(t, .173, .342)
      const first = ramp(t, .413, .466)
      const second = ramp(t, .522, .578)
      const pop = arc(t, .373, .508) + .71 * arc(t, .509, .62)
      p.aim *= 1 - fold
      p.scale = (1 - .365 * first - .307 * second) * (1 - ramp(t, .591, .684))
      p.lift += .147 * pop
      p.headRoll += s * (.208 * first - .436 * second)
      p.yaw += s * (.36 * first - .72 * second)
      p.stretch -= .139 * pop
      hand(p, s, fold, -.368, .136, .163, -1.161)
      hand(p, opposite(s), fold, -.339, .018, .171, -1.117)
      emote(p, 'smile', fold)
      emote(p, 'oops', first)
      emote(p, 'shock', second)
    } else {
      face(p, meet)
      const cradle = beat(t, .123, .226, .696, .844)
      both(p, cradle, -.022, .063 + .364 * lid, .193, -.514)
      p.roll += s * .173 * offer
      p.yaw += s * .632 * twist
      p.headYaw -= s * .673 * twist
      p.headPitch += .27 * (offer + reply)
      p.stretch += .116 * lid - .246 * twist
      emote(p, 'smile', lid)
      emote(p, 'smug', reply)
    }
  }),
}
