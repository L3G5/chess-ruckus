import {Group} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?0:56
  const lead=actor(style,base+((seed&2)?1:6))
  const partner=actor(style,(base?0:56)+((seed&2)?0:7))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'n',captured:'r',encore:true,seed,distance:Math.sqrt(5),cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:Math.PI/2)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  // Stand on the landing tile and look back along a knight move.
  // Fill the eight adjacent squares and the three behind the knight.
  if(crowded)for(let a=-2;a<=1;a++)for(let b=-3;b<=1;b++){
    if((!a&&!b)||(a===-1&&b===-2)||Math.hypot(a,b)>1.5&&Math.hypot(a+1,b+2)>1.02)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+12)%4])
    const x=(a*2-b)*(far?-1:1)/spec.distance
    const z=(a+b*2)/spec.distance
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
