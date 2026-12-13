import { restPose, type Pose, type Side } from '../choreography/model'
import { clamp, faceHeight, finish, glove, ramp } from '../choreography/motion'
import { Actor } from '../ru-club-acting/actor'
import { wrists } from '../ru-club-acting/wrists'
import { courierBits } from '../ru-couriers'
import { courierTitles } from '../ru-couriers/titles'
import { actDuet } from '../ru-live-acting/duet'
import type { Courier, Scenes } from './actor'
import { parcels } from './parcels'
import { pawns } from './pawns'
import { knights } from './knights'
import { bishops } from './bishops'
import { rooks } from './rooks'
import { queens } from './queens'

export type { Courier }
export const scenes = { ...parcels, ...pawns, ...knights, ...bishops, ...rooks, ...queens } satisfies Scenes<Courier>

/** Fixed marks. The guest is always actor 0. The script assigns the opening
 * voice. All cues run in line units, including through the caption change. */
export function courierPose(
  key:Courier, exchange:number, actor:0|1, line:0|1, t:number, side:Side, seed:number,
):Pose {
  const p=restPose()
  const take=Object.hasOwn(scenes,key) ? scenes[key][exchange] : undefined
  if(!take || !Number.isInteger(exchange) || (line!==0 && line!==1)) return p
  const time=line+(Number.isFinite(t)?clamp(t):0)
  const lead=actor===courierBits[key][exchange][0]
  const [,,guest,king]=courierTitles[key]
  actDuet(p,lead,take[0],actor,exchange,time,side,seed,faceHeight[guest]-faceHeight[king])
  take[1](new Actor(p,side,time,lead))
  wrists(p,side,actor?king:guest)
  // Open up the inside elbow space when both actors face the audience.
  // Keep their gaze on the partner as the shoulders move apart.
  const room=ramp(time,0,.249)
  const near=glove(p,side)
  const temple=ramp(near.y,.127,.243)*(1-ramp(near.z,.175,.368))
  near.x-=side*(.024-.04*temple)*room*ramp(side*near.x,-.135,-.015)
  p.roll+=side*.046*room
  p.headRoll-=side*.038*room
  return finish(p,'k')
}
