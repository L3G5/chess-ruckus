// Frozen at 03:23 local time on 13 December 2026, before the camera trial.
// Only the harness imports this file.
import { Vector3 } from 'three'
import type { Role } from '../chess'
import type { Stage } from '../../src/art/stage'
import { center, shortest } from '../../src/art/stage'

export interface Angle { yaw:number, elevation:number }
const top:Record<Role,number>={p:.91,n:1.17,b:1.19,r:1.05,q:1.36,k:1.47}

/** Pick one view for the entire action. Test the near side of the line of
 * sight against the standing pieces. A high hat in the front rank can cover
 * both faces when the board is viewed from the usual seat. */
export function sightline(stage:Stage,targets:Vector3[],ignore:number[],preferred:number,base=.60):Angle {
  const people=[...stage.actors.values()].filter(a=>!ignore.includes(a.square)).map(a=>{
    const p=center(a.square)
    return {x:p.x,z:p.z,height:top[a.model.piece.role]}
  })
  const marks=targets.flatMap(p=>people.map(other=>({
    x:other.x-p.x,z:other.z-p.z,h:other.height,
  })).filter(({x,z})=>x*x+z*z<=6))
  const initial=shortest(preferred-stage.yaw)
  let best=Infinity
  let angle={yaw:preferred,elevation:base}
  for(const turn of [0,.21,-.21,.39,-.39,.55,-.55]){
    if(Math.abs(initial+turn)>1.15) continue
    const yaw=stage.yaw+initial+turn
    const x=Math.sin(yaw),z=Math.cos(yaw)
    for(const rise of [0,.12,.24]){
      const elevation=base+rise
      const slope=Math.tan(elevation)
      let score=turn*turn*.25+rise*.32
      if(score>=best) continue
      for(const p of marks){
        const ahead=p.x*x+p.z*z
        if(ahead<=.28) continue
        const crossing=Math.max(0,.66-Math.abs(p.x*z-p.z*x))
        const hiding=Math.max(0,p.h-(ahead-.08)*slope-.28)
        score+=crossing*hiding
      }
      if(score<best){
        if(score===0)return {yaw,elevation}
        best=score
        angle={yaw,elevation}
      }
    }
  }
  return angle
}

export function sideView(stage:Stage,a:Vector3,b:Vector3,limit:number){
  const direction=shortest(Math.atan2(b.x-a.x,b.z-a.z)-stage.yaw)
  return stage.yaw+Math.max(-limit,Math.min(limit,direction-Math.sign(direction||1)*Math.PI*.5))
}
