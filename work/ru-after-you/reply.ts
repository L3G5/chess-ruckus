import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// A pair of fianchettos, followed by a pair of bishops taking bishops.
export function reply(edge=false){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'e2e4 e7e5 b2b3 b7b6 c1a3 f8a3 b3b4 c8a6 f1a6':
    'e2e4 e7e5 b2b3 b7b6 c1b2 c8b7 f1a6 f8a3 a6b7 a3b2').split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?(edge?47:51):42)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'bb',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
