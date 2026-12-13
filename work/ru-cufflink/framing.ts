import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isCufflink(spec:MoveSpec){
  return spec.role==='k'&&spec.captured==='n'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// A short close-up from the first glance at the cuff through the last glint.
export function cufflinkShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  at.y-=.449-.319*beat(t,.223,.346,.581,.693)
  return [at,height*.829,{...angle,elevation:Math.max(.639,angle.elevation)},beat(clock,0,.132,.941,1)]
}
