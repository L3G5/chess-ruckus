import {bestMove} from '../chess/search'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'
let seed=12096673
function draw(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed}
for(let round=1;round<=Number(process.argv[2]||18);round++)for(const variant of ['standard','chess960','bughouse'] as const){
 const game=draw(), index=draw()%960
 const opts={...defaults(),variant,index}
 const m=new Match(opts)
 const moves=[]
 while(!m.outcome&&m.moves(0).length<192){
   const board=m.bughouse&&m.turns.length%2?1:0
   const seed=draw()>>>1
   const move=bestMove(m.positions[board],m.positions[board].turn==='b'?'intermediate':'casual',
   {depth:1,timeMs:5000,seed,partner:m.positions[1-board]})!
   const turn=m.push(board,move,seed)
   moves.push({board,move,seed,san:turn.result.san})
 }
 console.log(JSON.stringify({round,game,variant,index,moves,outcome:m.outcome}))
}
