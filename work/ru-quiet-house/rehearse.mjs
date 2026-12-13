import assert from 'node:assert/strict'
import { fromFen, parseSquare, play } from '../chess/index.ts'
import { Director } from '../writers-room/index.ts'
import { moveAsides, moveTranslations } from '../ru-quiet-lines/index.ts'
import { lines } from './lines.ts'

let takes = 0
const cleanSettings = {frequency:'normal',antics:true,cheeky:false,language:false}
for (const [key,pairs] of Object.entries(lines)) {
  const role = key[0]
  const routine = Number(key.slice(1))
  for (const [style,slot] of Object.entries({court:1,festival:1,medieval:2,modern:3})) {
    const readings = moveAsides(role,routine,style)
    assert.equal(readings.length,2,key)
    for (const [i,idx] of [0,slot].entries()) {
      const [ru,en] = pairs[idx]
      assert.equal(readings[i].line,en,key)
      assert.equal(moveTranslations[en],ru,key)
    }
    for (const side of ['w','b']) for (const seat of ['single','A','B']) {
      const white = side==='w'
      const fen = white ? '6k1/7p/8/8/8/3'+role.toUpperCase()+'4/8/4K3 w - - 0 1'
        : '4k3/8/3'+role+'4/8/8/8/7P/6K1 b - - 0 1'
      const kind = seat==='single' ? 'standard' : 'bughouse'
      const a = fromFen(fen,kind,seat==='B'?'B':'A')
      const b = fromFen('4k3/8/8/8/8/8/7P/6K1 w - - 0 1',kind,seat==='B'?'A':'B')
      const start = seat==='single'?a:seat==='B'?[b,a]:[a,b]
      const result = play(a,{
        from:parseSquare(white?'d3':'d6'),to:parseSquare(white?'d4':'d5'),
      })
      assert.ok(!result.status.check&&!result.status.over&&!result.captured,key)
      const d = new Director(start,()=>0,style)
      for (const [i,ply] of [1,4].entries()) {
        const s = d.afterMove(a,result,ply,cleanSettings,{routine})
        assert.equal(s?.lines.length,1,key)
        assert.ok(!s.language&&!s.cheeky,key)
        assert.equal(s.lines[0].speaker.id,result.piece.id,key)
        assert.equal(s.lines[0].text,readings[i].line,key)
        takes++
      }
    }
  }
}
console.log(takes,'clean performances for both colors in all four sets across standard play and both Bughouse seats')
