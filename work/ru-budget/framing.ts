import type {Vector3} from 'three'
import type {Angle} from '../../src/art/framing'
import type {MoveSpec} from '../choreography/model'
import {beat,clamp} from '../choreography/motion'

export function isBudget(spec:MoveSpec){
  return spec.role==='k'&&spec.captured==='q'&&!!spec.encore&&!spec.interlude&&!spec.special&&!spec.reduced
}

// A front row view of the keyboard. A seat down the file can put the
// flying note across a face. Preserve the side chosen by the game.
export function budgetShot(focus:Vector3,height:number,angle:Angle,clock:number,t:number,
  from?:number,to?:number):[Vector3,number,Angle,number]{
  const at=focus.clone()
  const hop=beat(t,.645,.701,.751,.799)
  const sing=beat(t,.209,.362,.497,.639)
  at.y+=.085+.136*sing+.291*hop
  let yaw=angle.yaw
  if(from!==undefined&&to!==undefined){
    const bearing=Math.atan2((to&7)-(from&7),(from>>3)-(to>>3))
    const side=Math.atan2(Math.sin(bearing-yaw),Math.cos(bearing-yaw))
    const adjustment=side-(side>=0?1:-1)*Math.PI/2
    yaw+=adjustment-clamp(adjustment,-.161,.161)
  }
  const heightScale=.812+.101*hop-.094*beat(t,.768,.844,.912,.978)
  return [at,height*heightScale,{yaw,elevation:clamp(angle.elevation,.671,.766)},beat(clock,0,.143,.919,1)]
}
