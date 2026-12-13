import {Group, Mesh, Vector3, type Object3D} from 'three'
import {bend,flex,fork,half,radius,tip} from './marks'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean) {
  const base=seed%2?0:56
  const lead=actor(style,base+3)
  const partner=actor(style,56-base+(seed<43?2:5))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'q',captured:'b',seed,distance:far?Math.SQRT2:1,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(const a of [-1,0,1])for(const b of [-1,0,1]){
    if((!a&&!b)||(a===(far?-1:0)&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=far?(a-b)/Math.SQRT2:a
    const z=far?(a+b)/Math.SQRT2:b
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

// In the coordinates of the fork, the two branches share a curved
// yoke. Use the same deflection as the model to check fingertip contact.
const point=new Vector3()
export function clearance(root:Object3D,grip:Object3D,t:number){
  const vibration=fork(t,false,false).vibrate
  let tines=Infinity,handle=Infinity,height=0
  const local=grip.matrixWorld.clone().invert()
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const p=m.geometry.attributes.position
    const transform=local.clone().multiply(m.matrixWorld)
    let i=0
    while(i<p.count){
      const {x,y,z}=point.fromBufferAttribute(p,i++).applyMatrix4(transform)
      const gap=y>bend ? Math.abs(z)-half-vibration*flex(y) : Math.hypot(z,y-bend)-half
      const d=Math.max(y-tip,Math.hypot(x,gap)-radius)
      if(d<tines){
        height=y
        tines=d
      }
      handle=Math.min(handle,Math.max(Math.hypot(x,z)-.036,y-.125,-.144-y))
    }
  })
  return {handle,tines,height}
}
