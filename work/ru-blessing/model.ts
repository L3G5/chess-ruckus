import type {Figure} from '../../src/art/carved'
import {Group,Mesh,Triangle,Vector3} from 'three'
import {restPose, sampleMove, sampleVictim, type MoveSpec, type Side} from '../choreography'
import {mirror} from '../choreography/motion'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'
import {grip,heel,radius,tube} from './marks'

type Style=(typeof styles)[number]

export function cast(style:Style,seed:number,cameraSide?:Side,crowded=true,photo=false,far=false){
  const base=seed%2?0:56
  const knight=actor(style,base+(seed<43?1:6)),bishop=actor(style,(base===0?56:0)+(seed<43?2:5))
  if(photo){
    knight.setPhoto('local-fixture')
    bishop.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'n',captured:'b',seed,distance:Math.sqrt(5),cameraSide,crowded,style,photo}
  const dir=cameraSide??mirror(seed)
  const props=new StageProps()
  const heading=dir*(far?2.813:1.571)
  const tilt=far?.61:.22
  const audience=new Group()
  const observers:Figure[]=[]
  if(crowded)for(let a=-3;a<=1;a++)for(let b=-2;b<=1;b++){
    if(!a&&!b||a===-2&&b===-1)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+12)%4])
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
    for(const model of reverse?[bishop,knight]:[knight,bishop]){
      const second=model===bishop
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
  return {pose,knight,bishop,props,audience,dir,style,spec,dispose(){
    for(const actor of [knight,bishop,...observers])actor.dispose()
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


export function distanceToGrip({props,bishop}:Setup,side:Side){
  const hoop=props.root.getObjectByName('Halo')!
  const target=new Vector3(side*grip,0,-heel).applyMatrix4(hoop.matrixWorld)
  return handDistance(bishop.handAnchor(side),target) - tube*hoop.scale.x
}

// Project actor vertices into the local torus and ruby volumes.
// Positive distances report clearance in the unscaled ring's space.
export function clearance(hoop:Mesh,actor:Figure) {
  const matrix=hoop.matrixWorld.clone().invert()
  let head=Infinity,hands=Infinity,body=Infinity
  actor.root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let hat=false
    for(let q=m.parent;q;q=q.parent)if(q===actor.head)hat=true
    const hand=m===actor.handAnchor(1)||m===actor.handAnchor(-1)
    const source=m.geometry.attributes.position
    const local=matrix.clone().multiply(m.matrixWorld)
    let min=Infinity
    for(let i=0;i<source.count;i++){
      const {x,y,z}=point.fromBufferAttribute(source,i).applyMatrix4(local)
      if(Math.abs(y)>.8)continue
      const tubeGap=Math.sqrt((Math.sqrt(x*x+z*z)-radius)**2+(y-.004)**2)-.052
      const ruby=.065*(Math.sqrt((x/.111)**2+(y/.084)**2+((z-radius-.025)/.069)**2)-1)
      min=Math.min(min,tubeGap,ruby)
    }
    if(hat)head=Math.min(head,min)
    else if(hand)hands=Math.min(hands,min)
    else body=Math.min(body,min)
  })
  return {head,hands,body}
}

// How far does the customer actually reach into the opening?
export function reachInside({knight,props}:Setup){
  const ring=props.root.getObjectByName('Halo')!
  const frame=ring.matrixWorld.clone().invert()
  let peak=-Infinity
  knight.head.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const source=m.geometry.attributes.position
    const local=frame.clone().multiply(m.matrixWorld)
    for(let i=0;i<source.count;i++){
      const {x,y,z}=point.fromBufferAttribute(source,i).applyMatrix4(local)
      if(x*x+z*z<(radius-.054)**2)peak=Math.max(peak,y)
    }
  })
  return peak*ring.scale.x
}
