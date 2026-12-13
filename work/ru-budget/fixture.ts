import {Group} from 'three'
import {Player} from '../../src/art/player'
import type {Piece} from '../chess'
import type {Figure} from '../../src/art/carved'
import {restPose,sampleMove,sampleVictim,type MoveSpec,type Side} from '../choreography'
import {StageProps} from '../props'
import {actor,styles} from '../ru-door-knock/model'

type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true,file=false,diagonal=false,promoted?:Piece) {
  const steps=1
  const base=promoted?(promoted.color==='w'?56:0):seed%2?0:56
  const lead=actor(style,base+4)
  const partner=promoted&&(style==='modern'||style==='medieval')?new Player(promoted,style):actor(style,(base?0:56)+3)
  if(photo){
    lead.setPhoto('fixture')
    partner.setPhoto('fixture')
  }
  const spec:MoveSpec={role:'k',captured:'q',encore:true,seed,distance:diagonal?Math.SQRT2:1,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(file?(far?Math.PI:0):far?2.356:Math.PI/2)
  const tilt=file?.575:far?.62:.221
  const crowd=new Group()
  const observers:Figure[]=[]
  // Keep only the travel line free. Neighbours along a diagonal
  // sit half a diagonal away, close to both actors and the swinging sleeves.
  if(crowded)for(let row=-steps-1;row<=1;row++)for(let column=diagonal?-steps-1:-1;column<=1;column++){
    if(column===(diagonal?row:0)&&row>=-steps&&row<=0)continue
    const x=diagonal?(column-row)/Math.SQRT2:column
    const z=diagonal?(column+row)/Math.SQRT2:row
    if(Math.abs(x)>1.5)continue
    const extra=actor(style,[1,3,4,8][(row*3+column+40+(far?2:0))%4])
    extra.root.position.set(x,0,z)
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
