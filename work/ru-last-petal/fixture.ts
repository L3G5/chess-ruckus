import { Group } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { StageProps } from '../props'
import { actor, styles } from '../ru-door-knock/model'
type Style=(typeof styles)[number]

export function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded=true) {
  const base=seed%2?0:56
  const queen=actor(style,base+3)
  const pawn=actor(style,(base?8:48)+(seed&7))
  if(photo){
    queen.setPhoto('local-fixture')
    pawn.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'q',captured:'p',seed,distance:far?Math.SQRT2:1,cameraSide:side,crowded,style,photo}
  const props=new StageProps()
  const heading=side*(far?1.23:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  // One neighbor on each square around the arrival. Repeat with
  // both file and diagonal captures.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!crowded||(!a&&!b)||(a===(far?-1:0)&&b===-1))continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=far?(a-b)*Math.SQRT1_2:a
    const z=far?(a+b)*Math.SQRT1_2:b
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  function pose(t:number, reverse=false){
    props.clear()
    for(const model of reverse?[pawn,queen]:[queen,pawn]){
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
  return {pose,spec,queen,pawn,props,crowd:group,dispose(){
    for(const actor of [queen,pawn,...observers])actor.dispose()
    props.dispose()
  }}
}
