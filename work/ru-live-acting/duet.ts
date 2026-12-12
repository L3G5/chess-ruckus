import type { Pose, Side } from '../choreography/model'
import { accent, beat, blink, random, ramp, wave } from '../choreography/motion'
import { play, type Mark } from './marks'

export type Duet=readonly [opening:Mark,listening:Mark,answer:Mark,reaction:Mark]

/** One clock keeps the outgoing gesture and the incoming reply continuous. */
export function actDuet(
  p:Pose, first:boolean, row:Duet, actor:0|1, exchange:number,
  time:number, side:Side, seed:number, offset:number,
):void{
  const jitter = random(seed, actor + 3*exchange) * .033
  const arrive = (first ? 0 : .123) + jitter
  const turn = (first ? 1.092 : .923) + jitter
  const fade = ramp(time,turn,turn+.268)
  const w = ramp(time,arrive,arrive+.205) * (1-fade)
  p.aim = 1
  p.yaw = side * (.252 - Math.PI/2)
  p.headYaw = side * .363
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
}
