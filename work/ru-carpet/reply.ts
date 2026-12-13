import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// The two queens exchange visits without disturbing a single pawn.
// Opposite corners give a short file and a long rank in separate games.
export function reply(edge=false,seed=edge?42:41){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'a2a4 h7h5 a1a3 h8h6 c2c4 e7e5 d1b3 d8f6 b3b6 f6f3 a3f3 h6b6':
    'd2d4 a7a5 d1d3 h7h5 h2h4 d7d5 d3a6 d8d6 a6a7 d6h2 h1h2 a8a7').split(' ')
  for(const uci of moves){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,seed)
  }
  const {before,result:{move,san,piece}}=game.turns.at(-1)!
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves.at(-1),pair:'rq',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
