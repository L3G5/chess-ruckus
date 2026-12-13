import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Both bishops step out before their supporting knights. The resulting
// mirror position lets three knight-takes-bishop moves run consecutively.
export function reply(edge=false){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'b1c3 a7a5 c3b5 b7b6 b5a7 h7h6 a7c8':
    'e2e4 e7e5 f1e2 f8e7 e2g4 e7g5 g1f3 g8f6 d2d3 d7d6 c1e3 c8e6 f3g5 f6g4 g5e6').split(' ')
  const index=edge?6:13
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?(edge?44:53):43)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.slice(0,index+1).join(' '),move:moves[index],pair:'nb',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
