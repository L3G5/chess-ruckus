import { kingSquare, opposite, type Piece, type Position } from '../../work/chess'
import { attacks } from '../../work/chess/legal'
import { KING } from '../../work/chess/geometry'
import type { FinaleId } from '../../work/russian-comedy/finales'
import type { Match, Turn } from './match'

export type Curtain={id:FinaleId,lead:Piece,partner:Piece,seed:number}

function specialMate(position:Position,check:number,last?:Turn):FinaleId|undefined {
  const {board,turn}=position,king=kingSquare(position),actor=board[check]!
  const move=last?.result.move
  if(move?.promotion==='n'&&move.to===check)return 'hatch'
  if(move?.castle&&move.rookTo===check)return 'castle'
  if(actor.role==='n'&&KING[king].every(square=>board[square]?.color===turn))return 'smother'
  if(!last||!move||actor.role!=='q'||move.to!==check||position.variant!=='standard')return
  // The shape of the mate matters. A queen delivering any early checkmate
  // in Chess960 doesn't automatically make it a lesson at the blackboard.
  if(last.before.fullmove===2&&turn==='w'&&king===4&&check===31&&move.from===59)return 'fool'
  if(last.before.fullmove<=5&&check===(turn==='b'?53:13)&&king===(turn==='b'?60:4)&&
    last.result.captured?.role==='p'&&board.some((p,s)=>p?.role==='b'&&p.color===actor.color&&
      attacks(board,s,'b',actor.color,check)))return 'scholar'
}

/** Pick the people from the board on which the result was decided. In a
 * discovered mate the actor is often not the piece that just moved. */
export function curtainFor(match:Match):Curtain|undefined{
  const result=match.outcome
  if(!result)return
  const {reason,board,winner}=result
  const pos=match.positions[board],last=match.last(board)
  const first=winner??opposite(pos.turn)
  const lead=pos.board[kingSquare(pos,first)]!
  const partner=pos.board[kingSquare(pos,opposite(first))]!
  const seed=last?.seed??42
  const kings=(id:FinaleId):Curtain=>({id,lead,partner,seed})
  if(reason!=='checkmate'){
    const drawn={resign:'resign',stalemate:'quiet',threefold:'repeat','fifty-move':'fifty',insufficient:'bare'} as const
    return kings(drawn[reason])
  }
  if(pos.variant==='bughouse'&&last?.result.move.drop)return kings('rush')
  const target=kingSquare(pos,pos.turn)
  const checks=pos.board.flatMap((p,s)=>p?.color===first&&attacks(pos.board,s,p.role,first,target)?[s]:[])
  if(checks.length>1)return kings('double')
  const checking=pos.board[checks[0]]
  if(!checking||checking.role==='k')return
  const id=specialMate(pos,checks[0],last)??`mate-${checking.role}`
  return {id,lead:checking,partner,seed}
}
