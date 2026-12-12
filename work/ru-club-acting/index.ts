import { restPose, type Pose, type Side } from '../choreography/model'
import { clamp, faceHeight, finish } from '../choreography/motion'
import { clubBits } from '../ru-club'
import { clubTitles } from '../ru-club/titles'
import { actDuet } from '../ru-live-acting/duet'
import { Actor, type Situation, type Scenes } from './actor'
import { pawns } from './pawns'
import { wrists } from './wrists'
import { minor } from './minor'
import { major } from './major'

export const scenes = { ...pawns, ...minor, ...major } satisfies Scenes<Situation>

/** Positions are fixed on the board. The caller supplies bearing side × π/2.
 * The order of the cast stays fixed when B delivers the opening line. */
export function clubPose(
  key:Situation, exchange:number, actor:0|1, line:0|1, t:number, side:Side, seed:number,
): Pose {
  const p=restPose()
  const take=Object.hasOwn(scenes,key) ? scenes[key][exchange] : undefined
  if(!take || !Number.isInteger(exchange) || (line!==0 && line!==1)) return p
  const time=line+(Number.isFinite(t)?clamp(t):0)
  const lead=actor===clubBits[key][exchange][0]
  const [,,a,b]=clubTitles[key]
  actDuet(p,lead,take[0],actor,exchange,time,side,seed,faceHeight[a]-faceHeight[b])
  take[1](new Actor(p,side,time,lead))

  wrists(p,side,actor?b:a)
  return finish(p,'k')
}
