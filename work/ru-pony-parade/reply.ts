import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// The queens offer both knights a ride on consecutive plies. Replay
// from the ordinary initial position so each set keeps its original cast.
export function reply(){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves='d2d3 d7d6 g1f3 g8f6 d1d2 d8d7 d2e3 d7e6 e3e4 e6e5 f3e5 f6e4'.split(' ')
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,43)
  }
  const {before,result:{move,san,piece}}=game.turns[11]
  return {game,record:{key:'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[11],pair:'nq',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
