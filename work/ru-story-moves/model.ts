import {Mesh,Vector3} from 'three'
import type {MoveSpec} from '../choreography'
import {sampleMove} from '../choreography'
import {gestureCue} from '../choreography/motion'
import {StageProps} from '../props'
import {presentProp} from '../ru-staging/props'
import {actor,styles} from '../ru-door-knock/model'

export {styles,studio} from '../ru-door-knock/model'
export type Style=(typeof styles)[number]

export function stage(style:Style,index:number,portrait:boolean,close=false){
  const lead=actor(style,index,close)
  if(portrait)lead.setPhoto('fixture')
  const props=new StageProps()
  const {role}=lead.piece
  const draw=(variant:number,mark:number,seed=43,tilt=.548,bearing=1.832)=>{
    const spec:MoveSpec={role,variant,seed,style,distance:role==='n'?Math.sqrt(5):1}
    const t=gestureCue(seed,mark)
    const original=sampleMove(spec,t)
    const {pose,bearing:angle}=presentProp(spec,t,original,bearing)??{pose:original,bearing}
    lead.root.position.set(0,pose.lift,0)
    lead.pose(pose,0,tilt,angle,Math.min(1,Math.min(t,1-t)*6))
    lead.root.updateMatrixWorld(true)
    props.update(spec,t,lead,pose,style,false,0)
    props.root.updateMatrixWorld(true)
    return pose
  }
  const locate=(name:string)=>{
    let match:Mesh|undefined
    props.root.traverseVisible(o=>{if(o.name===name&&o instanceof Mesh)match=o})
    if(!match)throw Error('Missing '+name)
    return match
  }
  const center=(name:string)=>new Vector3().setFromMatrixPosition(locate(name).matrixWorld)
  return {lead,props,draw,locate,center,dispose(){lead.dispose();props.dispose()}}
}
