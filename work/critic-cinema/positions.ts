import {createPosition,legalMoves,toFen,play,squareName} from '../chess'
import {writeFileSync} from 'node:fs'
let state=820219
function pick<T>(items:T[]):T {state=(Math.imul(state,1664525)+1013904223)>>>0;return items[Math.floor(state*items.length/4294967296)]}
const positions:any={}
for(let i=0;i<24;i++) {
  let board=createPosition()
  for(let ply=0;ply<100;ply++) {
    const moves=legalMoves(board)
    if(!moves.length)break
    const captures=moves.filter(m=>m.capture===m.to&&!m.promotion)
    for(const m of captures) {
      const from=m.from!,to=m.to
      const id=board.board[from]!.role+board.board[to]!.role
      const shots=positions[id]??=[]
      if(shots.length>180)continue
      if(!shots.some((s:any)=>s.from===from&&s.to===to&&s.color===board.turn))shots.push({fen:toFen(board),move:squareName(from)+squareName(to),from,to,color:board.turn,ply})
    }
    const result=play(board,pick(captures.length&&pick([true,true,false,false,false])?captures:moves))
    if(result.status.over)break
    board=result.position
  }
}
console.log(Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,(v as any[]).length])))
writeFileSync('work/critic-cinema/positions.json',JSON.stringify(positions,null,2))
