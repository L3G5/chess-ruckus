import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isFlatpack(spec:MoveSpec){
  return spec.role==='r'&&spec.captured==='r'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Reach the screw for the first grip. Keep the lid and its owner in
// the picture until the repairer's own hinge gives the last squeak.
export function flatpackShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  at.y+=.153*beat(t,.473,.547,.757,.827)
  return [at,height*.926,{...angle,elevation:Math.max(.692,angle.elevation)},beat(clock,0,.142,.925,1)]
}
