import { createPosition } from '../chess/fen'
import type { Piece, Role } from '../chess/types'
import { companyFor } from '../writers-room/cast'

// Rehearse the travelling piece with the king of the receiving board.
// Use the real appearance assignment on the shuffled home ranks.
const rows: Record<string,number> = {
  'house-king':0,'house-rook':79,'house-swap':3,
  'house-across':709,'house-long':407,'house-standard':518,
}

export function duo(id:string,cast:readonly [Role,Role],reverse:boolean):[Piece,Piece] {
  const color=reverse?'b':'w'
  if(id.startsWith('postcard-')){
    const home=createPosition('bughouse',518,reverse?'A':'B')
    const away=createPosition('bughouse',518,reverse?'B':'A')
    const visitors=away.board.filter(q=>q?.color===color&&q.role===cast[0])
    return [visitors[reverse?visitors.length-1:0]!,home.board.find(q=>q?.color===color&&q.role==='k')!]
  }
  const home=createPosition('chess960',rows[id])
  companyFor(home)
  const wing=id==='house-long'?'queen':'king'
  const king=home.board.find(q=>q?.color===color&&q.role==='k')!
  return [king,home.board[home.castling[color][wing]!]!]
}
