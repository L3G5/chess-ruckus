import {fromFen, play, legalMoves} from '../chess/index'
import {analyze} from '../chess/search'
import {advance} from '../chess/game'
import {inCheck} from '../chess/legal'
import {strict as assert} from 'node:assert'

// Four actual game positions previously scored above the 30,000 mate ceiling.
const cases = [
  ['chess960','2r2rk1/p2ppp2/1q3P2/1p5p/3P1Q2/2P2P2/PP1N1KP1/B1R5 w - - 0 23',3,1765717563,'Nb1'],
  ['chess960','5r2/k7/p1B2p1P/2pQq3/Pp1p4/3P4/1PP3P1/RK6 w A - 2 30',3,1152624223,'Ka2'],
  ['standard','7k/2Q5/7p/1p4p1/8/B3P2P/PP3P2/4K2R w K - 1 28',3,4065514463,'Qc8+'],
  ['standard','8/7k/8/1p4Qp/8/B3P2P/PP3P2/4K2R w K - 1 31',2,3882395821,'Qc5'],
] as const
for(const [variant,fen,depth,seed,previous] of cases) {
  const p=fromFen(fen,variant)
  const a=analyze(p,'intermediate',{depth,seed,timeMs:3000})
  assert.ok(a.move)
  assert.ok(a.score<=29999)
  function mate(san: string) {
    const m=legalMoves(p).find(m=>play(p,m).san===san)!
    const child=advance(p,m)
    const replies=legalMoves(child)
    return replies.length>0&&replies.every(r=>{
      const next=advance(child,r)
      return legalMoves(next).some(other=>{
        const end=advance(next,other)
        return inCheck(end)&&!legalMoves(end).length
      })
    })
  }
  const current=play(p,a.move).san
  assert.equal(mate(previous),false)
  assert.equal(mate(current),true)
  console.log({variant,seed,previous,current,score:a.score,oldMateInTwo:mate(previous),newMateInTwo:mate(current)})
}
