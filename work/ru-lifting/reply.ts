import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Both queens can sweep a whole rank without exchanging any pawns.
// Only the first opposing rook is missing on the way to this capture.
const lead='e2e4 h7h5 d1f3 h8h6 a2a3 h6f6 f3f6 '
export const openings={
 reply:'a2a3 e7e5 h2h4 d8f6 h1h3 a7a6 h3f3 f6f3 a3a4 f3b3 a1a3 b3a3',
 edge:lead+'b7b5 f6b6 a7a6 b6b7 g7g6 b7a8',
 centre:lead+'a7a5 f6e5 a8a6 d2d3 a6e6 e5e6',
 far:lead+'a7a5 f6g6 a8a6 g6a6',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  // These last seeds also select the same take when isolating the
  // final position for the live camera and dialogue review.
  const last=key==='reply'?45:47
  const first=key==='reply'?41:42
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'qr',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
