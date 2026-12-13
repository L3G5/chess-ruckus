import {Match,type Turn} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {record} from '../../src/game/remarks'
import {Director} from '../writers-room'
import type {Piece} from '../chess'
import type {SetStyle} from '../../src/game/options'
import {gags,type Variation} from '../../src/game/reactions'
import {captureDialogue} from '../russian-comedy/pairs'

/** Replay the legal lines from the discovery review. Fix the draw of each
 * line so layout and browser comparisons are checking the same words. */
export function review(key:'pancake'|'filter'|'both',style:SetStyle='court'){
  const two=key==='both'
  const options={...defaults(),style,variant:two?'bughouse' as const:'standard' as const,
    players:'local' as const,lineup:'four' as const,speed:'normal' as const,sound:false,frequency:'often' as const}
  const match=new Match(options)
  const director=new Director(match.initial,undefined,style)
  const actor=(p:Piece)=>director.actor(p)
  const say=(turn:Turn,who:Piece[],script:string[])=>{
    turn.scene={lines:script.map((text,i)=>({speaker:who[i],square:turn.result.move.to,text}))}
    turn.remarks=record(turn.scene,match.moves(turn.board).length,actor)
  }
  const board=two?1:0
  if(two){
    const turn=match.push(0,{from:12,to:28},41)
    say(turn,[turn.result.piece],['Keep the deposit.'])
  }
  match.push(board,{from:12,to:28},41)
  if(key==='filter'){
    const black=match.push(board,{from:50,to:34},41)
    const mover=match.push(board,{from:11,to:27},42)
    say(mover,[mover.result.piece,black.result.piece],['How do I look on camera?','Hang on. There’s a crown filter.'])
    match.push(board,{from:34,to:27},42)
  }else{
    const reply=match.push(board,{from:52,to:36},41)
    const variant=gags.slap.findIndex(g=>g.id==='slap-ladushki') as Variation
    const stunt={kind:'slap' as const,variant,actor:reply.result.piece,target:match.positions[board].board[28]!}
    reply.scene={lines:[],stunt}
    reply.remarks=[]
    reply.reaction=gags.slap[variant].id
    match.push(board,{from:6,to:21},41)
    match.push(board,{from:62,to:45},41)
    const mover=match.push(board,{from:21,to:36},45)
    if(!mover.interlude)throw Error('Pancake scene unavailable')
    const script=captureDialogue.np[2]
    say(mover,[mover.result.piece,mover.result.captured!],[script.line,script.reply!])
    const last=match.push(board,{from:51,to:43},42)
    if(two)say(last,[last.result.piece],['Hang on. There’s a crown filter.'])
  }
  const opener=match.initial[0].board[14]!
  const prologue=record({lines:[{speaker:opener,square:14,text:'The rent just went up.'}]},0,actor)
  const remarks=[...prologue,...match.turns.flatMap(turn=>turn.remarks??[])]
  return {options,match,remarks}
}
