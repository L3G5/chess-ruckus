import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Both knights arrive on the same turn. Either a step along the a-file
// or the length of the sixth rank brings the second rook to its partner.
export function reply(edge=false,seed=edge?46:41){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'h2h4 h7h5 h1h3 h8h6 b1a3 b8a6 a3c4 a6c5 c4b6 c5b3 h3b3 h6b6':
    'h2h3 a7a6 b1a3 g8h6 a3b5 h6g4 b5a7 g4h2 h1h2 a8a7').split(' ')
  for(const uci of moves){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,seed)
  }
  const {before,result:{move,san,piece}}=game.turns.at(-1)!
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves.at(-1),pair:'rn',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
