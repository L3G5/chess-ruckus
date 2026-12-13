import {Group} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?8:48
  const lead=actor(style,base+(seed&7))
  const partner=actor(style,56-base+((seed+1)&7))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'p',captured:'p',encore:true,seed,distance:Math.SQRT2,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!crowded||(!a&&!b)||(a===-1&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(a-b)*(far?-1:1)/spec.distance
    const z=(a+b)/spec.distance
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

// Distance of the nearest visible knuckle vertex from the paper at
// the top edge, in board units once the slip has sprung to full size.
export function contact(f:ReturnType<typeof setup>){
  const stock=f.props.root.getObjectByName('Day shift')!
  const hand=f.lead.handAnchor(f.spec.cameraSide!)
  const frame=stock.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const vertices=hand.geometry.attributes.position
  const p=hand.position.clone()
  let gap=Infinity
  for(let i=0;i<vertices.count;i++){
    p.fromBufferAttribute(vertices,i).applyMatrix4(frame)
    const dx=Math.max(0,Math.abs(p.x)-.176)
    const dy=Math.max(0,p.y,-p.y-.027)
    const dz=Math.max(0,Math.abs(p.z)-.007)
    gap=Math.min(gap,Math.hypot(dx,dy,dz))
  }
  return gap
}
