import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'
import { radius,rubber } from './marks'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?0:56
  const pawn=actor(style,(base?48:8)+(seed<43?3:6))
  const knight=actor(style,56-base+(seed<43?1:6))
  if(photo){
    pawn.setPhoto('local-fixture')
    knight.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'p',captured:'n',seed,distance:Math.SQRT2,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.813:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  // One neighbor on each square around the arrival. Repeat with
  // the opposite bearing to cover the opposite pawn captures.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!crowded||(!a&&!b)||(a===-1&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(a-b)*(far?-1:1)/spec.distance
    const z=(a+b)/spec.distance
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  function pose(t:number, reverse=false){
    props.clear()
    for(const model of reverse?[knight,pawn]:[pawn,knight]){
      const second=model===knight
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
  return {pose,spec,pawn,knight,props,crowd:group,dispose(){
    for(const actor of [pawn,knight,...observers])actor.dispose()
    props.dispose()
  }}
}

// Minimum distance from a finger vertex to the thick leather rim.
const v=new Vector3()
export function clearance(hand:Mesh,wheel:Object3D){
  let min=Infinity
  const source=hand.geometry.attributes.position
  const transform=wheel.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  for(let i=0;i<source.count;i++){
    v.fromBufferAttribute(source,i).applyMatrix4(transform)
    const x=Math.sqrt(v.x*v.x+v.y*v.y)-radius
    min=Math.min(min,x*x+v.z*v.z)
  }
  return (Math.sqrt(min)-rubber)*wheel.matrixWorld.getMaxScaleOnAxis()
}
