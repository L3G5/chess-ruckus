import { restPose, type Pose, type Side } from '../choreography/model'
import { accent, beat, blink, clamp, finish, ramp, random, wave } from '../choreography/motion'
import { liveBits } from '../ru-live'
import { business } from './business'
import { play } from './marks'
import { scenes, type Context } from './scenes'

/**
 * Both actors are on fixed marks 1.14 squares apart, bearing side * PI / 2.
 * Actor 0 is A, actor 1 is B. The opening voice comes from the script.
 * Line 0 at t=1 and line 1 at t=0 produce identical poses, including the hands.
 */
export function livePose(
  key: Context, exchange: number, actor: 0|1, line: 0|1,
  t: number, side: Side, seed: number,
): Pose {
  const p = restPose()
  const row = Object.hasOwn(scenes,key) ? scenes[key][exchange] : undefined
  if (!row || !Number.isInteger(exchange) || (line !== 0 && line !== 1)) return p
  const first = actor === liveBits[key][exchange][0]
  const time = line + (Number.isFinite(t) ? clamp(t) : 0)
  const jitter = random(seed, actor + 3*exchange) * .033
  const arrive = (first ? 0 : .123) + jitter
  const turn = (first ? 1.092 : .923) + jitter
  const fade = ramp(time,turn,turn+.268)
  const w = ramp(time,arrive,arrive+.205) * (1-fade)
  p.aim = 1
  p.yaw = side * (.252 - Math.PI/2)
  p.headYaw = side * .363
  const offset = key==='mock'||key==='rude'||key==='race' ? -.153
    : key==='castle'||key==='shuffle' ? .101
    : key==='pass'||key==='near'||key==='repetition'||key==='draw' ? 0 : -.055
  p.headPitch = actor===0 ? offset : -offset
  // A listener can tip their ear before talking. During the handoff the
  // outgoing voice keeps its pose long enough to hear the reply.
  play(p, side, first ? row[0] : row[1], time-arrive, w)
  play(p, side, first ? row[3] : row[2], time-turn, fade)
  const speech = time - (first ? 0 : 1)
  const syllables = accent(speech,.065,.221+jitter,.369)+.59*accent(speech,.349,.46+jitter,.576)
  p.headPitch += .066 * syllables
  p.stretch += .023 * syllables
  const breath = beat(time,0,.2,1.4,1.57)
  p.headRoll += side * .019 * breath * wave(time,1.1,random(seed,actor+17))
  p.stretch += .011 * breath * wave(time,.7,random(seed,actor+22))
  const blinkAt = (first ? .803 : .838) + 2*jitter
  blink(p,accent(time,blinkAt-.069,blinkAt,blinkAt+.068))
  business(key, exchange, actor===0, p, side, time)
  // The largest sole provides conservative clearance for every promotion,
  // transferred piece, variant and generic attacking role.
  return finish(p,'k')
}
