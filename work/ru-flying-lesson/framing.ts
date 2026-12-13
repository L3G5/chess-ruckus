import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {Stage} from '../../src/art/stage'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isFlyingLesson(spec:MoveSpec){
  return spec.role==='n'&&spec.captured==='n'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Leave the near edge still. Reserve space only if an upright wing or
// the pupil's trailing canopy would leave the top of the wide board.
export function lessonRoom(stage:Pick<Stage,'view'|'where'|'height'>,from:number,to:number){
  if(stage.view.zoom!==1)return 0
  const y=Math.min(stage.where(from,3.77).y,stage.where(to,4.02).y)
  return Math.min(.204,Math.max(0,.025-y/stage.height))
}

// Reach the close-up before the plane rolls. Keep the space overhead
// while the pupil rises, then wait for the teacher's final gesture.
export function lessonShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number] {
  const target=focus.clone()
  target.y+=.355*beat(t,0,.118,.677,.765)
  return [target,height+.286,{...angle,elevation:Math.min(.672,angle.elevation)},beat(clock,0,.177,.884,1)]
}
