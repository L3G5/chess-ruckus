import {bestMove} from '../chess/search.ts'
import {Match} from '../../src/game/match.ts'
import {defaults} from '../../src/game/options.ts'
import {writeFileSync} from 'node:fs'
const count=Number(process.argv[2]||120)
const byPair={},series={},records=[]
let plies=0
for(let id=1;id<=count;id++){
  let state=3383+35*id
  const next=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const variant=id%3===1?'chess960':'standard'
  const game=new Match({...defaults(),variant,index:Math.floor(next()*960)})
  let prev=''
  while(game.turns.length<76&&!game.outcome){
    const seed=Math.floor(next()*0x7fffffff)
    const move=bestMove(game.home,id%2?'casual':'intermediate',{depth:2,timeMs:1000,seed})
    if(!move)throw new Error('no move '+id)
    const turn=game.push(0,move,seed)
    const {piece,captured,san}=turn.result
    plies++
    if(!captured){prev='';continue}
    if(move.promotion||move.capture!==move.to){prev='';continue}
    const pair=piece.role+captured.role
    const story=turn.encore?'encore':turn.interlude?'interlude':'first'
    const row=byPair[pair]??={total:0,first:0,encore:0,interlude:0,standard:0,earlyFirst:0,first20:0,reply:0}
    row.total++
    row[story]++
    if(game.turns.length<=20)row.first20++
    if(story==='first'&&game.turns.length<=20)row.earlyFirst++
    if(variant==='standard')row.standard++
    if(prev){
      const key=prev+' '+pair
      series[key]=(series[key]||0)+1
      row.reply++
    }
    prev=pair
    records.push({id,variant,ply:game.turns.length,seed,san,pair,story})
  }
  if(id%20===0)console.log(id,plies,records.length)
}
writeFileSync('work/critic-full-cast/.cache/games.json',JSON.stringify({count,plies,byPair,series,records},null,2))
console.table(Object.fromEntries(Object.entries(byPair).sort((a,b)=>b[1].first-a[1].first)))
console.log(Object.entries(series).sort((a,b)=>b[1]-a[1]).slice(0,25))
