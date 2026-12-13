import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Neither bishop has to take a pawn to reach the king. Keep every
// spectator for the second performance, including both back ranks.
const first='d2d3 e7e5 e2e4 f8c5 h2h3 c5e3 h3h4 e3d2 e1d2 d7d6 '
export const openings={
  rank:first+'h4h5 c8g4 h5h6 g4e2 d2e2',
  file:first+'d2e1 c8g4 h4h5 g4e2 e1e2',
  diagonal:first+'d3d4 c8g4 d2d3 g4e2 d3e2',
  black:'a2a3 d7d6 e2e4 e7e5 f1c4 h7h6 c4e6 h6h5 e6d7 e8d7 d2d3 d6d5 c1g5 d7d6 g5e7 d6e7',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  const [early,late]=key==='black'?[41,56]:[46,42]
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci+' after '+moves.slice(0,i).join(' '))
    game.push(0,move,i===index?late:early)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:'counting-'+key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'kb',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
