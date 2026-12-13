import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

// A King takes the original Queen. A pawn picks off the Bishop,
// promotes on d1 with check and becomes the second concert pianist.
const line='e2e4 e7e5 d2d4 d8f6 d4d5 f6f3 b2b3 f3e2 e1e2 c7c5 c1d2 c5c4 d1c1 c4c3 h2h3 c3d2 h3h4 d2d1q '
export const openings={
  rank:line+'e2e3 d1d3 e3d3',
  file:line+'e2e3 d1e2 e3e2',
  diagonal:line+'e2d1',
  black:'a2a3 '+line.replace(/[1-8]/g,d=>String(9-Number(d)))+'e7d8',
}
export function reply(key:keyof typeof openings){
  const first=key==='black'?41:42,last={rank:43,file:45,diagonal:53,black:47}[key]
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2,4))
    const move=game.legal.find(m=>m.from===from&&m.to===to&&m.promotion===uci[4])
    if(!move)throw Error('Unavailable move '+uci+' after '+moves.slice(0,i).join(' '))
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:'budget-'+key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'kq',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
