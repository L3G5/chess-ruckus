import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// Both bishops audition, one after the other. All other pieces stay
// on the board. Try a short rank, diagonal, file and long rank.
const singing='e2e4 e7e5 f1c4 f8c5 c4e6 c5e3 '
export const openings={
  reply:singing+'d1f3 d8f6 f3e3 f6e6',
  edge:singing+'d2d3 d7d6 d1d2 d8d7 h2h3 d7e6 d2e3',
  centre:'d2d4 d7d5 c1f4 c8f5 f4d6 f5d3 d1d3 d8d6',
  far:'e2e4 e7e5 f1a6 f8a3 d1f3 d8f6 f3a3 f6a6',
}

export function reply(key:keyof typeof openings){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  // Each last seed picks the same take in isolation in the live reviewer.
  const first={reply:41,edge:43,centre:52,far:41}[key],last=key==='centre'?41:42
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'qb',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
