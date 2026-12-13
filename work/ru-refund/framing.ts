import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isRefund(spec:MoveSpec){
  return spec.role==='r'&&spec.captured==='b'&&!!spec.encore&&!spec.interlude&&!spec.reduced&&!spec.special
}

// Show both pockets and the cashier's last desperate precaution.
export function refundShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const target=focus.clone()
  target.y+=.537*beat(t,.383,.526,.681,.802)
  return [target,height+.334*beat(t,.543,.637,.683,.765),{...angle,elevation:Math.max(.74,angle.elevation)},beat(clock,0,.149,.925,1)]
}
