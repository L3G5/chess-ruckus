import {Group,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,diagonal=false) {
  const base=seed%2?0:56
  const lead=actor(style,base+4)
  const partner=actor(style,56-base+(seed<=42?6:1))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'k',captured:'n',seed,distance:diagonal?Math.SQRT2:1,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if((!a&&!b)||(a===(diagonal?-1:0)&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(diagonal?a-b:a)*(far?-1:1)/spec.distance
    const z=(diagonal?a+b:b)/spec.distance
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



// Compare every finger vertex against the stepped underside of the king's
// plinth. Keep the sign so a floating foot differs from a buried fingertip.
export function support(lead:Figure,partner:Figure,side:Side,style:Style){
  const mesh=partner.handAnchor(side)
  const sole=lead.root.children[0]
  const matrix=sole.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  const p=mesh.geometry.attributes.position
  const v=new Vector3()
  let gap=Infinity,depth=0
  const wood=style==='court',plush=style==='festival'
  const radius=wood?.377/.32:plush?1.04:1
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix)
    const r=Math.hypot(v.x,v.z)/radius
    const y=wood?.002*r/.275:plush?.007:.003+.003*r/.309
    const edge=wood?.275:plush?.283:.309
    const slope=wood?.005/.012:plush?.009/.038:.016/.011
    if(r>edge+(wood?.012:plush?.038:.011))continue
    const d=(y+Math.max(0,r-edge)*slope-v.y)*sole.matrixWorld.elements[5]
    if(d<gap){gap=d;depth=edge-r}
  }
  return {gap,depth}
}
