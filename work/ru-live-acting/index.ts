import { restPose, type Pose, type Side } from '../choreography/model'
import { clamp, finish } from '../choreography/motion'
import { clubBits } from '../ru-club'
import { clubPose } from '../ru-club-acting'
import { courierBits } from '../ru-couriers'
import { courierPose, type Courier } from '../ru-courier-acting'
import { liveBits } from '../ru-live'
import { business } from './business'
import { actDuet } from './duet'
import { scenes, type Context } from './scenes'

type Club=keyof typeof clubBits
const isDelivery=(key:Context|Club|Courier):key is Courier=>Object.hasOwn(courierBits,key)
const inClub=(key:Context|Club):key is Club=>Object.hasOwn(clubBits,key)

/**
 * Both actors are on fixed marks 1.14 squares apart, bearing side * PI / 2.
 * Actor 0 is A, actor 1 is B. The opening voice comes from the script.
 * Line 0 at t=1 and line 1 at t=0 produce identical poses, including the hands.
 */
export function livePose(
  key: Context|Club|Courier, exchange: number, actor: 0|1, line: 0|1,
  t: number, side: Side, seed: number,
): Pose {
  if(isDelivery(key))return courierPose(key,exchange,actor,line,t,side,seed)
  if(inClub(key))return clubPose(key,exchange,actor,line,t,side,seed)
  const p = restPose()
  const row = Object.hasOwn(scenes,key) ? scenes[key][exchange] : undefined
  if (!row || !Number.isInteger(exchange) || (line !== 0 && line !== 1)) return p
  const first = actor === liveBits[key][exchange][0]
  const time = line + (Number.isFinite(t) ? clamp(t) : 0)
  const offset = key==='mock'||key==='rude'||key==='race' ? -.153
    : key==='castle'||key==='shuffle' ? .101
    : key==='pass'||key==='near'||key==='repetition'||key==='draw' ? 0 : -.055
  actDuet(p,first,row,actor,exchange,time,side,seed,offset)
  business(key, exchange, actor===0, p, side, time)
  // The largest sole provides conservative clearance for every promotion,
  // transferred piece, variant and generic attacking role.
  return finish(p,'k')
}
