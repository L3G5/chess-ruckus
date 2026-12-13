import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Consecutive bishop captures. On the short diagonal both queens come
// out to meet the bishops. On the long one they never leave home.
export function reply(edge=false){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=(edge?'e2e4 e7e5 d2d3 d7d6 c1g5 c8g4 a2a3 g4d1 g5d8':
    'd2d4 d7d5 d1d3 d8d6 c1f4 c8f5 d3e4 d6e5 f4e5 f5e4').split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?(edge?49:47):edge?42:50)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:edge?'edge':'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'bq',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
