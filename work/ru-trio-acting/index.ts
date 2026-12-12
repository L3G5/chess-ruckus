import { restPose, type Pose } from '../choreography/model'
import { clamp } from '../choreography/motion'
import { trios } from '../ru-trios'
import { Actor, type Book, type Script, type Seat } from './actor'
import { rail } from './rail'
import { chase } from './chase'
import { court } from './court'
import { echo } from './echo'

const scripts=new Map<string,Script>(trios.map(s=>[s.id,s]))
const plays:Book={...rail,...chase,...court,...echo}

function play(id:string,actor:Seat,line:number,t:number,seed:number){
  const scene=scripts.get(id)
  if(!scene||!Number.isInteger(actor)||actor<0||actor>2||
    !Number.isInteger(line)||line<0||line>=scene.lines.length)return
  const act=plays[scene.id]
  if(!act)return
  const a=new Actor(scene,actor,line+(Number.isFinite(t)?clamp(t):0),seed)
  if(id!=='mirror'||actor===0)a.breathe()
  act(a)
  return a
}

/** Use bearing zero and reveal one for each actor. Line numbers start at zero. */
export function trioPose(id:string,actor:Seat,line:number,t:number,seed:number):Pose{
  return play(id,actor,line,t,seed)?.pose()??restPose()
}

/** Add the two deltas to world X and Z from marks (-1.14,0), (0,0), (1.14,0). */
export function trioOffset(id:string,actor:Seat,line:number,t:number,seed:number):[number,number]{
  const a=play(id,actor,line,t,seed)
  return a?[a.x,a.z]:[0,0]
}
