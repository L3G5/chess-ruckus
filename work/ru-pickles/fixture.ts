import {Group,Mesh,Vector3,type Object3D} from 'three'
import type {Figure} from '../../src/art/carved'
import {sampleMove,sampleVictim,restPose,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'
import {radius} from './marks'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,diagonal:boolean,crowded=true) {
  const base=seed%2?0:56
  const king=actor(style,base+4)
  const bishop=actor(style,56-base+(seed<43?2:5))
  if(photo){
    king.setPhoto('local-fixture')
    bishop.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'k',captured:'b',seed,distance:diagonal?Math.SQRT2:1,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(seed<43?1.571:2.813)
  const tilt=seed<43?.22:.61
  const group=new Group()
  const observers:Figure[]=[]
  // Include all neighbours of the move, even along a diagonal.
  for(let a=-2;a<=1;a++)for(let b=-2;b<=1;b++){
    if(!crowded||(!a&&!b)||(b===-1&&a===(diagonal?-1:0)))continue
    if(a===-2&&!diagonal)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+8)%4])
    const x=diagonal?(a-b)*Math.SQRT1_2:a
    const z=diagonal?(a+b)*Math.SQRT1_2:b
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  function pose(t:number, reverse=false){
    props.clear()
    for(const model of reverse?[bishop,king]:[king,bishop]){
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
  return {pose,spec,king,bishop,props,crowd:group,dispose(){
    for(const actor of [king,bishop,...observers])actor.dispose()
    props.dispose()
  }}
}

// Signed distance of the nearest knuckle from the side or upper face.
const v=new Vector3()
export function clearance(hand:Mesh,prop:Object3D,top=false){
  const source=hand.geometry.attributes.position
  const transform=prop.matrixWorld.clone().invert().multiply(hand.matrixWorld)
  let min=Infinity
  for(let i=0;i<source.count;i++){
    v.fromBufferAttribute(source,i).applyMatrix4(transform)
    const r=Math.hypot(v.x,v.z)
    const d=top?Math.max(v.y-.032,r-.18):Math.max(r-radius,Math.abs(v.y+.037)-.128)
    min=Math.min(min,d)
  }
  return min
}
