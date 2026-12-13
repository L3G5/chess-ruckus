import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isLifting(spec:MoveSpec){
  return spec.role==='q'&&spec.captured==='r'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Leave space above the palm and keep the newly washed floor in shot.
export function liftingShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  at.y-=.274*(1-beat(t,.315,.423,.683,.795))
  return [at,height*.918,{...angle,elevation:Math.max(.64,angle.elevation)},beat(clock,0,.157,.917,1)]
}
