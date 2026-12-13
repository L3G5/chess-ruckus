import {Group} from 'three'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true,steps=1,file=false,diagonal=false) {
  const base=seed%2?0:56
  const lead=actor(style,base+3)
  const partner=actor(style,(base?0:56)+((seed&2)?2:5))
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'q',captured:'b',encore:true,seed,distance:diagonal?steps*Math.SQRT2:steps,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(file?(far?Math.PI:0):far?2.356:Math.PI/2)
  const tilt=file?.575:far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  // Only the path itself must be clear. Fill every other adjacent
  // square, including the one just beyond the bishop.
  if(crowded&&!diagonal)for(let z=-steps-1;z<=1;z++)for(let x=-1;x<=1;x++){
    if(!x&&z>=-steps&&z<=0)continue
    const extra=actor(style,[1,3,4,8][(z*3+x+40+(far?2:0))%4])
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    crowd.add(extra.root)
    observers.push(extra)
  }
  if(crowded&&diagonal)for(let a=-steps-1;a<=1;a++)for(let b=-steps-1;b<=1;b++){
    if(a===b&&a>=-steps&&a<=0||Math.abs(a-b)>2)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+40)%4])
    extra.root.position.set((a-b)*(far?-1:1)*Math.SQRT1_2,0,(a+b)*Math.SQRT1_2)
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
