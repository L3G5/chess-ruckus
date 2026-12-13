import type {Figure} from '../../src/art/carved'
import {Group,Mesh,Triangle,Vector3} from 'three'
import {restPose, sampleMove, sampleVictim, type MoveSpec, type Side} from '../choreography'
import {mirror} from '../choreography/motion'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'
import {bar,crown,grip as radius,strap} from './marks'

type Style=(typeof styles)[number]

export function cast(style:Style,seed:number,cameraSide?:Side,crowded=true,photo=false,far=false){
  const base=seed%2?0:56
  const knight=actor(style,base+(seed<43?1:6)),pawn=actor(style,(base===0?48:8)+(seed%8))
  if(photo){
    knight.setPhoto('local-fixture')
    pawn.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'n',captured:'p',seed,distance:Math.sqrt(5),cameraSide,crowded,style,photo}
  const dir=cameraSide??mirror(seed)
  const props=new StageProps()
  const heading=dir*(far?2.813:1.571)
  const tilt=far?.61:.22
  const audience=new Group()
  const observers:Figure[]=[]
  if(crowded)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!a&&!b)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(a-2*b)*(far?-1:1)/spec.distance
    const z=(2*a+b)/spec.distance
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    audience.add(extra.root)
    observers.push(extra)
  }
  audience.updateMatrixWorld(true)
  function pose(t:number,reverse=false) {
    props.clear()
    for(const model of reverse?[pawn,knight]:[knight,pawn]){
      const second=model===pawn
      const p=second?sampleVictim(spec,t):sampleMove(spec,t)
      const k=second?-1:1
      model.root.position.set(k*p.side,p.lift,k*(p.forward??0)-(second?0:spec.distance*(1-p.advance)))
      const reveal=Math.min(1,Math.min(t,1-t)*6)
      model.pose(p,heading,tilt,second?Math.PI*dir-heading:-heading,reveal*reveal*(3-2*reveal))
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,p,style,second,heading)
    }
    props.root.updateMatrixWorld(true)
  }
  return {pose,knight,pawn,props,audience,dir,style,spec,dispose(){
    for(const actor of [knight,pawn,...observers])actor.dispose()
    props.dispose()
  }}
}

type Setup=ReturnType<typeof cast>

// Distance to the nearest finger triangle from the centre of the grip.
// A point inside a solid mitten may also have a positive unsigned distance.
const point=new Vector3(),tri=new Triangle()
function handDistance(mesh:Mesh,anchor:Vector3) {
  const p=mesh.geometry.attributes.position,index=mesh.geometry.index
  const count=index?.count??p.count
  let best=Infinity
  for(let i=0;i<count;i+=3) {
    tri.a.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld)
    tri.b.fromBufferAttribute(p,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrixWorld)
    tri.c.fromBufferAttribute(p,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrixWorld)
    tri.closestPointToPoint(anchor,point)
    best=Math.min(best,anchor.distanceToSquared(point))
  }
  return Math.sqrt(best)
}

export function contacts({props,knight,pawn,dir,style}:Setup) {
  const rail=props.root.getObjectByName('Passenger handle')!
  const belt=props.root.getObjectByName('Leather strap')!
  const human=style==='modern'||style==='medieval'
  let drift=0,clearance=-Infinity
  for(const side of [-1,1] as const) {
    const fist=pawn.handAnchor(side)
    const anchor=new Vector3(side*bar,0,0).applyMatrix4(rail.matrixWorld)
    const grip=new Vector3(0,human?.042:style==='festival'?.028:.022,human?.047:style==='festival'?.06:.046)
    grip.applyMatrix4(fist.matrixWorld)
    drift=Math.max(drift,anchor.distanceTo(grip))
    clearance=Math.max(clearance,handDistance(fist,anchor)-radius*rail.scale.x)
  }
  const latch=new Vector3(0,crown,0).applyMatrix4(rail.matrixWorld)
  const end=new Vector3(0,-strap,0).applyMatrix4(belt.matrixWorld)
  const center=new Vector3().applyMatrix4(belt.matrixWorld)
  const upper=handDistance(knight.handAnchor(dir),center)-.0245*belt.scale.x
  return {drift,clearance,upper,joint:latch.distanceTo(end),strain:Math.abs(belt.scale.y-1)}
}
