import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'
import { cushionEdge } from './marks'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?0:56
  const rook=actor(style,base+(seed<43?0:7))
  const queen=actor(style,56-base+3)
  if(photo){
    rook.setPhoto('local-fixture')
    queen.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'r',captured:'q',seed,distance:far?5:1,cameraSide:side,crowded,style,photo}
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
    for(const model of reverse?[queen,rook]:[rook,queen]){
      const second=model===queen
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
  return {pose,spec,rook,queen,props,crowd:group,dispose(){
    for(const actor of [rook,queen,...observers])actor.dispose()
    props.dispose()
  }}
}

// Distance between the centre of the usher's fist and the shared mark.
const palm=new Vector3(),target=new Vector3()
export function grip(rook:Figure,style:Style,side:Side,t:number){
  const {x,y,z}=cushionEdge(t,style==='festival',style==='court')
  target.set(rook.root.position.x+side*x,y,rook.root.position.z+z)
  return rook.handAnchor(side).getWorldPosition(palm).distanceTo(target)
}

// Compare the visible glove vertices with the rolled front of the seat.
export function clearance(hand:Mesh,seat:Object3D){
  const src=hand.geometry.attributes.position
  const mat=seat.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  let min=Infinity
  for(let i=0;i<src.count;i++){
    palm.fromBufferAttribute(src,i).applyMatrix4(mat)
    const x=Math.max(0,Math.abs(palm.x)-.193),z=Math.max(0,palm.z-.344),y=Math.max(0,palm.y-.031)
    min=Math.min(min,Math.hypot(x,y,z)-.042)
  }
  return min
}
