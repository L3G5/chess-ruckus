import type { MoveSpec, Pose } from '../choreography/model'
import { beat, gestureTime } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'
import { clap } from './acting'

/** Spread the arms along a diagonal and turn the two masks on a file. */
export function presentTheatre(spec:MoveSpec,t:number,pose:Pose,bearing:number) {
  if(spec.captured||spec.reduced||spec.special)return
  const variant=moveVariant(spec)
  if(variant!==0&&variant!==4)return
  const mark=gestureTime(spec.seed,t)
  const turn=beat(mark,.013,.098,.902,.99)
  const diagonal=!Number.isInteger(spec.distance)
  const angle=(diagonal?-Math.sin(2*bearing)*.785:variant===0?.986*Math.cos(bearing):0)*turn
  const depth=diagonal?(variant===0?.023*beat(mark,.669,.746,.859,.947):.044):0
  const fit=(h:Pose['left'])=>({...h,z:h.z-turn*depth})
  const hit=diagonal&&variant===4?clap(mark):0
  const lean=beat(mark,.129,.207,.628,.802)
  const pitch=diagonal?variant===0?-.069*lean:-.122*lean-.147*hit:pose.pitch
  return {pose:{...pose,left:fit(pose.left),right:fit(pose.right),yaw:angle,aim:turn,stretch:pose.stretch+.259*hit,
    headYaw:pose.headYaw-angle*.134,pitch},bearing:0}
}
