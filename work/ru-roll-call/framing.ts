import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isRollCall(spec:MoveSpec){
  return spec.role==='r'&&spec.captured==='p'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Reach the whistle on the first chirp and wait for the answering salute.
export function rollCallShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number] {
  const target=focus.clone()
  target.y+=.422*beat(t,.334,.479,.677,.789)
  return [target,height,{...angle,elevation:Math.max(.72,angle.elevation)},beat(clock,0,.151,.932,1)]
}
