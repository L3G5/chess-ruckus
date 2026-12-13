import { retire, type Act } from '../choreography/duet'
import { accent, arc, beat, blink, emote, glove, hand, opposite, phase, ramp, random } from '../choreography/motion'

// Local offsets from the cocked fist. The human rooks have their arms
// folded for the first tap. The second one lands on the coat underneath.
const marks = {
  court:    { ear: .072, tapY: -.136, tapZ: .233, press: .006, knockY: -.115, knockZ: .161 },
  festival: { ear: .104, tapY: -.051, tapZ: .193, press: .012, knockY: -.065, knockZ: .129 },
  medieval: { ear: -.01, tapY: -.034, tapZ: .289, press: .031, knockY:  .059, knockZ: .237 },
  modern:   { ear:-.057, tapY: -.034, tapZ: .289, press: .031, knockY:  .059, knockZ: .208 },
}

export const anybodyHome:Act = ['Is anybody in?', ({ p, s, t, spec, victim }) => {
  const near = spec.cameraSide ? (victim ? opposite(spec.cameraSide) : spec.cameraSide) : s
  const far = opposite(near)
  const style = spec.style ?? 'court'
  const reach = marks[style]
  const wood = style === 'court'
  const festival = style === 'festival'
  const human = !wood && !festival
  const busy = spec.crowded !== false
  const tight = busy && festival
  const portrait = spec.photo && !human
  const promoting = spec.special === 'promotion'
  const twitch = accent(t, .293, .321, .373)
  const face = ramp(t, .043, .21)

  if (victim) {
    // The doorman felt something. He leans in to offer an ear.
    const listen = beat(t, .327, .412, .500, .557)
    const noise = ramp(t, .500, .547)
    const flail = accent(t, .554, .607, .682)
    p.aim = face
    p.stretch = 1 + .028 * twitch
    p.headPitch = .17 * face + .26 * twitch - .21 * listen + .19 * noise + .104 * accent(t, .593, .667, .725)
    p.headYaw = near * (.42 * face + .50 * listen + .36 * noise)
    p.headRoll = near * (-.39 * listen + .18 * twitch)
    blink(p, accent(t, .29, .31, .34) + accent(t, .5, .509, .525))
    emote(p, 'smug', face)
    emote(p, 'oops', twitch + listen)
    emote(p, 'shock', ramp(t, .501, .517))

    hand(p, near, listen, reach.ear, .285, -.216, -.41, 'open', .09)
    if (!human) hand(p, near, 4 * listen * (1 - listen), .068, 0, 0)
    hand(p, far, listen, .014, -.068, -.096, -.09)
    hand(p, near, noise, busy ? -.028 : .058, human ? .016 : -.075,
      human ? .203 : .309, wood ? -1.31 : -.93, 'open', .14)
    hand(p, far, noise, busy ? -.063 : .043, .341, .239, -.28, 'open', .11)
    hand(p, near, flail, .012, .032, .078, -.352)
    hand(p, far, flail, 0, -.09, .093, .27)

    // The second knock opens the whole house. Let gravity finish the swing
    // and bounce off the board. In a crowd, fold between the adjacent hats.
    const fall = phase(t, .500, .667)
    const swing = busy
      ? (tight ? .303 : .53) * ramp(t, .5, .597) + 1.01 * ramp(t, .609, .730)
      : .69 * ramp(t, .5, .565) + .854 * fall * fall - .13 * arc(t, .667, .723)
    p.pitch = .204 * listen - .058 * twitch - swing
    if (tight) p.roll = -near * .126 * ramp(t, .544, .585)
    if (spec.photo && human) {
      hand(p, near, listen, .096, -.048, -.068)
      p.headYaw -= .138 * near * listen
    }
    if (portrait) {
      if (wood) hand(p, near, beat(t, .051, .18, .33, .4), .029, -.056, -.185)
      hand(p, near, accent(t, .49, .521, .540), .09, -.032, 0)
    }
    // The full fall of a last-rank rook can extend past the corner of
    // the board. Let it fold after the knock, before the pawn's reveal.
    retire(p, t, promoting ? .579 : busy ? .6 : .663, promoting ? .707 : .757)

    // Keep the rear rim planted. The carved rig attenuates its tilt and
    // every pedestal rolls onto a wider edge as it approaches horizontal.
    const angle = wood ? p.pitch - .08 * Math.sin(p.pitch) : p.pitch
    p.forward = Math.sign(angle) * .326 * (1 - Math.cos(angle)) * p.scale
    const edge = Math.sin(angle) ** 4
    p.sole = wood ? .277 + .051 * edge * edge : festival ? .298 + .063 * edge : .304 + .047 * edge
    return
  }

  // Plant before the first rap. Leave the rook enough room for the fall
  // even when a promotion accelerates the pawn's part of the exit.
  const rim = portrait ? (wood ? .084 : .105) : 0
  const mark = Math.max(0, 1 - (.853 + rim) / Math.max(.75, spec.distance))
  const hop = arc(t, .067, .221)
  const exit = promoting ? ramp(t, .724, .844) : ramp(t, .65, .795)
  const inset = human && busy ? .031 : 0
  p.advance = mark * ramp(t, .067, .221) + (1 - mark) * exit
  p.aim = face * (1 - (portrait && busy ? ramp(t, .711, .868) : ramp(t, .576, .808)))
  p.lift = .124 * hop + (promoting ? .067 * arc(t, .724, .844) : .13 * arc(t, .65, .795))
  p.side = near * (inset * beat(t, .067, .218, .65, .75) + (tight ? .012 * (hop + arc(t, .65, .795)) : 0))

  if (tight && portrait) p.side += near * .019 * arc(t, .65, .795)
  const polite = beat(t, .073, .20, .308, .369)
  const ready = beat(t, .087, .218, .522, .624)
  const tap = beat(t, .228, .293, .316, .366)
  const wind = beat(t, .366, .441, .45, .5)
  const bang = beat(t, .456, .5, .51, .565)
  const inspect = promoting ? 0 : portrait && busy
    ? beat(t, .699, .788, .825, .922) : beat(t, .558, .652, .766, .883)
  const settle = accent(t, .772, .81, .947)
  p.stretch = 1 - .12 * accent(t, 0, .066, .124) - .071 * accent(t, .207, .229, .266)
    - .09 * wind - .118 * settle
  p.pitch = .093 * hop + .164 * tap - .199 * wind + (festival ? .153 : .219) * bang
    - .18 * accent(t, .514, .595, .692)
  p.yaw = near * .286 * wind
  p.headPitch = -.221 * polite - .11 * wind - .264 * bang + .391 * inspect
  p.headYaw = near * (.354 * p.aim + .15 * wind + .385 * inspect)
  p.headRoll = near * (.16 * polite - .19 * wind - (.24 + .1 * random(spec.seed, 3)) * inspect)

  // Bend the knuckles around the pawn's cheek on the way back. Take up
  // the small lateral shift used to clear the neighbour's chest badge.
  const inward = -.141 - inset / .87
  const trim = style === 'modern' ? .008 * near : 0
  hand(p, near, ready, -.035, .119, .167, -.36, 'fist', .18)
  hand(p, near, tap, inward, reach.tapY, reach.tapZ, .17)
  hand(p, near, twitch * tap, 0, .01, reach.press)
  hand(p, near, wind, busy ? .062 : .111, tight ? .083 : .179, tight ? -.457 : -.293, .08)
  if (!human) hand(p, near, 4 * wind * (1 - wind), wood ? .042 : tight ? .036 : .058,
    festival ? -.142 : -.068, 0)
  hand(p, near, bang, inward, reach.knockY, reach.knockZ + trim, .14)
  if (rim) {
    // A circular portrait projects beyond the cheeks. Give it room and
    // aim below the low brass setting on the carved rook.
    p.headYaw *= .51
    p.headPitch -= .125 * inspect
    hand(p, near, ready - tap - bang, .02, -.114, -.083)
    hand(p, near, inspect, .018, -.114, .146)
    hand(p, near, tap, 0, .15 * rim, .989 * rim)
    hand(p, near, bang, 0, .17 * rim, .983 * rim)
    if (wood) {
      hand(p, near, accent(t, .33, .369, .415) + accent(t, .544, .585, .627), 0, -.065, -.043)
      hand(p, near, beat(t, .196, .26, .321, .37), 0, -.154, 0)
      hand(p, near, tap, 0, 0, -.067)
      hand(p, near, beat(t, .448, .481, .519, .578), 0, -.115, 0)
      hand(p, near, bang, 0, 0, -.010)
    }
  }
  hand(p, near, inspect, -.111, .046, .214, .03, 'fist', .128)
  hand(p, far, polite, -.022, -.046, -.138, .07)
  hand(p, far, wind, -.035, .015, .158, -.14)
  hand(p, far, bang, tight ? -.055 : -.003, .012, -.221, .32)
  hand(p, far, inspect, busy ? -.035 : .022, .095, .184, busy ? -.285 : -.75, 'open')
  if (human) {
    glove(p, near).compact = true
    if (spec.photo) hand(p, near, accent(t, .45, .479, .5), .049, -.032, 0)
  }

  // The pawn checks the little fist that just did all that.
  blink(p, accent(t, .47, .498, .528) + accent(t, .751, .778, .815))
  emote(p, 'smile', polite)
  emote(p, 'angry', wind + bang)
  emote(p, 'shock', beat(t, .507, .522, .629, .681))
  emote(p, 'oops', beat(t, .65, .698, .83, .947))
  p.lookY = .48 * polite - .89 * inspect
  p.lookX = near * (-.54 * polite + .58 * inspect)
}]
