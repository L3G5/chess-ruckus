import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Short diagonal after castling, or all the way back to the starting square
// of the other knight. The second seed also works from a standalone position.
export function reply(edge=false){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'d2d4 d7d5 c1f4 c7c5 g1f3 c8g4 h2h3 g4f3 f4b8':
    'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 b1c3 f8b4 d2d3 f6g8 c1e3 g8h6 e1g1 a7a6 b5c6 b4c3 e3h6').split(' ')
  const index=edge?8:15
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?(edge?49:42):edge?43:44)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.slice(0,index+1).join(' '),move:moves[index],pair:'bn',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
