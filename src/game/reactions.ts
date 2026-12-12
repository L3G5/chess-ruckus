import type { Reaction, Role, Side } from '../../work/choreography/model'
import { sampleReaction } from '../../work/choreography/reactions'
import { sampleAside } from '../../work/double-acts'
import { samplePratfall } from '../../work/pratfalls'
import type { Stunt } from '../../work/writers-room'
import type { Turn } from './match'

export type Variation=1|2
export const gags={
  slap:[
    {id:'slap',title:'A swing and a miss'},
    {id:'slap-clap',title:'The mosquito clap'},
    {id:'slap-return',title:'Return to sender'},
  ],
  mock:[
    {id:'mock',title:'Behind her back'},
    {id:'mock-crown',title:'One size fits Her'},
    {id:'mock-bow',title:'A command performance'},
  ],
} as const

export type PlayedReaction='rude'|'alarm'|'mate'|(typeof gags)[keyof typeof gags][number]['id']

/** Deal each of the three paired routines once per cycle. The saved history
 * determines the remaining choices after an undo, redo or replacement move. */
export function nextGag(turns:Turn[],kind:Stunt['kind'],seed:number):Variation|undefined {
  if(kind==='rude')return
  const pool=gags[kind]
  const history=turns.filter(t=>t.reaction&&pool.some(v=>v.id===t.reaction))
  const skip=history.slice(-Math.max(1,history.length%pool.length))
  const choices=pool.map((_,i)=>i).filter(i=>!skip.some(t=>t.reaction===pool[i].id))
  const drawn=choices[(seed>>>0)%choices.length]
  return drawn===1||drawn===2?drawn:undefined
}

export function playedGag(stunt:Stunt) {
  return stunt.kind==='rude'?'rude':gags[stunt.kind][stunt.variant??0].id
}

/** Both actors use the same variation clock in the live game and theatre. */
export function performance(kind:Reaction,role:Role,seed:number,t:number,side:Side,variant?:Variation,name?:string){
  if(kind==='talk'&&name) return sampleAside(role,seed,t,name)
  if(variant&&(kind==='slap'||kind==='dodge'||kind==='mock'||kind==='glare')){
    return samplePratfall(kind,variant,t,side)
  }
  return sampleReaction(kind,role,seed,t,side)
}
