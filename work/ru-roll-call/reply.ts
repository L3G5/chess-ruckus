import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Lift each rook before clearing the rank. Nobody else has to leave.
export const openings={
 reply:'a2a4 h7h5 a1a3 h8h6 a3c3 h6f6 g2g3 b7b6 c3c6 f6f3 c6b6 f3g3',
 edge:'a2a4 h7h5 a1a3 h8h6 a3g3 h6b6 d2d4 b6b2 g3g7',
 centre:'a2a4 h7h5 a1a3 h8h6 a3d3 h6e6 e2e4 d7d5 d3d5 e6e4'
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index&&key==='edge'?47:key==='centre'&&i!==index?42:44)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'rp',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
