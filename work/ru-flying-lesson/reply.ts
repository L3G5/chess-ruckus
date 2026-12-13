// A complete legal game through all three N × N takes on one square.
// With these seeds the white knight toasts, Black demonstrates the
// flying lesson and the other white knight gets the third routine.
import {Match} from '../../src/game/match'
import {parseSquare} from '../chess'

export function reply(){
  const game=new Match({variant:'standard',index:518,players:'local',side:'b',level:'intermediate'})
  const moves='g1h3 b8c6 h3f4 g8f6 b1c3 c6b4 a2a3 f6d5 f4d5 b4d5 c3d5'.split(' ')
  for(const [i,uci] of moves.entries()){
    const from=parseSquare(uci.slice(0,2)),to=parseSquare(uci.slice(2))
    const move=game.legal.find(m=>m.from===from&&m.to===to)
    if(!move)throw Error('Unavailable move '+uci)
    game.push(0,move,i===9?47:41)
  }
  const {before,result:{move,san,piece}}=game.turns[9]
  return {game,record:{key:'reply',group:'opening',positions:[before],side:0,m:move,index:518,
    line:moves.slice(0,10).join(' '),move:moves[9],pair:'nn',san,color:piece.color,actors:before.board.filter(Boolean).length}}
}
