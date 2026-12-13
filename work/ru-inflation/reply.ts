import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// The only missing piece in these approaches is the first pawn.
// End on a diagonal, rank and file with the rest of the cast in place.
export const openings={
 reply:'d2d4 h7h5 e2e4 f7f6 e4e5 e8f7 e5e6 f7e6 g2g4 e6f7 g4g5 b7b6 g5g6 f7g6',
 edge:'h2h4 d7d5 c2c3 h7h5 c3c4 b8a6 g2g4 d5d4 e2e4 g8h6 e1e2 d4d3 e2e3 f7f5 e3f4 g7g5 f4g5 e7e5 g5h5',
 centre:'d2d3 c7c5 e1d2 c5c4 d2c3 e7e5 c3c4 e5e4 c4c3 g8h6 c3d2 e4e3 d2e3',
 far:'d2d4 f7f5 e1d2 f5f4 d2d3 f4f3 d3e4 e7e5 e4e5 c7c6 e5f4 g7g5 f4f3',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  // These last seeds also select the same take when isolating the
  // final position for the live camera and dialogue review.
  const last={reply:41,edge:48,centre:47,far:48}[key]
  const first={reply:41,edge:45,centre:47,far:41}[key]
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'kp',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
