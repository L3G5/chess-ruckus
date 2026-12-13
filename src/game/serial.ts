import {storyVariant} from '../../work/choreography/routines'
import { kingSquare, type Piece } from '../../work/chess'
import { serials } from '../../work/ru-serials'
import { dialogue, ended, latest, series, type Chapter, type Moment, type SerialId } from '../../work/russian-comedy/serials'
import type { RecentLines } from '../../work/writers-room/recent'
import type { BanterSettings } from '../../work/writers-room'
import type { Turn } from './match'
import { audible } from './remarks'

/** A proposed setup that ran into a cooldown is no reason for the next
 * move to deliver a punchline. Only the accepted record advances a story. */
export function performed(turn:Turn){
  const part=turn.scene?.serial
  if(!part)return
  const line=turn.remarks?.[0]
  if(line?.piece.id===part.actor.id&&line.text===dialogue(part.id,latest(part).moment)?.[1])return part
}

/** A bystander can tell the middle chapter, but should never put the
 * prop in the hands of the piece whose turn it happens to be. */
export function stageStoryMove(turn:Turn){
  const chapter=turn.scene?.serial
  if(turn.routine===undefined||!chapter||turn.result.piece.id!==chapter.actor.id)return
  const variant=storyVariant(chapter.actor.role,chapter.id)
  if(variant!==undefined)turn.routine=variant
}

export function recordedStory(turn:Turn|undefined,settings:BanterSettings){
  return turn&&audible(turn.remarks,settings).length?performed(turn):undefined
}

type Active={part:Chapter,at:number}

function progress(turns:readonly Turn[],turn:Turn){
  const active=new Map<string,Active>()
  const told=new Set<SerialId>()
  const actors=new Set<string>()
  let lastStart=-Infinity
  for(const [i,previous] of turns.entries()){
    if(previous===turn)break
    const {piece,captured,move}=previous.result
    if(captured)active.delete(captured.id)
    if(move.promotion||move.drop)active.delete(piece.id)
    const part=performed(previous)
    if(!part)continue
    const step=latest(part)
    actors.add(part.actor.id)
    told.add(part.id)
    if(step.moment==='setup')lastStart=i
    if(ended(step))active.delete(part.actor.id)
    else active.set(part.actor.id,{part,at:i})
  }
  for(const [id,s] of active)if(turns.length-s.at>30)active.delete(id)
  return {active,told,actors,lastStart}
}

function draw(id:string,seed:number){
  let k=seed^0x9875c15
  for(const ch of id)k=Math.imul(k^ch.charCodeAt(0),16777619)
  k=Math.imul(k^(k>>>16),0x7feb352d)
  k=Math.imul(k^(k>>>15),0x846ca68b)
  return (k^(k>>>16))>>>0
}

/** The chess result chooses the ending. Announce an exit before sending an
 * actor across a Bughouse board, and never hand a half-told anecdote to a
 * promotion or a different piece wearing the same costume. */
export function proposeChapter(turns:readonly Turn[],turn:Turn,settings:BanterSettings,recent?:RecentLines):Chapter|undefined{
  const {result:{piece,position,move,captured,status},seed}=turn
  if(settings.frequency==='off'||status.over||move.castle||move.drop||move.promotion)return
  const {active,told,actors,lastStart}=progress(turns,turn)
  const next=(actor:Piece,moment:Moment)=>{
    const part=active.get(actor.id)?.part
    if(!part||series.get(part.id)!.role!==actor.role||!dialogue(part.id,moment))return
    return {actor,id:part.id,steps:[...part.steps,{moment,seed}]}
  }
  if(status.check){
    const checked=position.board[kingSquare(position)]!
    const answer=next(checked,'check')
    if(answer)return answer
  }
  if(captured){
    const exit=next(captured,'taken')
    if(exit)return exit
    return next(piece,'take')
  }
  if(status.check||piece.promoted)return
  const previous=active.get(piece.id)?.part
  if(previous)return next(piece,latest(previous).moment==='setup'?'middle':'move')
  // If a character has been left standing for several turns, let them
  // inspect their own prop during a quiet move by someone else. Never finish
  // a story from the sidelines. That depends on the actual chess result.
  for(const {part,at} of active.values()){
    if(latest(part).moment!=='setup'||turns.length-1-at<5)continue
    const waiting=position.board.find(p=>p?.id===part.actor.id)
    if(waiting&&draw(part.actor.id,seed)%4===0)return next(waiting,'middle')
  }
  // At most one active anecdote per side, with a few moves between starts.
  if(actors.has(piece.id)||turns.length-1-lastStart<6||
    [...active.values()].some(a=>a.part.actor.color===piece.color))return
  // Prefer a different anecdote from the same role on a rematch. A
  // previous chapter on this board always keeps its own ending above.
  const choices=serials.filter(s=>s.role===piece.role&&!told.has(s.id)&&!recent?.last({line:s.setup[1]}))
  if(!choices.length)return
  const choice=draw(piece.id,seed)
  if(choice%100>=54)return
  const {id}=choices[(choice>>>8)%choices.length]
  return {id,actor:piece,steps:[{moment:'setup',seed}]}
}
