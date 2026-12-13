import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isSlate(spec:MoveSpec){
  return spec.role==='q'&&spec.captured==='b'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Keep the third take and the director's reaction in the close-up.
export function slateShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  // Leave headroom for the higher jump over a crowded diagonal.
  const rise=beat(t,.675,.773,.821,.892)
  at.y+=.086*beat(t,.243,.389,.694,.78)+.388*rise
  return [at,height*(.924+.068*rise),{...angle,elevation:Math.max(.674,angle.elevation)},beat(clock,0,.137,.917,1)]
}
