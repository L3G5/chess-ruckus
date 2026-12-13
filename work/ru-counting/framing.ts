import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat,clamp} from '../choreography/motion'

export function isCounting(spec:MoveSpec){
  return spec.role==='k'&&spec.captured==='b'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// A view down a file puts the seeker behind the desk. Keep the same
// near hand and move just far enough round to see under the fringe.
export function countingShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number,
  from?:number,to?:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  const jump=beat(t,.636,.703,.757,.816)
  at.y+=.177+.496*jump
  let yaw=angle.yaw
  if(from!==undefined&&to!==undefined){
    const d=Math.atan2((to&7)-(from&7),(from>>3)-(to>>3))-yaw
    const turn=Math.atan2(Math.sin(d),Math.cos(d))
    const error=turn-(turn>=0?1:-1)*Math.PI/2
    yaw+=error-clamp(error,-.124,.124)
  }
  return [at,height*(.843+.138*jump),{yaw,elevation:clamp(angle.elevation,.683,.709)},beat(clock,0,.132,.941,1)]
}

// In a wide view a caption over the far ranks can cover the feather as
// the king reopens the blind. Let the table fold before returning home.
export function countingWide(room:number,t:number){
  return Math.min(.204,room*1.13)*beat(t,0,.235,.889,1)
}

// Wide play can anchor the second speaker's balloon over a vacant
// destination. Reserve the four feet, the blind and the lifted desk.
export const countingPath:readonly (readonly [number,number,number?,number?])[]=[
  [1,.111,-.42,-.39],[1,.111,.42,-.39],[1,.111,-.42,.39],[1,.111,.42,.39],
  [1,1.61],[1,2.41,-.394,-.394],[1,2.41,.394,-.394],
  [1,2.41,-.394,.394],[1,2.41,.394,.394],
]
