import {Group,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {fitCover} from './fit'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,diagonal=false) {
  const base=seed%2?0:56
  const lead=actor(style,base+4)
  const partner=actor(style,(base?8:48)+(seed&7))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'k',captured:'p',seed,distance:diagonal?Math.SQRT2:1,cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.356:1.571)
  const tilt=far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if((!a&&!b)||(a===(diagonal?-1:0)&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(diagonal?a-b:a)*(far?-1:1)/spec.distance
    const z=(diagonal?a+b:b)/spec.distance
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    crowd.add(extra.root)
    observers.push(extra)
  }
  crowd.updateMatrixWorld(true)
  function pose(t:number,reverse=false) {
    props.clear()
    const pawnPose=sampleVictim(spec,t)
    for(const model of reverse?[partner,lead]:[lead,partner]){
      const second=model===partner
      const p=second?pawnPose:sampleMove(spec,t)
      const k=second?-1:1
      model.root.position.set(k*p.side,p.lift,k*(p.forward??0)-(second?0:spec.distance*(1-p.advance)))
      const reveal=Math.min(1,Math.min(t,1-t)*6)
      model.pose(p,heading,tilt,second?Math.PI*side-heading:-heading,reveal*reveal*(3-2*reveal))
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,p,style,second,heading)
    }
    const frame = {pose:pawnPose,at:partner.root.position,bearing:Math.PI*side-heading,reveal:1}
    fitCover(spec,t,lead,partner,frame,heading,tilt)
    props.root.updateMatrixWorld(true)
    return pawnPose
  }
  return {pose,spec,lead,partner,props,crowd,dispose(){
    for(const actor of [lead,partner,...observers])actor.dispose()
    props.dispose()
  }}
}




// Distance to the rounded end block at each side of the crown's cross.
export function coverGap(lead:Figure,partner:Figure,side:Side,style:Style) {
  const wood=style==='court',plush=style==='festival',modern=style==='modern'
  const top=wood||plush?lead.head:lead.head.children[1]
  const mesh=partner.handAnchor(side)
  const matrix=top.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
  const p=mesh.geometry.attributes.position
  const at=new Vector3()
  const x=wood?.096:plush||modern?0:.083
  const y=wood?.246:plush?.521:.387
  const z=plush?.001:0
  const [w,h,d,r]=wood?[.013,.0405,.037,.008]:plush?[.0845,.031,.0345,.018]:
    modern?[.087,.021,.02,.006]:[.0085,.028,.024,.004]
  let gap=Infinity
  for(let i=0;i<p.count;i++){
    at.fromBufferAttribute(p,i).applyMatrix4(matrix)
    const a=Math.abs(at.x+side*x)-w+r,b=Math.abs(at.y-y)-h+r,c=Math.abs(at.z-z)-d+r
    const distance=Math.hypot(Math.max(0,a),Math.max(0,b),Math.max(0,c))+Math.min(0,Math.max(a,b,c))-r
    gap=Math.min(gap,distance)
  }
  return gap*top.matrixWorld.getMaxScaleOnAxis()
}
