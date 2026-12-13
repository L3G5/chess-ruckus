import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// A pair of rook lifts, then a pair of bishop captures. Keep the other
// twenty-nine pieces so the scene has to work inside a crowded opening.
export const openings={
  reply:'a2a4 h7h5 a1a3 h8h6 d2d4 d7d5 c1g5 c8g4 a3g3 h6g6 g3g4 g6g5',
  edge:'a2a4 h7h5 a1a3 h8h6 d2d4 d7d5 b2b4 h6d6 c1h6 c8h3 a3h3 d6h6',
  rank:'a2a4 h7h5 a1a3 h8h6 d2d4 d7d5 c1g5 c8g4 g5f6 g4f3 a3f3 h6f6',
  centre:'a2a4 h7h5 a1a3 h8h6 d2d4 e7e5 c1f4 f8c5 a3c3 h6f6 d4d5 f6f4 c3c5',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?43:49)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'rb',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
