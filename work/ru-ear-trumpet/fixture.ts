import {Group, Mesh, Vector3, type Object3D} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean) {
  const base=seed%2?0:56
  const lead=actor(style,base+(seed<43?2:5))
  const partner=actor(style,56-base+(seed<43?5:2))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'b',captured:'b',seed,distance:Math.SQRT2,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if((!a&&!b)||(a===-1&&b===-1))continue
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

const point=new Vector3()
// Distance to the open ring around the receiver or the brass rim of
// the bell. Return the closest surface of any glove, face or portrait.
export function ringDistance(root:Object3D,part:Object3D,y:number,radius:number,tube:number,receiver=false){
  let best=Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const p=m.geometry.attributes.position
    const transform=part.matrixWorld.clone().invert().multiply(m.matrixWorld)
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform)
      const a=receiver?point.y-.013:point.z, b=receiver?point.z:point.y
      const distance=Math.hypot(Math.hypot(point.x,a)-radius,b-y)-tube
      best=Math.min(best,distance)
    }
  })
  return best
}

// Contact with the straight section of the grip, in world squares.
export function gripDistance(glove:Mesh,part:Object3D){
  const b=part.matrixWorld.clone().invert().multiply(glove.matrixWorld)
  const p=glove.geometry.attributes.position
  const width=point.setFromMatrixColumn(part.matrixWorld,0).length()
  const height=point.setFromMatrixColumn(part.matrixWorld,1).length()
  let min=Infinity
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(b)
    const dy=Math.max(0,point.y+.103,-point.y-.306)
    const dr=Math.max(0,Math.hypot(point.x,point.z)-.038)
    min=Math.min(min,Math.hypot(dr*width,dy*height))
  }
  return min
}
