import type { MoveSpec, Pose } from '../choreography/model'
import { beat, gestureTime, ramp } from '../choreography/motion'
import { moveVariant } from '../choreography/routines'

/** On a diagonal keep the long axis of a held prop in the empty file.
 * Face the audience while the shoulders turn to pass between two actors. */
export function presentQueen(spec:MoveSpec,t:number,pose:Pose,bearing:number){
  if(spec.captured||spec.reduced||spec.special)return
  const variant=moveVariant(spec)
  if(variant!==1&&variant!==11)return
  const mark=gestureTime(spec.seed,t)
  const turn=beat(mark,.027,.176,variant===1?.718:.868,variant===1?.883:.978)
  if(Number.isInteger(spec.distance)){
    // A file has room in front. On a rank bring the wrists back towards
    // the chest as the base sways to the edge of the free squares.
    const file=Math.cos(bearing),across=Math.sin(bearing)
    const offset=pose.side*file
    const dx=variant===1?.333*offset:.772*offset
    const tuck=(h:Pose['left'])=>{
      const depth=variant===1?.055:.036+.091*ramp(h.z,.333,.383)
      return {...h,x:h.x-dx,z:h.z-turn*depth*across*across}
    }
    return {pose:{...pose,yaw:variant===1?pose.yaw-1.05*offset:pose.yaw,
      headYaw:pose.headYaw+(variant===1?.9*offset:0),
      left:tuck(pose.left),right:tuck(pose.right)},bearing}
  }
  const angle=-Math.sin(2*bearing)*.773*turn
  const pitch=variant===1?-.149*beat(mark,.126,.21,.644,.758):-.22*beat(mark,.137,.216,.664,.762)
  const fit=(h:Pose['left'])=>{
    if(variant===1)return {...h,z:h.z-.081*beat(mark,.575,.637,.708,.761)}
    const depth=.062+.061*ramp(h.z,.328,.382)+.053*beat(mark,.629,.745,.866,.946)
    return {...h,z:h.z-turn*depth}
  }
  return {pose:{...pose,yaw:pose.yaw*(1-turn)+angle,aim:0,
    pitch:pose.pitch*(1-turn)+pitch,headPitch:pose.headPitch-pitch*.21,
    headYaw:pose.headYaw-angle*.209,left:fit(pose.left),right:fit(pose.right)},bearing}
}
