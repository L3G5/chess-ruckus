import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography'
import {beat} from '../choreography/motion'

export function isLookingGlass(spec:MoveSpec){
  return spec.role==='q'&&spec.captured==='q'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

export function lookingGlassShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const target=focus.clone()
  target.y+=.121+.061*beat(t,.443,.551,.805,.888)
  return [target,height*.942,{...angle,elevation:Math.max(.64,angle.elevation)},beat(clock,0,.141,.897,1)]
}

// From Black's side, the upper lip of a portrait on the long Qxd8+
// crosses the line between the last two head marks. Reserve the crown
// on the approach and the whiskers at the top of the flight.
export const lookingGlassPath:readonly (readonly [number,number,number?,number?])[]=[
  [.72,1.22],[.84,1.56],[.92,1.68],[1,1.53],
]
