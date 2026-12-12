import { fromFen, toFen, play, type Level } from '../chess/index'
import { analyze } from '../chess/search'
import { inCheck } from '../chess/legal'

const [lv='intermediate',len='20',kind='same']=process.argv.slice(2)
const level=lv as Level
function game(i:number) {
  let seed = 831271*(i+1)|0
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return seed >>> 0
  }
  random()
  let pos=fromFen('8/8/8/8/3k4/8/8/K6R w - - 0 1')
  if (kind!=='same') {
    const pieces=pos.board.filter(Boolean)
    do {
      const board=Array(64).fill(null)
      for (const piece of pieces) {
        let sq=0
        do { sq=(random()>>>8)%64 } while (board[sq])
        board[sq]=piece
      }
      pos=fromFen(toFen({...pos,board}))
    } while(inCheck(pos,'w')||inCheck(pos,'b'))
  }
  const fen=toFen(pos)
  const moves=[]
  let result
  for(let j=0;j<110&&!result;j++) {
    const a=analyze(pos,level,{seed:random()})
    const p=play(pos,a.move!)
    pos=p.position
    moves.push(p.san)
    result=p.status.reason
  }
  return {fen,result,moves}
}
let won=0,draw=0,avg=0
for(let i=0;i<+len;i++) {
  const g=game(i)
  avg+=g.moves.length
  if (g.result==='checkmate') won++
  else draw++
  console.log(JSON.stringify(g))
}
console.error({level,kind,won,draw,avg:avg/+len})
