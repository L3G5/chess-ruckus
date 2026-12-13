import { kingSquare } from '../../work/chess'
import { arrivals, checks, nextVisit, previousVisit, type DeliveryCue } from '../../work/russian-comedy/deliveries'
import type { BanterSettings } from '../../work/writers-room'
import { recordedAct } from './exchange'
import type { Turn } from './match'

/** On a drop, a promotion is history. The captured actor and its pawn
 * have the same ID. Only the capture that filled this pocket counts. */
export function lostCrown(turns:readonly Turn[],turn:Turn){
  if(turn.result.move.drop!=='p')return false
  const index=turns.indexOf(turn)
  for(let i=(index<0?turns.length:index)-1;i>=0;i--){
    const capture=turns[i].result.captured
    if(capture?.id===turn.result.piece.id)return !!capture.promoted
  }
  return false
}

/** A turn on A can lie between two visits to B. Each king remembers only
 * his own conversations. Read the played record so undo cannot leave a
 * ghost punchline, and do not fill gaps from the other player's settings. */
export function proposeDelivery(turns:readonly Turn[],turn:Turn,settings:BanterSettings):DeliveryCue|undefined {
  const {move,status,position,piece}=turn.result
  const role=move.drop
  if(!role||role==='k'||position.variant!=='bughouse'||status.over||settings.frequency==='off')return
  if(status.check)return {key:checks[role]}
  if(lostCrown(turns,turn))return {key:'crownBack'}
  const king=position.board[kingSquare(position,piece.color)]!
  const index=turns.indexOf(turn)
  for(let i=(index<0?turns.length:index)-1;i>=0;i--){
    const visit=turns[i]
    if(visit.board!==turn.board||visit.result.piece.id!==piece.id)continue
    if(visit.result.move.promotion)break
    if(!visit.result.move.drop)continue
    const act=recordedAct(visit,settings)
    if(!act)continue
    const [a,b]=act.cast
    if(a.id!==piece.id||a.color!==piece.color||a.role!==role||b.id!==king.id||b.color!==king.color)continue
    if(previousVisit(act.key)||act.key==='crownBack')break
    const key=nextVisit(act.key)
    if(key&&(act.key===arrivals[role]||act.key==='deliver'))return {key,row:act.row}
  }
  // One game in five would be too coarse. Draw independently for each
  // arrival, including when one role keeps going through the same pocket.
  return {key:(turn.seed>>>0)%5===0?'deliver':arrivals[role]}
}

/** The scorebook links two real passages, never an unplayed ending.
 * The same row can have many different guests across the two boards. */
export function linkedVisit(turns:readonly Turn[],turn:Turn,settings:BanterSettings){
  const act=recordedAct(turn,settings)
  if(!act)return
  const next=nextVisit(act.key)
  const key=next??previousVisit(act.key)
  const index=turns.indexOf(turn)
  if(!key||index<0)return
  const direction=next?1:-1
  for(let i=index+direction;i>=0&&i<turns.length;i+=direction){
    const other=turns[i]
    if(other.board!==turn.board||!other.result.move.drop||other.result.piece.id!==act.cast[0].id)continue
    const pair=recordedAct(other,settings)
    if(!pair||pair.key!==key||pair.row!==act.row)continue
    if(pair.cast.every((p,n)=>{
      const member=act.cast[n]
      return member.id===p.id&&member.role===p.role&&member.color===p.color
    }))return other
  }
}
