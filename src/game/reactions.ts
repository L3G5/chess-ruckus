import type { Reaction, Role, Side } from '../../work/choreography/model'
import { sampleReaction } from '../../work/choreography/reactions'
import { sampleAside } from '../../work/double-acts'
import { samplePratfall } from '../../work/pratfalls'
import type { Stunt,Scene } from '../../work/writers-room'
import { tied,type TieClip } from '../../work/russian-comedy/ties'
import { company,type GroupClip } from '../../work/russian-comedy/chorus'
import type { Turn } from './match'

import { street } from '../../work/ru-street'
import { streetPose } from '../../work/ru-street-acting'
import { streetScene, type Variation } from '../../work/russian-comedy/street'
export type { Variation }
export const gags={
  slap:[
    {id:'slap',title:'A swing and a miss'},
    {id:'slap-clap',title:'The mosquito clap'},
    {id:'slap-return',title:'Return to sender'},
    ...street.slap.map(s=>({id:('slap-'+s.id) as `slap-${typeof s.id}`,title:s.title[1]})),
  ],
  mock:[
    {id:'mock',title:'Behind her back'},
    {id:'mock-crown',title:'One size fits Her'},
    {id:'mock-bow',title:'A command performance'},
    ...street.mock.map(s=>({id:('mock-'+s.id) as `mock-${typeof s.id}`,title:s.title[1]})),
  ],
} as const

export type PlayedReaction=GroupClip|TieClip|'rude'|'alarm'|'mate'|(typeof gags)[keyof typeof gags][number]['id']

/** Deal each of the ten paired routines once per cycle. The saved history
 * determines the remaining choices after an undo, redo or replacement move. */
export function nextGag(turns:Turn[],kind:Stunt['kind'],seed:number):Variation|undefined {
  if(kind==='rude')return
  const pool=gags[kind]
  const history=turns.filter(t=>t.reaction&&pool.some(v=>v.id===t.reaction))
  const skip=history.slice(-Math.max(1,history.length%pool.length))
  const choices=pool.map((_,i)=>i).filter(i=>!skip.some(t=>t.reaction===pool[i].id))
  const drawn=choices[(seed>>>0)%choices.length]
  return drawn?drawn as Variation:undefined
}

export function playedGag(stunt:Stunt) {
  return stunt.kind==='rude'?'rude':gags[stunt.kind][stunt.variant??0].id
}

/** The visible landing and an instant rejoin use the same reaction. */
export function reactionFor(turn:Turn,scene?:Scene|null):PlayedReaction|undefined {
  const {status}=turn.result
  const mate=status.reason==='checkmate'
  return turn.tie?tied(turn.tie).id:status.check?
    turn.ensemble!==undefined?company(turn.ensemble,mate).id:mate?'mate':'alarm':
    scene?.stunt?playedGag(scene.stunt):undefined
}

/** Both actors use the same variation clock in the live game and theatre. */
export function performance(kind:Reaction,role:Role,seed:number,t:number,side:Side,variant?:Variation,name?:string){
  if(kind==='talk'&&name) return sampleAside(role,seed,t,name)
  if(variant&&(kind==='slap'||kind==='dodge'||kind==='mock'||kind==='glare')){
    if(variant===1||variant===2)return samplePratfall(kind,variant,t,side)
    return streetPose(streetScene(kind,variant)!.id,kind==='dodge'||kind==='glare'?1:0,t,side,seed)
  }
  return sampleReaction(kind,role,seed,t,side)
}
