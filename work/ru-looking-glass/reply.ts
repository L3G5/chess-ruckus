import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

export const openings={
  reply:'e2e4 e7e5 d1h5 d8g5 h5g5',
  edge:'e2e4 e7e5 d1h5 d8h4 a2a4 h4h5',
  far:'d2d4 c7c5 d4c5 d7d5 e2e4 d5e4 d1d8',
  diagonal:'e2e4 e7e5 d1h5 d8f6 h5f5 f6g6 f5g6',
  // Both players promote a pawn. One Queen takes the original black
  // Queen and then White's original Queen catches the promoted one.
  double:'a2a4 h7h5 a4a5 h5h4 a5a6 h4h3 a6b7 h3g2 b7c8q g2h1q c8d8 e8d8 e2e3 h1f3 d1f3',
}

export function reply(key:keyof typeof openings='reply',seed=41,first=42){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves=openings[key].split(' ')
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2,4))
    const move=game.legal.find(m=>m.from===from&&m.to===to&&(!m.promotion||m.promotion===uci[4]))
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===moves.length-1?seed:first)
  }
  const {before,result:{move,san,piece}}=game.turns.at(-1)!
  return {game,record:{key,group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.join(' '),move:moves.at(-1),pair:'qq',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
