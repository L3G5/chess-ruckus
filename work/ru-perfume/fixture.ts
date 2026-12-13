// Paired performance in board coordinates, including the full cast at the rim.
import { StageProps } from '../props'
import { Group } from 'three'
import type { Figure } from '../../src/art/carved'
import { restPose, sampleMove, sampleVictim, type MoveSpec, type Side } from '../choreography'
import { actor, styles } from '../ru-door-knock/model'

type Style=(typeof styles)[number]
export function setup(style:Style,side:Side,seed:number,photo:boolean,distance=Math.SQRT2,crowded=true,oblique=false) {
  const base=seed%2?0:56
  const lead=actor(style,base+3)
  const partner=actor(style,(base?0:56)+(seed%4<2?1:6))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'q',captured:'n',encore:true,seed,distance,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(oblique?2.356:1.571)
  const tilt=oblique?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  const diag=!Number.isInteger(distance)
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!crowded||(!a&&!b)||(b===-1&&a===(diag?-1:0)))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(diag?(a-b)/Math.SQRT2:a)*(oblique?-1:1)
    const z=diag?(a+b)/Math.SQRT2:b
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    crowd.add(extra.root)
    observers.push(extra)
  }
  crowd.updateMatrixWorld(true)
  function pose(t:number,reverse=false) {
    props.clear()
    for(const model of reverse?[partner,lead]:[lead,partner]){
      const second=model===partner
      const p=second?sampleVictim(spec,t):sampleMove(spec,t)
      const k=second?-1:1
      model.root.position.set(k*p.side,p.lift,k*(p.forward??0)-(second?0:spec.distance*(1-p.advance)))
      const reveal=Math.min(1,Math.min(t,1-t)*6)
      model.pose(p,heading,tilt,second?Math.PI*side-heading:-heading,reveal*reveal*(3-2*reveal))
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,p,style,second,heading)
    }
    props.root.updateMatrixWorld(true)
  }
  return {pose,spec,lead,partner,props,crowd,dispose(){
    for(const actor of [lead,partner,...observers])actor.dispose()
    props.dispose()
  }}
}
