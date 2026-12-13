import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isAfterYou(spec:MoveSpec){
  return spec.role==='b'&&spec.captured==='b'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// An early first bow, then a little space for the spring. Hold the
// close-up long enough to see the bell become a second hat.
export function afterYouShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number] {
  const target=focus.clone()
  target.y+=.276*beat(t,.485,.638,.743,.823)
  return [target,height,{...angle,elevation:Math.max(.761,angle.elevation)},beat(clock,0,.172,.887,1)]
}
