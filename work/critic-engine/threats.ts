import { fromFen, legalMoves, play, type Level, type Position, type Move } from '../chess/index'
import { advance } from '../chess/game'
import { inCheck } from '../chess/legal'
import { analyze } from '../chess/search'
import { readFileSync } from 'node:fs'

function mateInOne(pos: Position) {
  for (const m of legalMoves(pos)) {
    const next=advance(pos,m)
    if (inCheck(next) && !legalMoves(next).length) return play(pos,m).san
  }
  return ''
}
const dir='work/critic-engine/runs/'
const sources=process.argv.slice(2)
let count=0, unsafe=0, direct=0
for(const path of sources) {
  const rows=readFileSync(dir+path+'.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line))
  for(const {records} of rows) {
    for(const r of records) {
      if (r.source!=='search'||r.depth>2||r.san.endsWith('#')) continue
      count++
      const pos=fromFen(r.fen,'bughouse'), partner=fromFen(r.partner,'bughouse','B')
      let m=legalMoves(pos).find(m=>play(pos,m).san===r.san)!
      const mate=mateInOne(advance(pos,m))
      if(!mate) continue
      direct++
      const options=legalMoves(pos).filter(m=>!mateInOne(advance(pos,m)))
      if(!options.length) continue
      unsafe++
      const replay=[]
      for (const level of ['casual','intermediate','strong'] as Level[]) {
        const a=analyze(pos,level,{seed:r.seed,partner})
        replay.push([level,a.depth,Math.round(a.ms),a.score,play(pos,a.move!).san,mateInOne(advance(pos,a.move!))])
      }
      console.log(JSON.stringify({fen:r.fen,partner:r.partner,san:r.san,mate,seed:r.seed,depth:r.depth,alternatives:options.length,replay}))
    }
  }
}
console.error({count,direct,unsafe})
