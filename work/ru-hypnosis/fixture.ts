import {Group} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true,front=false,squares=1) {
  const base=seed%2?0:56
  const lead=actor(style,base+(seed&2?2:5))
  const partner=actor(style,(base?0:56)+(seed&2?6:1))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'b',captured:'n',encore:true,seed,distance:Math.SQRT2*squares,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(front?Math.PI*.25:far?Math.PI*.75:Math.PI/2)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  // Fill the ring around every tile on the diagonal, leaving the
  // bishop's route and the landing square empty.
  for(let a=-squares-1;a<=1;a++)for(let b=-squares-1;b<=1;b++){
    if(!crowded||a===b&&a>=-squares&&a<=0||Math.abs(a-b)>2)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+32)%4])
    const x=(a-b)*(far?-1:1)/Math.SQRT2
    const z=(a+b)/Math.SQRT2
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
  return {heading,pose,spec,lead,partner,props,crowd,dispose(){
    for(const actor of [lead,partner,...observers])actor.dispose()
    props.dispose()
  }}
}
