import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// A pair of rook lifts for each colour. All four rooks leave their
// corners before the first capture. The order fixes a double capture.
const lifts='a2a4 h7h5 a1a3 h8h6 h2h4 a7a5 h1h3 a8a6 '
export const openings={
 reply:lifts+'a3b3 h6b6 b3b6 a6b6',
 edge:lifts+'a3f3 h6f6 h3g3 f6f3 g3f3',
 centre:lifts+'a3e3 h6e6 h3g3 e6e5 g3g5 a6e6 g5e5 e6e5',
 far:lifts+'a3g3 h6g6 g3g6 a6g6',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  // These last seeds also select the same take when isolating the
  // final position for the live camera and dialogue review.
  const last={reply:56,edge:42,centre:63,far:68}[key]
  const first=key==='edge'||key==='centre'?last:41
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'rr',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
