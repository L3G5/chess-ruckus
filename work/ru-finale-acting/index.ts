import { restPose, type Pose } from '../choreography/model'
import { clamp, finish } from '../choreography/motion'
import { finales } from '../ru-finales'
import { Actor, type Book, type Script, type Seat } from './actor'
import { mates } from './mates'
import { tricks } from './tricks'
import { kings } from './kings'

const scripts=new Map<string,Script>(finales.map(s=>[s.id,s]))
const plays:Required<Book>={...mates,...tricks,...kings}

function play(id:string,actor:Seat,line:number,t:number,seed:number){
  const scene=scripts.get(id)
  if(!scene||(actor!==0&&actor!==1)||!Number.isInteger(line)||line<0||line>=scene.lines.length)return
  const act=plays[scene.id]
  if(!act)return
  const a=new Actor(scene,actor,line+(Number.isFinite(t)?clamp(t):0),seed)
  act(a)
  return a
}

/** Zero based lines. Use bearing 0, reveal 1 and a single seed for the scene. */
export function finalePose(id:string,actor:Seat,line:number,t:number,seed:number):Pose{
  const a=play(id,actor,line,t,seed)
  return a?finish(a.p,a.role):restPose()
}

/** Add to world X,Z from marks (-.57,0) and (+.57,0). */
export function finaleOffset(id:string,actor:Seat,line:number,t:number,seed:number):[number,number]{
  const a=play(id,actor,line,t,seed)
  return a?[a.x,a.z]:[0,0]
}
