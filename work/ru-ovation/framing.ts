import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat} from '../choreography/motion'

export function isOvation(spec:MoveSpec){
  return spec.role==='q'&&spec.captured==='p'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// Hold the front row through both bows. Lift the sightline with the
// applauding spectator, then follow the Queen's much shorter flight.
export function ovationShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number):[Vector3,number,Angle,number]{
  const target=focus.clone()
  const fly=beat(t,.396,.575,.705,.855)
  target.y+=.09+.751*fly
  return [target,height*(.936+.224*fly),{...angle,elevation:Math.max(.689,angle.elevation)},beat(clock,0,.162,.903,1)]
}

// The wide view places captions before the first frame. The wings
// extend past the heads, and the chandelier catches the top margin.
export const ovationPath:readonly (readonly [number,number,number?,number?])[]=[
  [1,1.09,-.61],[1,1.09,.61],[1,1.86,-.68],[1,1.86,.68],
  [1,2.74,-.46],[1,2.74,.46],[1,2.74,0,.31],[1,2.74,0,-.31],
]
