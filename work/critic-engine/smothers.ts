import { fromFen, legalMoves, play, status, type Level, type Position } from '../chess/index'
import { advance } from '../chess/game'
import { inCheck } from '../chess/legal'
import { analyze } from '../chess/search'
function mateInOne(pos: Position) {
  for (const m of legalMoves(pos)) {
    const next=advance(pos,m)
    if (inCheck(next) && !legalMoves(next).length) return play(pos,m).san
  }
}
const levels: Level[]=['casual','intermediate','strong']
for(const pocket of ['n','Bn','BRn','BNRn','BNRnn','BNRnpbq','BRPNQnpbqr','BRPNQnnn','BNRnpbr','BNRnq']) {
  const pos=fromFen('6k1/5ppp/8/8/3q4/8/6PP/3R2RK['+pocket+'] w - - 0 18','bughouse')
  const viable=legalMoves(pos).filter(m=>!mateInOne(advance(pos,m)))
  console.log(pocket,viable.length,legalMoves(pos).length,viable.slice(0,8).map(m=>play(pos,m).san))
  for (const level of levels) {
    const a=analyze(pos,level,{seed:31})
    const m=a.move!
    const nxt=play(pos,m)
    console.log(level,a.depth,a.score,a.nodes,Math.round(a.ms),nxt.san,mateInOne(nxt.position))
  }
}
