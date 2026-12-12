import { fromFen, toFen, legalMoves, type Level, type Variant } from '../chess/index'
import { analyze } from '../chess/search'
import { Match, otherBoard, type BoardId } from '../../src/game/match'

const [format='standard', w='casual', b=w, games='1', limit='120', ms='0', init='1', fen] = process.argv.slice(2)
const isolated = format === 'partner'
const variant = (isolated ? 'bughouse' : format) as Variant
const count = +games
const budget = +ms
const maxPlies = +limit
for(let i=0;i<count;i++) {
  let seed = 831271*(i+Number(init))|0
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    return seed >>> 0
  }
  const index = random()%960
  const game = new Match({variant, side:'w', index, level: w as Level}, fen?[fromFen(fen,variant)]:undefined)
  const records = []
  const positions = game.positions.map(()=>new Map<string,number>())
  let repeat = 0
  for(let j=0;j<maxPlies && !game.outcome;j++) {
    const board: BoardId = isolated ? 1 : game.bughouse ? j%2 as BoardId : 0
    const pos=game.positions[board]
    const level = (pos.turn === (board===0?'w':'b') ? w : b) as Level
    const partner=game.positions[otherBoard(board)]
    const lanes = positions[board]
    const key=pos.history.at(-1)!
    const times = 1+(lanes.get(key)??0)
    lanes.set(key,times)
    repeat = Math.max(repeat,times)
    const options={seed:random(), partner, timeMs:budget||undefined}
    const {move,ms,depth,score,source,nodes}=analyze(pos,level,options)
    if (!move) throw Error('No move')
    const {result}=game.push(board,move)
    records.push({board,level,seed:options.seed,san:result.san, source,ms:Math.round(ms),depth,score,nodes,times,choices:legalMoves(pos).length,fen:toFen(pos),partner:partner&&toFen(partner)})
  }
  const moves=records.filter(r=>r.source==='search')
  const stats={variant,isolated,index,seed: i+Number(init),w,b, budget,
    outcome:game.outcome??null,plies:records.length,repeat,
    maxMs:Math.max(...moves.map(m=>m.ms)),zero:moves.filter(m=>!m.depth).length,
    depth:+(moves.reduce((n,r)=>n+r.depth,0)/moves.length).toFixed(2),
    drops:records.filter(m=>m.san.includes('@')).length,
    captures:records.filter(m=>m.san.includes('x')).length, castles:records.filter(m=>m.san.includes('O-O')).length}
  console.error(stats)
  console.log(JSON.stringify({stats,records}))
}
