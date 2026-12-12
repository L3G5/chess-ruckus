import { restPose, type Pose, type Role, type Side } from '../choreography/model'
import {
  accent, arc, beat, blink, both, clamp, emote, faceHeight, finish, hand,
  opposite, phase, random, wave,
} from '../choreography/motion'
import { speak } from './lines'

/** The same signature gesture between turns, facing the player at the board. */
export function sampleAside(role:Role, seed:number, t:number, name:string): Pose {
  const p=restPose()
  t=clamp(t)
  if(t===0||t===1)return p
  const side = random(seed, 16) < .5 ? 1 : -1
  const centre=beat(t,0,.153,.814,1)
  p.aim=centre
  p.yaw=-.14*side*centre
  speak(p, role, role, side, t, seed, name)
  return finish(p,role)
}

// A listener should already be having a thought before they get the floor.
// Keep it small enough to read the other actor's hands.
function listen(p: Pose, role: Role, partner: Role, s: Side, u: number, seed: number) {
  const catchWord = accent(u, .2, .39, .59)
  const hold = beat(u, .32, .6, .77, 1)
  const blinkAt = .42 + .23 * random(seed, 7)
  blink(p, accent(u, blinkAt - .061, blinkAt, blinkAt + .076))
  p.headPitch += .1 * catchWord
  p.headYaw += s * .13 * hold
  const o = opposite(s)
  switch (role) {
    case 'p': // Stand a little taller to be taken seriously.
      p.stretch += (partner === 'p' ? .066 : .116) * hold
      p.headRoll -= s * .15 * hold
      hand(p, o, hold, -.091, .071, .154)
      emote(p, 'smile', hold)
      break
    case 'n': // Start following the music a beat too early.
      p.roll += s * (.084 * catchWord - .055 * hold)
      p.headRoll -= s * .163 * hold
      hand(p, o, hold, .042, .144, .032, -.49)
      emote(p, 'oops', catchWord)
      break
    case 'b': // Tip an ear toward the source.
      p.headRoll += s * .224 * hold
      p.headPitch -= .12 * hold
      hand(p, o, hold, .026, .253, .062, .18, 'open')
      emote(p, 'shock', hold)
      break
    case 'r': // Inspect from head to foot.
      p.headPitch += .32 * hold - .24 * catchWord
      p.stretch -= .055 * hold
      emote(p, 'angry', hold)
      break
    case 'q': // Already rehearsing the bow.
      p.headPitch -= .19 * hold
      p.headRoll += s * .1 * hold
      hand(p, o, hold, -.16, .077, .169, .76)
      emote(p, 'smug', hold)
      break
    case 'k': // Check the exit.
      p.headYaw -= s * 1.02 * hold
      p.roll += s * .08 * hold
      both(p, hold, -.129, .07, .17, .49)
      emote(p, 'scared', hold)
      break
  }
}

// A replay may bring out another side of the same character. The king
// tries to stay on his plinth at all costs.
const reactions = {
  p: ['wilt', 'appeal', 'protest'],
  n: ['bounce', 'shake', 'duck'],
  b: ['duck', 'appeal', 'wilt'],
  r: ['protest', 'shake', 'bounce'],
  q: ['appeal', 'wilt', 'protest'],
  k: ['shake', 'duck', 'protest'],
} as const
const favorites: Partial<Record<string, typeof reactions[Role][number]>> = {
  Pip: 'protest', Nell: 'appeal', Lou: 'bounce', Dot: 'wilt',
  Len: 'wilt', Kit: 'duck', Gus: 'shake', Winnie: 'protest',
  Fizz: 'shake', Brio: 'bounce', Hush: 'duck', Basil: 'protest',
  Brick: 'shake', Rita: 'protest', Velvet: 'appeal', Edwin: 'duck',
}

function take(p: Pose, role: Role, s: Side, t: number, seed: number, name?: string) {
  const o = opposite(s)
  const late = .021 * random(seed, 5)
  const jump = arc(t, .757 + late, .858 + late)
  const flinch = accent(t, .717 + late, .783 + late, .854 + late)
  const held = beat(t, .772 + late, .838 + late, .934, .996)
  const sink = accent(t, .844 + late, .873 + late, .97)
  const preferred = name ? favorites[name] : undefined
  const options = reactions[role]
  const choice = Math.floor(random(seed, 6) * 3)
  // Let two different pawns surprise us on the same take number.
  let channel = 8
  if (name) for (const letter of name) channel = Math.imul(channel, 31) + letter.charCodeAt(0)
  const reaction = name === 'Zed' ? 'duck'
    : preferred && random(seed, channel) > .5 ? preferred
    : options[choice]
  p.headPitch -= .121 * flinch
  emote(p, 'shock', flinch)
  switch (reaction) {
    case 'wilt': // Look straight down the lens. Smile until it sinks in.
      p.headYaw -= s * .68 * held
      p.headRoll += s * .203 * held
      p.stretch += .108 * flinch - .214 * held
      hand(p, o, held, .058, -.12, .045, -.76)
      hand(p, s, held, -.038, -.12, .045, -.59)
      emote(p, 'smile', held)
      emote(p, 'sad', sink + beat(t, .873, .89, .941, .994))
      break
    case 'bounce': // Leave the board an inch. Pretend it was intentional.
      p.lift += .161 * jump
      p.stretch += .115 * jump - .172 * sink
      p.roll += s * .142 * jump
      p.headRoll -= s * .21 * held
      p.headYaw -= s * .56 * held
      hand(p, o, jump, .102, .333, .052, -.501, 'open')
      hand(p, s, jump, -.091, .15, .074, .19)
      blink(p, sink)
      emote(p, 'oops', held)
      break
    case 'duck': // Retreat into the collar, keeping one eye on the problem.
      p.headYaw -= s * .574 * held
      p.roll += s * .129 * held
      p.headRoll -= s * .32 * held
      p.stretch -= .25 * held
      hand(p, o, held, -.124, faceHeight[role] - .441, .215, .76)
      blink(p, beat(t, .79, .823, name === 'Zed' ? .94 : .856, .978))
      emote(p, 'scared', held)
      break
    case 'protest': // There was going to be a rebuttal. Lower the finger.
      p.stretch += .094 * flinch - .07 * held
      p.headYaw -= s * .84 * held
      p.headPitch += .206 * held
      hand(p, o, flinch + .71 * held, .056, .327, .095, .067, 'point')
      hand(p, o, held, -.012, -.182, .05, -.98)
      emote(p, 'angry', held)
      break
    case 'appeal': // Find the audience, appeal for help.
      p.headYaw -= s * .722 * held
      p.headPitch -= .144 * held
      p.roll += s * .088 * held
      hand(p, o, held, .173, .202, .046, -.97, 'open')
      hand(p, s, held, -.064, .159, .071, .084, 'open')
      emote(p, 'oops', held)
      break
    case 'shake': // Shake it off. The hands give the nerves away.
      p.headYaw -= s * (.432 + .35 * wave(phase(t, .766, .952), 1.68)) * held
      p.pitch -= .111 * held
      p.stretch -= .119 * held
      both(p, held, -.153, .102 + .016 * wave(t, 27), .205, .63)
      emote(p, 'scared', held)
      break
  }
}

// Watch the punchline land. Give the answering actor a small piece of
// unfinished business while the first speaker gets the big reaction.
function linger(p: Pose, role: Role, s: Side, t: number, seed: number, name?: string) {
  const o = opposite(s)
  const hold = beat(t, .758, .853, .93, 1)
  const nod = accent(t, .777, .824, .898)
  const camera = name === 'Sal' || random(seed, 9) < .5
  p.headYaw += s * (camera ? -.648 : .115) * hold
  p.headPitch += .116 * nod - .122 * hold
  p.headRoll -= s * .132 * hold
  blink(p, accent(t, .812, .846, .875))
  emote(p, role === 'r' ? 'angry' : 'smug', hold)
  switch (role) {
    case 'p':
      p.stretch += (name === 'Bo' ? -.23 : .072) * hold
      if (name === 'Sal') hand(p, o, hold, .079, .166, .048, -.47, 'open')
      break
    case 'n':
      p.roll += s * .074 * nod
      p.headRoll -= s * .152 * hold
      hand(p, o, hold, .047, .126, .041, -.24)
      break
    case 'b':
      hand(p, o, hold, -.135, .135, .171, .552)
      p.headPitch += .141 * hold
      break
    case 'r':
      p.stretch += .068 * hold
      p.headRoll += s * .132 * hold
      break
    case 'q':
      p.headPitch -= .109 * hold
      hand(p, o, hold, -.088, .093, .144, .64)
      break
    case 'k':
      p.stretch -= .068 * hold
      p.headRoll += s * .249 * hold
      emote(p, 'scared', nod)
      break
  }
}

/**
 * Normalized shared clock for two fixed marks one square apart. Pass opposite
 * sides, the same take seed and each actor's own first name, when available.
 */
export function sampleConversation(
  role: Role, partner: Role, seed: number, t: number,
  answering: boolean, side: Side, name?: string,
): Pose {
  const p = restPose()
  t = clamp(t)
  if (t === 0 || t === 1) return p
  const s = side
  const on = beat(t, 0, .097, .929, 1)
  // Cancel the rigs' preferred directions (notably the two opposed horses).
  // A three-quarter turn keeps both eyes in view until the look to camera.
  p.aim = on
  p.yaw = s * (.31 - Math.PI / 2) * on
  p.headYaw = s * (role === 'n' ? .257 : .381) * beat(t, 0, .066, .953, 1)
  const chin = role === 'r' || role === 'k' ? -.034 : .053
  p.headPitch = on * (chin + .84 * (faceHeight[role] - faceHeight[partner]))
  const shift = .033 * (random(seed, answering ? 1 : 2) - .5)
  const u = answering ? phase(t, .427 + shift, .847) : phase(t, .039 + shift, .468)
  const hearing = answering ? phase(t, .077, .454) : phase(t, .432, .786)
  listen(p, role, partner, s, hearing, seed)
  speak(p, role, partner, s, u, seed, name)
  if (answering) linger(p, role, s, t, seed, name)
  else take(p, role, s, t, seed, name)
  return finish(p, role)
}
