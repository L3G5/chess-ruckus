import type { MoveSpec, Pose } from '../choreography/model'
import { beat, gestureTime } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'

/** Both arms line up with the free diagonal. The library is already side on. */
export function presentModesty(spec:MoveSpec,t:number,pose:Pose,bearing:number) {
  if(spec.captured||spec.reduced||spec.special)return
  const variant=moveVariant(spec)
  if(variant!==8&&variant!==11)return
  const mark=gestureTime(spec.seed,t)
  const turn=beat(mark,.017,.103,.889,.982)
  const yaw=-Math.sin(2*bearing)*Math.PI/4*turn
  const narrow=Math.abs(Math.sin(2*bearing))
  const pitch=pose.pitch*(1-.89*narrow*turn)
  return {pose:{...pose,yaw,pitch,headYaw:pose.headYaw-.068*yaw,aim:turn},bearing:0}
}
