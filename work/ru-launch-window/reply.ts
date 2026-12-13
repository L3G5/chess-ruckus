import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Both bishops fianchetto. Both b-pawns step off the long diagonals.
export function reply(seed=47){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves='g2g3 g7g6 f1g2 f8g7 b2b3 b7b6 g2a8 g7a1'.split(' ')
  for(const uci of moves){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,seed)
  }
  const {before,result:{move,san,piece}}=game.turns[7]
  return {game,record:{key:'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[7],pair:'br',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
