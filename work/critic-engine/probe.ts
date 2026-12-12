import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fromFen, legalMoves, play, type Level, type Position } from '../chess/index'
import { advance } from '../chess/game'
import { inCheck } from '../chess/legal'

const dir='work/critic-engine/runs'
mkdirSync(dir,{recursive:true})
const old=readFileSync('work/chess/search.ts','utf8').replaceAll("from './","from '../../chess/")
const traced=old.replace('-best + Math.max(0, preference), 1)', '-best + preference, 1)').replace('if (candidate.score > best) {', `if (candidate.score > best) {
          if (options.trace) console.log('new best',depth, candidate.move, {raw, best, preference, score:candidate.score})`)
const fix=traced.replace('-best + preference, 1)', '-best + Math.max(0, preference), 1)')
writeFileSync(dir+'/before.ts', traced)
writeFileSync(dir+'/after.ts', fix)

const before=await import('./runs/'+'before.ts')
const after=await import('./runs/'+'after.ts')

function mateInOne(pos: Position) {
  for (const m of legalMoves(pos)) {
    const next=advance(pos,m)
    if (inCheck(next) && !legalMoves(next).length) return play(pos,m).san
  }
}
const pos=fromFen('6k1/5ppp/8/8/3q4/8/6PP/3R2RK[BNRn] w - - 0 18','bughouse')
for (const [name,search] of [['original',before],['patched',after]]) {
  for(const level of ['strong', 'intermediate', 'casual'] as Level[]) {
    let bad=0
    let nodes=0
    for(let seed=31;seed<41;seed++) {
      const a=search.analyze(pos,level,{seed,depth:2,timeMs:5000,trace:seed===31&&level==='strong'})
      const nxt=play(pos,a.move)
      const mate=mateInOne(nxt.position)
      if (mate) bad++
      nodes+=a.nodes
      console.log(name,level,seed,a.depth,a.score,a.nodes,Math.round(a.ms),nxt.san,mate)
    }
    console.log('total',name,level,bad,nodes)
  }
}
