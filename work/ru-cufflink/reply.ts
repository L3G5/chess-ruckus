import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

const rank='e2e3 b8c6 a2a3 c6d4 a3a4 d4e2 e1e2 g8f6 '
const dark='b1c3 e7e6 c3d5 a7a6 d5e7 e8e7 g1f3 '
export const openings={
 rank:rank+'d2d3 f6e4 b2b3 e4d2 e2d2',
 file:rank+'d2d3 f6e4 e2e1 e4c3 h2h3 c3e2 e1e2',
 diagonal:rank+'d2d4 f6e4 h2h3 e4c5 b2b3 c5d3 e2d3',
 black:dark+'d7d5 f3e5 b7b6 e5c4 h7h6 c4d6 e7d6',
}
export function reply(key:keyof typeof openings){
  const first=key==='black'?43:42,last=key==='black'?58:key==='file'?40:46
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  const index=moves.length-1
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci+' after '+moves.slice(0,i).join(' '))
    game.push(0,move,i===index?last:first)
  }
  const {before,result:{move,san,piece}}=game.turns[index]
  return {game,record:{key:'cufflink-'+key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves[index],pair:'kn',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
