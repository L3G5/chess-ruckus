import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isParking(spec:MoveSpec){
  return spec.role==='r'&&spec.captured==='n'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Both dancers jump. Keep the close shot for the Rook's bow.
export function parkingShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const target=focus.clone()
  target.y+=.286*beat(t,.216,.338,.718,.838)
  return [target,height,{...angle,elevation:Math.max(.767,angle.elevation)},beat(clock,0,.18,.886,1)]
}
