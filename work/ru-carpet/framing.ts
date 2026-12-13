import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isCarpet(spec:MoveSpec){
  return spec.role==='r'&&spec.captured==='q'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Keep both layers of the act in view until the carpet takes its bow.
export function carpetShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const target=focus.clone()
  target.y+=.352*beat(t,.298,.445,.656,.793)
  return [target,height,{...angle,elevation:Math.max(.704,angle.elevation)},beat(clock,0,.18,.886,1)]
}
