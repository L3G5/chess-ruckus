import type { Piece, Position, Role } from '../../work/chess'
import type { GroupTake } from '../../work/russian-comedy/ties'
import { tiePose } from '../../work/ru-tie-acting'
import { ensemblePose } from '../../work/ru-ensemble'
import type { SetStyle } from '../game/options'
import { entrance } from '../art/show'
import { center, type FrameSource } from '../art/stage'

/** Put two witnesses on each side of the argument. When fewer survive in
 * a match, pull in the camera instead of summoning a captured piece. */
export function supportingCast(position:Position,lead:Piece,king:Piece,seed:number){
  const board:(Piece|null)[]=Array(64).fill(null)
  board[27]=lead
  board[28]=king
  const places=new Map([[lead.id,[-.55,.53]],[king.id,[.55,.53]]])
  const roles:Role[]=['r','b','q','n','k']
  let wings=0
  for(const principal of [lead,king]){
    const side=principal===lead?-1:1
    const candidates=position.board.filter((p):p is Piece=>!!p&&p.color===principal.color&&p.id!==principal.id)
    const select=(role:Role)=>{
      const index=candidates.findIndex(p=>p.role===role)
      if(index!==-1)return candidates.splice(index,1)[0]
    }
    const front=select('p')
    const index=((seed>>>0)+(side>0?2:0))%roles.length
    const back=select(roles[index])??candidates.find(p=>p.role!=='p')??candidates[0]
    if(front&&back){
      places.set(front.id,[side*1.66,.30])
      board[side<0?26:29]=front
    }
    const witness=back??front
    if(witness){
      places.set(witness.id,[side*(front&&back?1.10:1.36),-.69])
      board[side<0?34:37]=witness
      wings=Math.max(wings,front&&back?2:1)
    }
  }
  return {board,places,wings}
}

export function groupFrames(cast:ReturnType<typeof supportingCast>,lead:Piece,style:SetStyle,
                           take:GroupTake,mate:boolean,t:number):FrameSource{
  return model=>{
    const {piece,seed}=model
    const [x,z]=cast.places.get(piece.id)!
    const at=center(27)
    at.x=x
    at.z=z
    const first=piece.color===lead.color
    const reaction=first?(mate?'cheer':'check'):(mate?'mate':'alarm')
    const pose=typeof take==='string'?tiePose(take,piece.role,seed,t,first,style):
      ensemblePose(reaction,piece.role,seed,t,take,style)
    return {pose,at,bearing:0,reveal:entrance(t)}
  }
}
