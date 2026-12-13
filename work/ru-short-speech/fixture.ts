import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'
import { leaf,width } from './marks'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean) {
  const base=seed%2?0:56
  const pawn=actor(style,(base?48:8)+(seed<43?3:6))
  const bishop=actor(style,56-base+(seed<43?2:5))
  if(photo){
    pawn.setPhoto('local-fixture')
    bishop.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'p',captured:'b',seed,distance:Math.SQRT2,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.813:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  // One neighbor on each square around the arrival. Repeat with
  // the opposite bearing to cover the opposite pawn captures.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if((!a&&!b)||(a===-1&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(a-b)*(far?-1:1)/spec.distance
    const z=(a+b)/spec.distance
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  const crowd=group
  function pose(t:number, reverse=false){
    props.clear()
    for(const model of reverse?[bishop,pawn]:[pawn,bishop]){
      const second=model===bishop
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
  return {pose,spec,pawn,bishop,props,crowd,dispose(){
    for(const actor of [pawn,bishop,...observers])actor.dispose()
    props.dispose()
  }}
}


// Smallest distance from a glove vertex to the actual paper. The hinge
// and painted margins are slightly thicker than the broad blank panel.
const v=new Vector3()
export function clearance(hand:Mesh,packet:Object3D){
  let min=Infinity
  const source=hand.geometry.attributes.position
  for(const panel of packet.children.slice(0,6)){
    const transform=panel.matrixWorld.clone().invert().multiply(hand.matrixWorld)
    for(let i=0;i<source.count;i++){
      v.fromBufferAttribute(source,i).applyMatrix4(transform)
      const a=Math.max(0,-v.x,v.x-leaf)
      const b=Math.max(0,Math.abs(v.y)-.003)
      const c=Math.max(0,Math.abs(v.z)-width/2)
      min=Math.min(min,a*a+b*b+c*c)
    }
  }
  return Math.sqrt(min)*packet.matrixWorld.getMaxScaleOnAxis()
}
