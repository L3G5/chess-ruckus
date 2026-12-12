import { restPose, type Pose, type Side } from '../choreography/model'
import { accent, arc, beat, blink, both, emote, finish, hand, opposite, phase, wave } from '../choreography/motion'

type Part = 'slap' | 'dodge' | 'mock' | 'glare'

/** The mosquito clap. One big clap under the jumper. Two very small ones in reply. */
function mosquito(p: Pose, t: number, s: Side, dodging: boolean) {
  const winding = beat(t, .035, .237, .296, .412)
  const snap = beat(t, .305, .422, .431, .514)
  const study = beat(t, .431, .514, .589, .687)
  const answer = beat(t, .616, .675, .856, .978)

  if (dodging) {
    const coil = accent(t, .154, .274, .323)
    const jump = arc(t, .277, .581)
    const land = accent(t, .541, .595, .669)
    const clap = accent(t, .633, .686, .746) + accent(t, .75, .81, .874)
    p.aim = .62 * beat(t, 0, .184, .835, .978) - .28 * jump - .31 * answer
    p.lift = .624 * jump + .067 * arc(t, .72, .81)
    p.stretch += -.235 * coil - .18 * jump - .28 * land + .102 * answer - .097 * clap
    p.pitch = -.182 * coil + .11 * jump - .101 * answer
    p.roll = s * (.14 * jump - .094 * answer)
    p.headPitch = .56 * jump + .112 * clap
    p.headYaw = s * (.394 * jump + .26 * answer)
    p.headRoll = -.139 * s * answer
    both(p, jump, .124, .105, -.153, -1.31, 'open')
    both(p, answer, .018, -.033, .233, -.3, 'open')
    both(p, clap, -.162, -.012, .025, .3)
    blink(p, land)
    emote(p, 'shock', winding)
    emote(p, 'smug', jump + land + answer)
    return
  }

  // Flatten the swing, then bring the still-closed hands up to eye level.
  const peek = accent(t, .561, .641, .706)
  p.aim = .29 * winding + .797 * beat(t, .294, .402, .475, .57) + .12 * study + .34 * answer
  p.pitch = -.178 * winding + .213 * snap + .149 * study - .108 * answer
  p.stretch += .13 * winding - .082 * snap - .249 * answer
  p.headYaw = s * (.503 * winding + .312 * answer)
  p.headPitch = -.13 * winding + .32 * study - .31 * answer
  p.headRoll = s * (.204 * peek - .25 * answer)
  both(p, winding, .142, .123, .041, -.48, 'open', .28)
  both(p, snap, -.128, .009, .616, 0, 'open', .18)
  both(p, study, -.127 + .098 * peek, .008, .277, -.12 * peek, 'open', .18)
  both(p, answer, .004, -.069, -.132, -.552, 'open')
  blink(p, accent(t, .37, .416, .473))
  emote(p, 'angry', winding + snap)
  emote(p, 'shock', study)
  emote(p, 'oops', answer)
}

/** Return to sender. The other pawn leans back. The hand springs back too. */
function rebound(p: Pose, t: number, s: Side, dodging: boolean) {
  const wind = beat(t, .055, .242, .289, .406)
  const strike = accent(t, .29, .422, .576)
  const bounce = arc(t, .571, .81)
  const dazed = beat(t, .57, .652, .841, .993)
  p.aim = .96 * beat(t, .02, .222, .514, .842)
  if (dodging) {
    // A limbo dip. Keep looking up at the glove the entire time.
    const limbo = beat(t, .254, .367, .515, .646)
    const waveBack = beat(t, .586, .687, .819, .977)
    p.aim += .22 * waveBack
    p.pitch = .08 * wind - .758 * limbo + .096 * waveBack
    p.headPitch = .338 * limbo - .109 * waveBack
    p.headRoll = s * (.173 * wind - .236 * waveBack)
    p.headYaw = .285 * s * waveBack
    p.stretch += -.121 * limbo + .138 * waveBack
    both(p, limbo, .047, .029, -.154, -1.02, 'open')
    hand(p, opposite(s), waveBack, .126, .356, .032, -.19, 'open')
    hand(p, opposite(s), waveBack * wave(phase(t, .631, .873), 1.75), 0, .042, 0, .46)
    blink(p, accent(t, .548, .579, .621))
    emote(p, 'shock', wind)
    emote(p, 'smug', limbo + waveBack)
    return
  }

  const recoil = beat(t, .459, .566, .691, .835)
  const stagger = dazed * wave(phase(t, .595, .952), 1.67)
  p.aim -= .42 * recoil
  p.yaw = s * (.377 * wind - .178 * strike)
  p.pitch = -.135 * wind + .208 * strike - .42 * bounce
  p.roll = s * (.116 * wind - .131 * strike + .179 * stagger)
  p.lift = .236 * bounce
  p.stretch += -.145 * wind + .107 * strike + .103 * bounce - .275 * accent(t, .75, .819, .947)
  p.headYaw = s * (-.24 * wind + .246 * recoil)
  p.headRoll = -s * .44 * stagger
  p.headPitch = -.143 * wind + .18 * dazed
  const near = opposite(s)
  hand(p, near, accent(t, .057, .135, .233), .043, 0, 0)
  hand(p, near, wind, .157, .567, -.081, -.43, 'open', .31)
  hand(p, near, strike, -.097, .389, .554, .331, 'open', .37)
  hand(p, near, recoil, -.13, .193, .32, -.36, 'open', .175)
  hand(p, near, accent(t, .711, .783, .837), .038, 0, 0)
  hand(p, s, strike, .107, .113, -.21, -.783, 'open')
  hand(p, s, bounce, .112, .291, -.074, -.892, 'open')
  blink(p, beat(t, .531, .567, .644, .731))
  emote(p, 'angry', wind + strike)
  emote(p, 'shock', recoil)
  emote(p, 'oops', dazed)
}

/** One size fits Her. The queen adjusts a crown. Her understudy grows one. */
function crown(p: Pose, t: number, s: Side, queen: boolean) {
  const turn = beat(t, .321, .462, .843, .993)
  const caught = beat(t, .438, .486, .873, .981)
  const traitor = beat(t, .686, .753, .798, .87)
  if (queen) {
    const primp = beat(t, .024, .154, .298, .427)
    p.aim = .491 * turn
    p.yaw = -.571 * s * primp
    p.headYaw = s * (-.258 * primp + .45 * turn)
    p.headRoll = s * (.161 * primp - .126 * turn + .29 * traitor)
    p.headPitch = -.129 * primp + .282 * caught - .245 * traitor
    p.stretch += .061 * turn - .091 * accent(t, .378, .463, .536)
    hand(p, opposite(s), beat(t, .01, .074, .388, .489), .229, 0, 0)
    hand(p, opposite(s), primp, -.061, .528, .007, -.21, 'open')
    hand(p, s, primp, .021, -.062, .11, .527)
    both(p, caught, .152, .021, .028, -.38)
    blink(p, accent(t, .26, .33, .374))
    emote(p, 'smug', primp)
    emote(p, 'angry', turn)
    return
  }

  const show = beat(t, .058, .224, .54, .643)
  const high = beat(t, .197, .304, .481, .541)
  const sway = high * wave(phase(t, .194, .466), 1.16)
  const drop = beat(t, .516, .643, .86, .986)
  const hide = beat(t, .546, .643, .875, .958)
  const deny = drop * wave(phase(t, .644, .915), 2)
  p.aim = .21 * caught
  p.roll = s * (.121 * sway - .062 * caught)
  p.pitch = -.117 * show + .093 * drop
  p.headPitch = -.109 * show - .242 * caught
  p.headYaw = s * (.624 * caught + .398 * deny)
  p.headRoll = s * (.155 * sway - .212 * traitor)
  p.lift = .119 * arc(t, .484, .643)
  p.stretch += .202 * high - .25 * drop - .117 * accent(t, .601, .654, .719)
  // Arc around the temples before coming in over the head.
  both(p, show * (1 - show), .108, 0, 0)
  both(p, show, .146, .561, -.099, -.104, 'open', .22)
  both(p, high, -.252, .102, 0, -.076)
  both(p, drop, .106, -.041, -.246, -.22)
  both(p, hide, -.256, 0, -.153)
  // The pawn has put both palms away. One of them didn't get the message.
  hand(p, opposite(s), traitor, .269, .61, .277, -.402, 'open', .23)
  hand(p, opposite(s), traitor * (1 - traitor), .338, 0, 0)
  blink(p, accent(t, .587, .643, .691))
  emote(p, 'smug', show)
  emote(p, 'shock', caught)
  emote(p, 'scared', drop)
}

/** A command performance. The queen gets to decide when the bow is over. */
function bow(p: Pose, t: number, s: Side, queen: boolean) {
  const present = beat(t, .017, .132, .228, .391)
  const caught = beat(t, .35, .468, .85, .99)
  const down = accent(t, .556, .637, .726) + beat(t, .724, .795, .853, .991)
  if (queen) {
    const signal = beat(t, .387, .53, .827, .956)
    p.aim = .267 * caught
    p.yaw = s * (-.565 * present + .167 * caught)
    p.headYaw = s * (-.208 * present + .561 * caught)
    p.headPitch = .27 * present + .181 * down
    p.pitch = .184 * present + .064 * down
    p.headRoll = -.143 * s * caught
    p.stretch += .053 * caught - .076 * down
    const baton = opposite(s)
    hand(p, baton, beat(t, .008, .049, .864, .993), .209, 0, 0)
    hand(p, baton, present, -.046, .351, .042, -.93, 'open')
    hand(p, s, present, -.046, -.014, .205, .88)
    hand(p, baton, signal, -.033, .342, .066, -.747, 'open')
    hand(p, baton, down, -.071, -.341, .091, -1.171)
    blink(p, accent(t, .146, .198, .27))
    emote(p, 'smug', present)
    emote(p, 'angry', caught)
    return
  }

  const flourish = beat(t, .126, .33, .534, .647)
  const toss = accent(t, .056, .166, .303)
  const apology = beat(t, .534, .637, .856, .991)
  p.aim = .226 * apology
  p.yaw = s * (1.27 * toss - .465 * flourish)
  p.roll = s * (.178 * toss - .23 * flourish)
  p.headYaw = s * (-.22 * toss + 1.215 * caught - .879 * apology)
  p.headPitch = -.239 * flourish + .188 * down
  p.pitch = -.178 * flourish + .304 * apology + .422 * down
  p.stretch += -.126 * toss + .22 * flourish - .115 * apology - .167 * down
  hand(p, opposite(s), flourish, .119, .373, .008, -.996, 'open', .274)
  hand(p, s, flourish, -.131, -.015, .229, 1.21)
  both(p, accent(t, .499, .584, .656), .064, 0, 0)
  hand(p, s, accent(t, .499, .584, .656), .182, 0, 0)
  both(p, apology, -.056, .043, -.366, -.25)
  blink(p, down)
  emote(p, 'smug', present + flourish)
  emote(p, 'shock', caught)
  emote(p, 'oops', apology)
}

/** Both cast members use the same reaction clock and opposite screen directions. */
export function samplePratfall(kind: Part, variant: 1 | 2, t: number, side: Side): Pose {
  const p = restPose()
  if (t <= 0 || t >= 1) return p
  if (kind === 'slap' || kind === 'dodge') {
    const play = variant === 1 ? mosquito : rebound
    play(p, t, side, kind === 'dodge')
  } else {
    const play = variant === 1 ? crown : bow
    play(p, t, side, kind === 'glare')
  }
  return finish(p, kind === 'glare' ? 'q' : 'p')
}
