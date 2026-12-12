import { restPose, type Pose } from '../choreography/model'
import { clamp, finish } from '../choreography/motion'
import { Actor, type Play, type Seat } from '../ru-finale-acting/actor'
import { specials } from '../ru-variants'
import { postcards } from './postcards'
import { house } from './house'

type Script = typeof specials[number]
const scripts = new Map<string,Script>(specials.map(s=>[s.id,s]))
const plays:Record<Script['id'],Play> = {...postcards,...house}

/** Both face the audience at x = ±.57, bearing 0 and reveal 1.
 * t is the fraction through this zero-based line. */
export function variantPose(id:string,actor:Seat,line:number,t:number,seed:number):Pose{
  const scene=scripts.get(id)
  if(!scene||(actor!==0&&actor!==1)||!Number.isInteger(line)||line<0||line>=scene.lines.length)return restPose()
  const a=new Actor(scene,actor,line+(Number.isFinite(t)?clamp(t):0),seed)
  plays[scene.id](a)
  return finish(a.p,a.role)
}
