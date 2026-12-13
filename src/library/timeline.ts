import {ended,latest,series} from '../../work/russian-comedy/serials'
import type {BanterSettings} from '../../work/writers-room'
import {recordedStory} from '../game/serial'
import type {Turn} from '../game/match'

export function moveLabel(turn:Turn,bughouse:boolean){
  const prefix=bughouse?(turn.board?'B · ':'A · '):''
  const pos=turn.before
  return prefix+pos.fullmove+(pos.turn==='w'?'. ':'… ')+turn.result.san
}

// A room may have newer plies than the board that opened the viewer.
// Only navigate the turns actually played on this board in this round.
export function neighbors(turns:readonly Turn[],turn:Turn){
  const at=turns.indexOf(turn)
  if(at<0)return
  const same=(candidate:Turn)=>candidate.board===turn.board
  const first=turns.find(same)!
  let prev:Turn|undefined,next:Turn|undefined
  for(let i=at-1;i>=0;i--)if(same(turns[i])){prev=turns[i];break}
  for(let i=at+1;i<turns.length;i++)if(same(turns[i])){next=turns[i];break}
  return {first,prev,next}
}

// A capture can finish a three-part joke before the middle chapter.
// Read back from the ending so its earlier badges agree with it.
export function storyLabels(turns:readonly Turn[],settings:BanterSettings){
  const result=new Map<Turn,{name:string,step:number,total:number}>()
  const lengths=new Map<string,number>()
  for(let i=turns.length-1;i>=0;i--){
    const turn=turns[i]
    const chapter=recordedStory(turn,settings)
    if(!chapter)continue
    const {id,actor,steps}=chapter
    const key=[turn.board,id,actor.id,steps[0].seed].join('/')
    if(ended(latest(chapter)))lengths.set(key,steps.length)
    result.set(turn,{name:series.get(id)!.title[1],step:steps.length,total:lengths.get(key)??3})
  }
  return result
}

// An early replay still stops where the player left it. Offer a separate
// step to the finish once that same actor has actually delivered the joke.
export function laterEnding(turns:readonly Turn[],opening:Turn,settings:BanterSettings){
  const start=turns.indexOf(opening)
  const first=recordedStory(opening,settings)
  if(start<0||!first||ended(latest(first)))return
  for(let i=start+1;i<turns.length;i++){
    const turn=turns[i]
    if(turn.board!==opening.board)continue
    const part=recordedStory(turn,settings)
    if(part&&part.id===first.id&&part.actor.id===first.actor.id&&ended(latest(part))&&
      first.steps.every((step,i)=>part.steps[i]?.seed===step.seed&&part.steps[i].moment===step.moment))return turn
  }
}
