import {Group,Mesh,Vector3,type Object3D} from 'three'
import type {Figure} from '../../src/art/carved'
import {sampleMove,sampleVictim,restPose,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor, styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]
export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowd=false) {
  const flip=seed%2
  const rook=actor(style,(flip?56:0)+(seed&2?0:7))
  const pawn=actor(style,(flip?8:48)+(seed&7))
  if(photo){
    rook.setPhoto('local-fixture')
    pawn.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'r',captured:'p',seed,distance:far?6:1,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.813:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  if(crowd)for(let a=-1;a<=1;a++)for(let b=-2;b<=1;b++){
    if(!a&&(b===0||b===-1||far&&b===-2))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+8)%4])
    extra.root.position.set(a,0,b)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  function pose(t:number,reverse=false){
    props.clear()
    for(const model of reverse?[pawn,rook]:[rook,pawn]){
      const second=model===pawn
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
  return {pose,spec,rook,pawn,props,crowd:group,dispose(){
    for(const actor of [rook,pawn,...observers])actor.dispose()
    props.dispose()
  }}
}

const point=new Vector3()

// Horizontal limit in the stamp's own frame, including the edge of
// the inkwell. Spike records a sample above the rubber surface.
export function relativeHeight(actor:Object3D,seal:Object3D){
  let max=-Infinity
  const inverse=seal.matrixWorld.clone().invert()
  actor.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const post=inverse.clone().multiply(m.matrixWorld)
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(post)
      if(point.x*point.x+point.z*point.z<.156**2)max=Math.max(max,point.y)
    }
  })
  return max
}

export function palm(actor:Figure,side:Side,seal:Object3D){
  const grip=actor.handAnchor(side)
  let nearest=Infinity
  const post=seal.matrixWorld.clone().invert().multiply(grip.matrixWorld)
  const p=grip.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    point.fromBufferAttribute(p,i).applyMatrix4(post)
    nearest=Math.min(nearest,Math.hypot(point.x,point.y-.317,point.z)-.083)
  }
  return nearest
}
