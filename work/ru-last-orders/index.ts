import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, clamp, emote, hand, opposite, phase, ramp, random } from '../choreography/motion'
import { across, arcAngle, gate, grip, handle, land, post, rail, reach, release, seat, step } from './marks'

export const lastOrders:Act = ['Last orders', ({ p, s, spec, t, victim }) => {
  const near = spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far = opposite(near)
  const plush = spec.style === 'festival'
  const wood = !spec.style || spec.style === 'court'
  const human = !wood && !plush
  const {height,stretch,turn,ride,loaded,kick} = gate(t)
  const flourish = random(spec.seed, 3)
  const settle = accent(t, .615, .651, .704)
  if (victim) {
    // The keeper stops service. A raised palm blocks the path. The
    // other hand is about to become a very unwilling carousel motor.
    const raise = ramp(t, .062, .165)
    const stern = beat(t, .113, .245, .382, .421)
    const halt = beat(t, .107, .249, .39, .439)
    const spin = beat(t, .421, .48, .588, .648)
    const dizzy = ramp(t, .602, .641)
    const squat = 1 + (stretch - 1) * (wood ? .68 : plush ? 1 : .73)
    const width = 1 / Math.sqrt(squat)
    const thumb = human ? handle / width : handle
    p.aim = ramp(t, .012, .18)
    p.yaw = near * turn
    p.stretch = stretch
    p.pitch = -.156 * settle
    p.roll = near * (.217 * settle - .206 * accent(t, .666, .693, .734))
    p.headYaw = near * (.185 * stern - .616 * spin - .208 * dizzy)
    p.headPitch = -.466 * stern - .158 * spin + .315 * loaded + .091 * dizzy
    p.headRoll = near * (.305 * spin - .591 * dizzy)
    p.lookY = .731 * stern + .422 * spin - .707 * dizzy
    p.lookX = near * (-.66 * spin + .883 * dizzy)
    hand(p, near, raise, across / width - (plush ? .30 : wood ? .307 : .31),
      height / squat - (plush ? .381 : .37), reach / width - thumb - (plush ? .097 : .1), -.234)
    hand(p, far, halt, -.053, .318, .356, -.156, 'open', .149)
    hand(p, far, spin, .024, -.046, -.224, -1.18, 'open')
    hand(p, far, accent(t, .39, .428, .462), .078, -.063, .026)
    hand(p, far, dizzy, .069, .295, .086, -.203, 'open')
    if (spec.photo) {
      hand(p, far, halt, .104, -.052, -.104)
      p.headYaw += .123 * near * dizzy
    }
    p.left.compact = p.right.compact = true
    blink(p, accent(t, step, .412, .438) + accent(t, .625, .645, .67))
    emote(p, 'angry', raise)
    emote(p, 'shock', ramp(t, step, .43))
    emote(p, 'oops', dizzy)
    retire(p, t, .649, land)
    return
  }

  // The knight jumps on the closed gate. Now he has a ride.
  const fly = phase(t, .065, step)
  const pad = grip + post + rail
  const hop = arc(t, .065, step)
  const approach = ramp(t, .146, step)
  const seatTurn = arcAngle * ride
  const forward = (reach + seat) * Math.cos(seatTurn) - across * Math.sin(seatTurn)
  const depth = across * Math.cos(seatTurn) + (reach + seat) * Math.sin(seatTurn)
  const leave = ramp(t, release, .685)
  const range = forward * approach * (1 - leave)
  const distance = Math.max(.1, spec.distance)
  p.advance = clamp(approach - Math.max(0,range) / distance)
  p.forward = -Math.min(0,range)
  p.side = near * depth * approach * (1 - leave)
  const descent = phase(t, release, land)
  // The rim rocks on a narrow padded end stop while he's aboard.
  const aboard = beat(t, .349, step, release, .605)
  p.sole = .317 - .178 * aboard
  const lip = plush ? .007 : wood ? 0 : .003
  p.lift = pad * (fly - descent) + .623 * hop + .589 * arc(descent)
    + (height - grip - lip) * aboard
  const rise = accent(t, .064, .148, .295)
  const prepare = accent(t, .008, .063, .111)
  const arrive = accent(t, .734, .765, .846)
  const salute = beat(t, .421, .49, .584, .693)
  const lean = beat(t, .297, .377, .413, .472)
  const glance = beat(t, .562, .644, .675, .749)
  const again = beat(t, .759, .817, .879, .961)
  const bank = accent(t, .418, .479, .547)
  p.stretch = 1 - .161 * prepare + .047 * rise - .171 * loaded - .126 * kick - .137 * arrive
  p.aim = beat(t, .041, .194, .633, .896)
  p.yaw = near * (2.658 * ride * (1 - ramp(t, .601, .842)))
  p.pitch = -.149 * prepare + .173 * rise - .117 * bank + .134 * glance
  p.roll = near * (.077 * rise + .081 * bank - .111 * glance)
  p.headYaw = near * (.333 * lean + .212 * rise - .303 * salute + .264 * glance)
  p.headPitch = .541 * lean + .211 * rise - .246 * salute + .482 * glance - .116 * arrive - .112 * again
  p.headRoll = near * (.263 * lean - (.25 + .15 * flourish) * salute + .292 * again)
  p.lookX = near * (.433 * salute - .457 * glance)
  p.lookY = -.835 * lean + .624 * salute - .843 * glance
  both(p, rise, .05, .034, -.251, -.85, 'open')
  both(p, lean, .073, .058, .075, -.416, 'open')
  hand(p, near, salute, .099, .455, .037, -.507, 'open', .177)
  hand(p, far, salute, .086, .194, -.176, -.85, 'open')
  // Tuck the trailing elbow as the rail swings out of the shot.
  if (spec.crowded) hand(p, far, beat(t, .49, .521, .583, .624), -.075, -.024, .072)
  both(p, glance, -.013, -.042, .089, -.31)
  both(p, arrive, spec.crowded ? -.029 : .088, -.061, .035, -.494, 'open')
  hand(p, near, again, .038, .288, .082, -.143, 'point')
  if (spec.photo && human) p.headPitch -= .105 * lean
  if (spec.photo && wood) {
    // The carved knight wears the picture on its cheek.
    both(p, beat(t, .072, .193, .634, .709), .021, -.049, -.189)
    hand(p, near, beat(t, .265, .319, .653, .711), .082, -.021, 0)
    hand(p, near, salute, .014, 0, -.162)
    both(p, glance, .022, -.023, -.076)
    both(p, beat(t, .691, .727, .856, .935), -.004, -.059, -.182)
    hand(p, near, again, .013, .009, -.163)
    p.headPitch *= .6
  }
  blink(p, accent(t, .387, .41, .433) + accent(t, .743, .759, .786))
  emote(p, 'shock', lean)
  emote(p, 'smile', salute)
  emote(p, 'oops', glance)
  emote(p, 'smug', beat(t, .786, .846, .901, .98))
  if(human) p.left.compact = p.right.compact = true
}]
