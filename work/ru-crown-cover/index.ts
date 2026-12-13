import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, both, clamp, emote, finish, glove, hand, opposite, phase, ramp, random } from '../choreography/motion'

export const cover: Act = ['The royal shield', ({ p, s, t, spec, victim }) => {
  const near = spec.cameraSide ? victim ? opposite(spec.cameraSide) : spec.cameraSide : s
  const far = opposite(near)
  const wood = !spec.style || spec.style === 'court'
  const plush = spec.style === 'festival'
  const human = !wood && !plush
  const portrait = !!spec.photo
  const wide = spec.distance > 1.1 && spec.crowded !== false
  const flair = random(spec.seed, 5)
  const gap = wide ? plush ? 1.183 : 1.128 : plush ? 1.015 : wood ? .914 : .885
  const call = beat(t, .023, .135, .157, .238)
  const tuck = beat(t, .129, .251, .384, .478)
  const first = accent(t, .148, .258, .334)
  const second = accent(t, .289, .375, .443)
  const seeIt = beat(t, .376, .442, .473, .54)
  const hold = beat(t, .477, .546, .624, .671)
  const slip = accent(t, .547, .572, .62)
  const tip = accent(t, .569, .625, .679)
  p.left.compact = p.right.compact = true

  if (victim) {
    // Turn broadside and try to hide a king behind a single hand.
    // Change sides before the king so he's always a little late.
    const screen = beat(t, .043, .171, .406, .469)
    const wing = beat(t, .145, .222, .376, .416)
    const here = accent(t, .091, .213, .294)
    const there = accent(t, .253, .331, .416)
    const stretch = beat(t, .196, .332, .408, .467)
    const notice = beat(t, .376, .43, .475, .555)
    const coil = accent(t, .432, .48, .516)
    const launch = phase(t, .484, .559)
    const up = launch * (2 - launch)
    const leave = ramp(t, .63, .745)
    const air = (human ? .786 : plush ? .923 : .62) * up
    const ready = beat(t, .401, .493, .517, .548)
    const reach = beat(t, .471, .539, .632, .666)
    const sweep = beat(t, .628, .66, .698, .758)
    const pivot = ramp(t, .422, .536)
    const sign = s * near
    p.aim = ramp(t, .015, .164)
    p.yaw = near * ((wide ? 1.559 : plush ? 1.855 : 1.617) * screen + .251 * notice + .387 * leave)
    p.headYaw = near * (.246 * call - .291 * screen - .212 * notice + (portrait ? .126 : plush ? .69 : .533) * hold + .291 * sweep)
    p.headPitch = -.294 * call + .072 * here - .167 * there - .429 * notice + .275 * coil + (portrait ? -.267 : .104) * hold - .133 * tip
    p.headRoll = near * (.195 * here - .183 * there + .243 * notice - .19 * hold)
    p.lookX = near * (-.821 * screen - .575 * hold + .736 * tip)
    p.lookY = .399 * call + .957 * notice - .375 * up - .425 * tip
    p.stretch = 1 + .046 * call + .139 * stretch - .163 * coil + .078 * accent(t, .48, .52, .548)
    p.pitch = sign * (.082 * here - .094 * there) * (wide ? .24 : 1) - .071 * seeIt + .053 * hold + .102 * tip
    p.roll = near * (.113 * screen - .101 * notice) + s * 3.126 * ramp(t, .647, .733)
    p.forward = (gap - (plush ? (wide ? 1.158 : 1.135) : wood ? .937 : .857)) * pivot * (1 - leave) - .19 * leave - .088 * tip
    p.side = s * (.074 * here - .085 * there) * (wide ? .29 : plush ? .59 : 1) + (wide ? 0 : plush ? .064 : .018) * near * wing
    hand(p, far, wing, wide ? .163 : human ? .39 : .365, (human ? .512 : .453), wide ? .069 : .369, -.073, 'open', human ? .195 : -.043)
    hand(p, far, here, .023, -.021, .009, -.198)
    hand(p, far, 4 * wing * (1 - wing), .021, -.103, wide ? -.033 : plush ? .095 : .173)
    hand(p, far, there, -.048, .077, .031, .147)
    if (wide && !human) hand(p, far, wing, .019, .031, -.106)
    hand(p, near, screen, wide ? .046 : human ? .232 : .179, .108, .039, -1.22, 'open')
    hand(p, near, here, -.025, -.097, .041, -.184)
    hand(p, near, there, .046, .079, -.084, .237)
    // One spring. The wrists start wide and close over the two
    // ends of the cross. Follow the ornament as the feet swing out.
    hand(p, far, accent(t, .37, .434, .478), .107, -.073, -.146)
    both(p, ready, plush ? .18 : wood ? .129 : .069, .325, .025, -.214, 'open')
    both(p, coil, .021, -.199, -.177, -.46)
    both(p, reach * (1-ready), human ? -.109 : -.077, human ? .351 : .322, human ? .509 : .475, .046, 'open', human ? .11 : plush ? -.124 : -.144)
    both(p, sweep, .152, -.065, -.061, -1.129, 'open')
    for (const side of [near,far]) glove(p, side).cup = (human ? -1.41 : -1.57) * reach
    hand(p, far, sweep, 0, -.102, -.042, -.321)
    blink(p, coil + slip)
    emote(p, 'smile', call + screen)
    emote(p, 'oops', notice + coil)
    emote(p, 'angry', reach)
    emote(p, 'shock', tip + sweep)
    retire(p, t, .638, .741)
    // Spin about the waist after losing the grip. Keep the original
    // centre of mass on the falling arc as the base tips upside down.
    const fall = phase(t, .63, .738)
    p.side += .385 * Math.sin(p.roll) * p.scale * ramp(t, .624, .649)
    const y = air - .008 * slip - .044 * tip + (.4 * (1 - Math.cos(p.roll))) * p.scale - .579 * fall * fall
    p.lift = Math.max(0, y - finish({...p}, 'p').lift)
  } else {
    const walk = ramp(t, .049, .209)
    const settle = beat(t, .032, .199, .707, .922)
    const fear = beat(t, .024, .116, .421, .491)
    const behind = beat(t, .155, .238, .477, .554)
    const check = beat(t, .626, .711, .732, .81)
    const relieved = beat(t, .68, .73, .761, .807)
    const where = beat(t, .749, .82, .863, .959)
    const land = accent(t, .795, .824, .9)
    const returnToSquare = ramp(t, .694, .795)
    const lower = accent(t, .795, .851, .957)
    const stop = clamp(1 - gap / Math.max(1, spec.distance))
    p.advance = stop * walk + (1 - stop) * returnToSquare
    p.forward = Math.min(0, spec.distance - gap) * walk * (1 - returnToSquare)
    p.side = s * (.051 * first - .058 * second) * (wide ? .14 : 1) - near * (wide ? 0 : plush ? .033 : .126) * tuck
    p.lift = .04 * arc(t, .081, .204) + (wide ? .198 : .081) * arc(t, .694, .795)
    p.aim = settle
    p.yaw = near * (.417 * call + (plush ? .401 : .528) * tuck + .184 * seeIt + .497 * check)
    p.pitch = -.088 * call + (plush ? .104 : .135) * tuck + .036 * first + (plush ? .044 : .092) * second + .185 * hold + .044 * slip
      - .077 * relieved * (1 - returnToSquare) + .124 * lower
    p.roll = -s * (.088 * first - .113 * second) * (wide ? .39 : plush ? .381 : 1) + near * ((plush ? .042 : .115) * call - .069 * lower + (wide ? 0 : plush ? .037 : .182) * tuck)
    p.stretch = 1 - .069 * accent(t, .01, .077, .121) + .071 * call - (plush ? .192 : .271) * tuck
      - .063 * first - .089 * second + .045 * seeIt - (plush ? .101 : .145) * hold
      - .103 * slip - .057 * tip + .052 * relieved - .127 * land
    p.headYaw = near * (.529 * call + .502 * tuck + .735 * seeIt + .483 * check - .163 * where)
    p.headPitch = -.23 * call + .207 * first + .297 * second - .227 * seeIt + (wood ? .025 : portrait ? .237 : .298) * hold
      - .21 * relieved + (.369 + .129 * flair) * where
    p.headRoll = near * (-.202 * call + .161 * first - .173 * second + .117 * seeIt - .129 * check + .174 * where)
    p.lookX = near * (-.821 * fear + .755 * seeIt - .339 * hold + .649 * relieved - .707 * where)
    p.lookY = -.491 * call + .837 * tuck + .949 * seeIt + .992 * hold + .941 * check - .94 * where
    hand(p, near, call, .072, .207, .134, -.37, 'open')
    hand(p, far, call, .027, .047, -.077, -.738, 'open')
    both(p, behind, -.026, -.059, .058, .211)
    hand(p, near, behind, .099, .11, -.077, -.71)
    both(p, hold, .04, -.036, -.04, -.636)
    if (wide) hand(p, near, hold, -.114, -.024, -.081)
    hand(p, near, check, plush ? .107 : wood ? .058 : .033, human ? .626 : wood ? .652 : .657, -.165, .599, 'open')
    hand(p, far, relieved, .049, -.058, -.043, -.845)
    hand(p, near, where, wide ? .017 : .092, -.036, .132, -.956, 'open')
    hand(p, near, 4 * check * (1 - check), plush ? .107 : .064, 0, -.012)
    if (plush) {
      hand(p, far, accent(t, .161, .201, .234), .006, -.061, -.063)
      if (portrait) p.headYaw -= near * (.102 * first + .12 * second)
    }
    if (wide && plush) {
      // Leave the neighbouring helmet room when crossing a packed diagonal.
      p.forward -= .053 * tuck
      p.side -= near * .029 * tuck
      const squeeze = beat(t, .736, .763, .778, .795)
      p.side -= near * .05 * squeeze
      p.headYaw -= near * .134 * accent(t, .701, .742, .772)
      p.stretch += .104 * squeeze
      hand(p, far, accent(t, .689, .739, .771), -.112, -.098, -.049)
      hand(p, near, squeeze, -.049, .051, -.012)
    }
    if (human) hand(p, far, beat(t, .001, .039, .881, .962), .047, -.048, -.053, -.482)
    blink(p, first + second + slip + relieved)
    emote(p, 'scared', fear)
    emote(p, 'smug', seeIt)
    emote(p, 'shock', hold)
    emote(p, 'oops', tip + check)
    emote(p, 'smile', relieved)
    emote(p, 'oops', where)
  }
  if (portrait) {
    p.headRoll *= .62
    p.headPitch *= (human && !victim ? .29 : .43) + (victim ? 0 : .52 * hold)
  }
}]
