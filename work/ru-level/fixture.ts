import {Group, Mesh, Vector3, type Object3D} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,distance=1) {
  const base=seed%2?0:56
  const lead=actor(style,base+(seed<43?0:7))
  const partner=actor(style,56-base+(seed<43?7:0))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'r',captured:'r',seed,distance,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(let a=-1;a<=1;a++)for(let b=-distance-1;b<=1;b++){
    if((!a&&!b)||(a===0&&b<0&&b>=-distance))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+12)%4])
    const x=a*(far?-1:1)
    const z=b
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

const point=new Vector3()

// Signed clearance to the brass sole. Positive distances are gaps.
// Ignore the rounded outer edges and the two projecting end caps.
export function clearance(part:Object3D,root:Object3D) {
  let min=Infinity
  const back=part.matrixWorld.clone().invert()
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const p=m.geometry.attributes.position
    const transform=back.clone().multiply(m.matrixWorld)
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform)
      const dx=Math.abs(point.x)-.914,dz=Math.abs(point.z)-.107
      min=Math.min(min,Math.max(dx,dz,-point.y,point.y-.23))
    }
  })
  return min*part.scale.x
}
