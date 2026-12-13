import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isInflation(spec:MoveSpec){
  return spec.role==='k'&&spec.captured==='p'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Start on the bellows. Follow the pawn up and settle at the king's
// eye level just in time for his involuntary reply.
export function inflationShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  const fly=beat(t,.502,.588,.656,.76)
  at.y+=.412*fly-.147
  return [at,height*(.921+.023*fly),{...angle,elevation:Math.max(.638,angle.elevation)},beat(clock,0,.147,.917,1)]
}
