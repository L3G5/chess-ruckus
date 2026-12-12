import { attacks, kingSquare } from '../../work/chess/legal'
import type { Turn } from '../game/match'
import type { StoryId } from '../../work/russian-comedy/stories'
import type { TrioId } from '../../work/russian-comedy/trios'

type Programme=`a-${StoryId}`|`t-${TrioId}`

/** An invitation in the replay, never a pause in a match. Use only the
 * history up to this turn. Watching a past move must give nothing away. */
export function inspired(turns:readonly Turn[],turn:Turn):Programme|undefined{
  const {result:{piece,move,captured,position,status},before,board}=turn
  const {color}=piece
  const pos=position.board
  const to=move.to
  const k=kingSquare(position)
  const role=pos[to]!.role
  const i=turns.indexOf(turn)
  const past=i<0?[]:turns.slice(0,i)
  const previous=past.filter(t=>t.board===board)
  const last=previous.at(-1)?.result
  if(status.reason==='threefold')return 'a-curtain-call'
  if(status.reason==='insufficient')return 'a-lights-out'
  if(move.castle){
    // The story expressly names g1. A motionless king on c1 or g8 gets
    // a different castling sketch.
    if(move.from===6&&to===6)return 't-snooze'
    return move.castle==='queen'?'a-short-or-long':'a-office-hours'
  }
  if(before.variant==='bughouse'){
    const delivery=(id:string)=>past.findLast(t=>t.board!==board&&t.result.captured?.id===id)
    const previousTrip=move.drop?delivery(piece.id):captured?delivery(captured.id):undefined
    if(captured?.promoted&&captured.role==='q'||move.drop&&previousTrip?.result.captured?.promoted&&
      previousTrip.result.captured.role==='q')return 't-promotion'
    if(captured?.role==='p'&&previousTrip||move.drop==='p'&&past.filter(t=>t.result.captured?.id===piece.id).length>1)
      return 't-shuttle'
    if(captured?.role==='n'||move.drop==='n')return 't-hitch'
  }
  if(move.promotion==='n')return 't-pony'
  if(move.promotion==='q')return 'a-screen-test'
  const threatens=(square:number)=>attacks(pos,to,role,color,square)
  if(status.check){
    if(role==='p'&&pos.some((p,sq)=>p?.role==='r'&&p.color===color&&attacks(pos,sq,'r',color,k)))return 't-portrait'
    if(role==='n'&&threatens(k)&&pos.some((p,sq)=>p?.role==='q'&&p.color!==color&&threatens(sq)))return 'a-fork'
    if(role==='b'&&threatens(k))return 'a-eye-test'
  }
  if(captured?.role==='n'&&captured.id===last?.piece.id)return 't-textbook'
  if(role==='b'&&captured&&((to^(to>>3))&1)===0)return 't-witness'
  if(before.variant==='chess960'){
    if(move.from!==null&&last&&last.move.from!==null&&piece.role===last.piece.role&&
        (move.from^56)===last.move.from&&(to^56)===last.move.to)return 't-mirror'
    if(!previous.length)return 't-hide'
  }
  if(role==='p'||role==='k'){
    const own=kingSquare(position,color)
    const dx=Math.abs((k&7)-(own&7)),dy=Math.abs((k>>3)-(own>>3))
    const mid=(k+own)/2
    if((dx===2||dy===2)&&!(dx%2||dy%2)&&pos[mid]?.role==='p'&&(to===mid||role==='k'))return 't-compartment'
  }
  if(role==='k'&&!captured&&previous.at(-2)?.result.piece.id===piece.id&&
      previous.at(-2)?.result.move.from===to)return 't-cough'
  if(!captured&&role==='p'&&(to>>3)===(color==='w'?6:1))return 'a-farewell'
  if(role==='p'&&captured?.role==='n')return 'a-just-asking'
  if(role==='r'&&captured?.role==='r')return 'a-roof-leak'
  if(role==='n'&&captured?.role==='b')return 'a-pastry-case'
  if(role==='n'&&captured?.role==='n')return 'a-counting-pawns'
  if(role==='n'&&captured?.role==='q'||role==='q'&&captured?.role==='n')return 'a-pas-de-deux'
  if(captured?.role==='p'&&pos.filter(p=>p?.role==='p').length===1)return 'a-anonymous'
}
