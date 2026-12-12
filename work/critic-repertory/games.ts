import {bestMove} from '../chess/search'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'
export const rngFor=(seed:number)=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
for(const variant of ['standard','chess960','bughouse'] as const){
for(let game=1;game<=Number(process.argv[2]||32);game++){
  const rng=rngFor(3383+35*game),index=Math.floor(rng()*960)
  const opts={...defaults(),variant,index}
  const m=new Match(opts)
  const moves=[]
  while(m.moves(0).length<48&&!m.outcome){
    const board=m.bughouse&&m.turns.length%2?1:0
    const seed=Math.floor(rng()*0x7fffffff)
    const move=bestMove(m.positions[board],m.positions[board].turn==='w'?'casual':'intermediate',
      {depth:1,seed,timeMs:3000,partner:m.positions[1-board]})!
    const turn=m.push(board,move,seed)
    moves.push({board,move,seed,san:turn.result.san})
  }
  console.log(JSON.stringify({variant,index,game,moves}))
}}
