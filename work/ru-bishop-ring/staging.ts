import type { MoveSpec, Pose } from '../choreography/model'
import { beat, gestureTime, mirror } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'
import { answer, listen } from './acting'

/** Turn the shoulders to put both hands in line with the free diagonal.
 * The torso follows the rush, the face stays turned toward the audience. */
export function presentBishop(spec:MoveSpec,t:number,pose:Pose,bearing:number) {
  if(spec.special||spec.captured||spec.reduced)return
  const variant=moveVariant(spec)
  if(variant!==2&&variant!==3)return
  const s=mirror(spec.seed),mark=gestureTime(spec.seed,t)
  const turn=beat(mark,.006,.107,.898,.995)
  const yaw=-Math.sin(2*bearing)*Math.PI/4*turn
  const listenIn=variant===2
  const pitch=pose.pitch*(1-turn)
  const roll=listenIn?s*(.14*answer(mark)-.191*listen(mark)-pose.pitch*turn):pose.roll
  return {pose:{...pose,yaw,pitch,roll,headYaw:pose.headYaw-.174*yaw,aim:turn},bearing:0}
}
