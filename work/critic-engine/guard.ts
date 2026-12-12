import { fromFen, legalMoves, play, type Level, type Position } from '../chess/index'
import { advance } from '../chess/game'
import { inCheck } from '../chess/legal'
import { analyze } from '../chess/search'
import assert from 'node:assert/strict'
import {existsSync, readFileSync} from 'node:fs'

const path='work/critic-engine/runs/'
function allowsMate(child:Position) {
  return legalMoves(child).some(move=>{
    const reply=advance(child,move)
    return inCheck(reply)&&!legalMoves(reply).length
  })
}
const hardcases=[
  {
    "fen": "rn2kb1r/ppQ1pp1p/6p1/1P2P3/3q1p2/3P4/1P3PPP/4KBNR[BPb] b Kkq - 0 17",
    "partner": "rnbqk3/pppp1p1p/2p2pp1/2N2n2/2R5/2BP1B2/PPP1PPPP/RN1QK2R[Nrnb] b KQ - 0 17",
    "seed": 1462482873
  },
  {
    "fen": "7R/pBkn1ppp/1p1Np3/8/P4B2/2b4P/2NP1PP1/R3KB1R[Pbbnnp] b KQ - 0 26",
    "partner": "r2qk1nr/pppb1ppp/q3p3/3pP3/1P1P1B2/P2pP2N/3K1PPP/1Q1Q3R[NPPrr] w kq - 0 27",
    "seed": 2190619315
  },
  {
    "fen": "r3kq2/1pp2p2/p1b5/4pP2/2NpP1n1/3P1N2/PPPB1PqP/R2QK1N1[PRBNnpn] w Qq - 0 31",
    "partner": "r4b1r/pp1k2pp/2p1pn2/4b3/P7/3B4/P2PPPBP/1rK4R[QRPpppb] w - - 0 31",
    "seed": 2351910916
  }
]
for(const {fen,partner,seed} of hardcases) {
  const pos=fromFen(fen,'bughouse')
  for(const level of ['intermediate','strong'] as Level[]) {
    const a=analyze(pos,level,{seed,partner:fromFen(partner,'bughouse','B'),timeMs:3000,depth:1})
    assert.ok(a.move)
    assert.equal(allowsMate(advance(pos,a.move)),false)
    console.log({level,fen,seed,ms:Math.round(a.ms),san:play(pos,a.move).san})
  }
}
for (const dataset of ['bug-fast','medbug','strongbug']) {
  if (!existsSync(path+dataset+'.jsonl')) continue
  const timings=[]
  const worst=[]
  let unsafe=0
  const rows=readFileSync(path+dataset+'.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line))
  for (const row of rows) {
    for(const r of row.records) {
      if(r.source!=='search'||r.depth>=2)continue
      const pos=fromFen(r.fen,'bughouse')
      const move=legalMoves(pos).find(m=>play(pos,m).san===r.san)!
      const start=performance.now()
      if(allowsMate(advance(pos,move))) {
        unsafe++
        const from=performance.now()
        legalMoves(pos).find(m=>!allowsMate(advance(pos,m)))
        worst.push(performance.now()-from)
      }
      timings.push(performance.now()-start)
    }
  }
  if (!timings.length) continue
  timings.sort((a,b)=>a-b)
  console.log({dataset,cases:timings.length,unsafe,guardP50:timings[Math.floor(timings.length*.5)],p99:timings[Math.floor(timings.length*.99)],max:timings.at(-1),worst})
}
