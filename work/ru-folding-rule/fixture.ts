import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'
import { handle, short, tip } from './marks'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?0:56
  const rook=actor(style,base+(seed<43?0:7))
  const knight=actor(style,56-base+(seed<43?1:6))
  if(photo){
    rook.setPhoto('local-fixture')
    knight.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'r',captured:'n',seed,distance:far?5:1,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.813:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  // One neighbor on each square around the arrival. Repeat with
  // the opposite bearing to cover the opposite rook captures.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!crowded||(!a&&!b)||(a===0&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=a
    const z=b
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  function pose(t:number, reverse=false){
    props.clear()
    for(const model of reverse?[knight,rook]:[rook,knight]){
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
  return {pose,spec,rook,knight,props,crowd:group,dispose(){
    for(const actor of [rook,knight,...observers])actor.dispose()
    props.dispose()
  }}
}

// The grip is seated behind each graduated surface. Negative distance
// measures the part of the thumb wrapped over the wooden leaf.
const v=new Vector3()
export function clearance(hand:Mesh,leaf:Object3D,second:boolean){
  const source=hand.geometry.attributes.position
  const transform=leaf.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  const focus=second?tip:-handle
  const slip=Math.abs(transform.elements[12]-focus)
  let min=Infinity
  for(let i=0;i<source.count;i++){
    v.fromBufferAttribute(source,i).applyMatrix4(transform)
    const x=Math.max(0,Math.abs(v.x-focus)-(second?short-tip:.068)),y=Math.max(0,Math.abs(v.y)-.066)
    min=Math.min(min,Math.hypot(x,y,v.z)-.0175)
  }
  return {min,slip}
}
