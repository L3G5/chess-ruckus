import type { Actor, BanterSettings, TableAct } from '../../work/writers-room'
import type { Piece } from '../../work/chess'
import { personalSequence, type PersonalAct } from '../../work/russian-comedy/personal'
import { scorePersonal } from '../../work/ru-personal-foley'
import { scoreLive } from '../../work/ru-stage-foley'
import { livePose } from '../../work/ru-live-acting'
import { liveSequence, shortScripts, type Part } from '../../work/russian-comedy/stories'
import type { Turn } from './match'
import { audible } from './remarks'

/** The board has other things to read. Stretch the two lines a little,
 * keeping each sound and gesture on its landmark inside that line. */
export function prepareExchange(act:TableAct|PersonalAct,seed:number,actor:(p:Piece)=>Actor){
  const {cast}=act
  const voice=(i:Part)=>({role:cast[i].role,name:actor(cast[i]).name})
  if(!act.key){
    const {beats,duration}=personalSequence(act.name,act.era)
    // Use the same sound decisions on the board and through a seek or
    // replay. The return lives on the third beat with its original seed.
    const score=scorePersonal(act.name,act.era,act.seed,beats,[voice(0),voice(1)],duration)
    return {act,seed:act.seed,beats,score,duration:act.returning?beats[2].duration:beats[2].start}
  }
  const {key,row}=act
  const beats=liveSequence(key,row).beats
  let duration=0
  for(const beat of beats){
    beat.start=duration
    beat.duration=1420+Math.max(10,beat.ru.length,beat.en.length)*40
    duration+=beat.duration
  }
  const score=scoreLive(key,row,seed,beats,[voice(0),voice(1)],duration)
  return {act,seed,beats,score,duration}
}

export type Performance=ReturnType<typeof prepareExchange>

/** In the library the actors have 1.14 squares of elbow room. On the
 * board an adjacent pair needs to keep their hands closer to the chest. */
export function boardPose(key:TableAct['key'],row:number,part:Part,line:Part,t:number,side:1|-1,seed:number){
  const pose=livePose(key,row,part,line,t,side,seed)
  const w=Math.max(0,Math.min(1,(t+line)*6,(2-line-t)*6))
  const reveal=w*w*(3-2*w)
  pose.aim*=reveal
  pose.yaw*=reveal
  pose.headYaw*=reveal
  pose.headPitch*=reveal
  const receive=key==='promotion'&&row===7 // asking for the old pawn back
  for(const s of [-1,1] as const){
    const hand=s===1?pose.right:pose.left
    hand.x=(receive?.69:.77)*hand.x-(receive?.074:.044)*s
    hand.z*=receive?.69:.8
    hand.scale*=receive?.82:.92
  }
  return {pose,reveal}
}

/** The actor may have been cast but lost a turn to the cooldown. A replay
 * is available only for a pair the audience actually got to hear. */
export function recordedAct(turn:Turn|undefined,settings:BanterSettings){
  const act=turn?.scene?.exchange
  if(!act||act.key==='rude'&&(!settings.cheeky||!settings.antics))return
  const lines=audible(turn?.remarks,settings)
  if(lines.length!==2)return
  const script=shortScripts[act.key][act.row]
  if(!script||script.line!==lines[0].text||script.reply!==lines[1].text)return
  const order=script.lead==='actor'?[0,1]:[1,0]
  if(lines.every((line,i)=>line.piece.id===act.cast[order[i]].id))return act
}
