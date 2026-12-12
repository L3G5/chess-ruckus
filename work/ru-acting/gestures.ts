import type { anecdotes } from '../anekdot'
import type { Pose, Role, Side } from '../choreography/model'
import { accent, arc, beat, blink, both, emote, faceHeight, hand, opposite, phase, random, wave } from '../choreography/motion'

export type Sketch = typeof anecdotes[number]
export type Actor = 0 | 1
type Cue = Sketch['lines'][number][1]

/** Overlapping clocks. Each thought has an intake, a stress and a release.
 * A listener can react a little before their own line, even when scrubbing. */
export function speak(p: Pose, role: Role, s: Side, cue: Cue, u: number, seed: number) {
  const o = opposite(s)
  const early = random(seed, 2) * .074
  const a = accent(u, -.04, .172 + early, .41)
  const b = accent(u, .336, .52 + early, .756)
  const hold = beat(u, -.052, .231 + early, .635, 1.042)
  const catchBreath = accent(u, -.087, .042, .16)
  const stress = a + (.48 + .38 * random(seed, 3)) * b
  const motion = wave(phase(u, .1, .85), 2)
  const mouth = faceHeight[role] - .49
  p.headPitch += .067 * stress - .044 * catchBreath
  p.stretch += .03 * catchBreath
  switch (cue) {
    case 'mutter':
      p.headPitch += .14 * hold
      p.headYaw -= s * .28 * hold
      p.stretch -= .069 * hold
      hand(p, o, hold, -.152, mouth - .015, .192, .54)
      emote(p, 'sad', hold)
      break
    case 'insist':
      p.pitch += .078 * stress
      p.stretch += .048 * stress
      hand(p, o, hold, .054, .126, .113, -.34, 'point')
      hand(p, o, stress, .016, .147, .012, -.37)
      hand(p, s, hold, -.076, .009, .014, .38)
      emote(p, 'angry', hold)
      break
    case 'point':
      p.headYaw += s * .175 * hold
      p.headRoll += s * .13 * b
      hand(p, o, hold, .023, .269, .128, -.62, 'point')
      hand(p, o, a, .068, .07, -.04)
      emote(p, 'oops', hold)
      break
    case 'boast':
      p.pitch -= .093 * hold
      p.headPitch -= .161 * hold
      p.stretch += .093 * hold
      p.headYaw -= s * .29 * b
      hand(p, o, hold, -.154, .132, .182, .87)
      hand(p, s, hold, .012, .023, .034, .47)
      emote(p, 'smug', hold)
      break
    case 'freeze':
      p.stretch += .109 * a - .048 * hold
      p.headPitch -= .14 * hold
      p.headYaw -= s * .46 * hold
      both(p, hold, -.08, .067, .112, .63)
      blink(p, accent(u, .607, .678, .738))
      emote(p, 'shock', hold)
      break
    case 'whisper':
      p.roll -= s * .064 * hold
      p.pitch += .07 * hold
      p.headYaw += s * .145 * hold
      p.headRoll -= s * .115 * hold
      hand(p, o, hold, -.09, mouth, .19, .155, 'open')
      hand(p, s, hold, -.078, -.02, .064)
      emote(p, 'oops', hold)
      break
    case 'laugh':
      p.headPitch -= .24 * hold + .067 * motion * hold
      p.pitch -= .078 * hold
      p.stretch += (.056 + .052 * motion) * hold
      both(p, hold, -.103, .032 + motion * .037, .12, .76, 'open')
      blink(p, beat(u, .27, .36, .51, .61))
      emote(p, 'smile', hold)
      break
    case 'sigh':
      p.stretch += .064 * a - .108 * hold
      p.headPitch += .209 * hold - .21 * a
      p.headRoll -= s * .14 * hold
      both(p, hold, -.012, -.065, .032, -.54, 'open')
      blink(p, beat(u, .26, .37, .46, .62))
      emote(p, 'sad', hold)
      break
    case 'inspect':
      p.headPitch += .193 * b - .11 * a
      p.headRoll += s * .143 * hold
      p.pitch += .05 * hold
      hand(p, o, hold, -.124, mouth - .052, .15, .68)
      hand(p, s, hold, -.061, .031, .108, .83, 'open')
      emote(p, 'angry', hold)
      break
    case 'flinch':
      p.pitch -= .107 * a
      p.stretch += .114 * a - .089 * b
      p.roll += s * .082 * hold
      p.headPitch -= .17 * a
      both(p, hold, -.082, .116, .151, .46, 'open')
      blink(p, accent(u, .104, .168, .219))
      emote(p, 'shock', hold)
      break
    case 'shrug':
      p.headRoll -= s * .213 * hold
      p.stretch -= .083 * hold
      both(p, hold, .018, .142, .056, -.916, 'open')
      hand(p, o, b, .082, .063, .012)
      emote(p, 'oops', hold)
      break
    case 'bow':
      p.pitch += .167 * hold
      p.headPitch += .171 * hold
      p.stretch -= .057 * hold
      hand(p, o, hold, .112, .074, .074, -.99, 'open')
      hand(p, s, hold, -.151, .063, .137, .87)
      blink(p, accent(u, .348, .427, .598))
      emote(p, 'smile', hold)
      break
    case 'deny':
      p.headYaw += s * motion * .386 * hold
      p.pitch -= .06 * hold
      hand(p, o, hold, .042, .172, .092, .47 * motion, 'open')
      emote(p, 'angry', hold)
      break
    case 'offer':
      p.headRoll += s * .121 * hold
      p.pitch += .054 * hold
      hand(p, s, hold, -.096, .112, .219, -1.026, 'open')
      hand(p, o, b, .058, .108, .126, -.82, 'open')
      emote(p, 'smile', hold)
      break
    case 'notice':
      p.stretch += .093 * a + .044 * hold
      p.headPitch -= .091 * hold
      p.headRoll -= s * .158 * hold
      hand(p, o, hold, .026, .185, .043, .05, 'open')
      emote(p, 'shock', hold)
      break
    case 'count':
      p.headYaw -= s * (.323 * a + .514 * b)
      p.headPitch += .119 * hold
      hand(p, o, hold, .076, .146, .122, -.784, 'open')
      hand(p, s, hold, -.114, .141, .127, .81, 'point')
      hand(p, s, stress, -.063, -.113, .041, .41)
      emote(p, 'smug', hold)
      break
    case 'celebrate':
      p.lift += .093 * arc(u, .18, .531)
      p.stretch += .084 * hold - .103 * accent(u, .447, .553, .704)
      p.headPitch -= .12 * hold
      hand(p, o, hold, .101, .374, .04, -.42, 'open')
      hand(p, s, hold, -.038, .226, .01)
      emote(p, 'smile', hold)
      break
    case 'panic':
      p.headYaw -= s * (.236 + .253 * motion) * hold
      p.roll += s * .064 * motion * hold
      p.stretch += .063 * stress
      hand(p, o, hold, .124, .254 + motion * .114, .072, -.51, 'open')
      hand(p, s, hold, -.048, .212 - motion * .072, .108, -.33, 'open')
      emote(p, 'scared', hold)
      break
    case 'ponder':
      p.headRoll += s * .198 * hold
      p.headYaw -= s * .25 * hold
      p.headPitch -= .135 * hold
      hand(p, o, hold, -.149, mouth - .037, .191, .983)
      emote(p, 'oops', hold)
      break
    case 'deadpan':
      p.headYaw -= s * .566 * hold
      p.headPitch += .072 * b
      blink(p, accent(u, .133, .212, .283))
      hand(p, o, hold, .038, -.046, .048, -.338)
      emote(p, 'smug', hold)
      break
  }
}

export function listen(p: Pose, role: Role, s: Side, cue: Cue, u: number, seed: number) {
  const o = opposite(s)
  const at = .327 + .273 * random(seed, 4)
  const glance = accent(u, .065, at, .73)
  const hear = beat(u, .283, .563, .843, 1.092)
  blink(p, accent(u, at - .06, at, at + .064))
  if (cue === 'panic' || cue === 'insist' || cue === 'celebrate') {
    p.pitch -= .059 * glance
    p.headPitch -= .114 * glance
    emote(p, 'shock', glance)
  } else if (cue === 'whisper' || cue === 'mutter') {
    p.roll -= s * .057 * glance
    p.headRoll -= s * .133 * glance
  } else {
    p.headPitch += .067 * glance
  }
  // Give the off-duty actor a job suited to their own role.
  switch (role) {
    case 'p':
      p.stretch += .071 * hear
      p.headRoll += s * .097 * hear
      hand(p, o, hear, -.063, .067, .132)
      break
    case 'n':
      p.roll += s * .046 * hear
      p.headRoll -= s * .149 * hear
      hand(p, o, hear, .035, .053, .026, -.56)
      break
    case 'b':
      p.headRoll += s * .142 * hear
      hand(p, o, hear, .049, .186, .07, -.07, 'open')
      break
    case 'r':
      p.headPitch += .134 * hear
      p.stretch -= .042 * hear
      hand(p, s, hear, -.041, .039, .064)
      break
    case 'q':
      p.headPitch -= .096 * hear
      hand(p, o, hear, -.118, .116, .146, .7)
      break
    case 'k':
      p.headYaw -= s * .25 * hear
      p.headRoll += s * .094 * hear
      hand(p, o, hear, -.085, .081, .125, .47)
      break
  }
}
