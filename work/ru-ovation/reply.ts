import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// One stolen pawn sets up a second performance in a crowded house.
const openings={
  reply:'e2e4 e7e5 d1h5 b8c6 h5h7 g8f6 h7g7',
  edge:'e2e4 e7e5 d1h5 d8g5 h5h7 g5g2',
}
export function reply(key:keyof typeof openings='reply',seed=key==='edge'?44:42){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  for(const uci of moves){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,seed)
  }
  const {before,result:{move,san,piece}}=game.turns.at(-1)!
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves.at(-1),pair:'qp',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
