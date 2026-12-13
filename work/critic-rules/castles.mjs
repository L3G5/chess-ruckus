// python3 -B work/critic-rules/castles.py | node --import tsx work/critic-rules/castles.mjs
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {fromFen,legalMoves,squareName,play} from '../chess/index.ts'
import {fromSelection,targets} from '../../src/game/match.ts'
const counts={positions:0,moves:0,castles:0,stationary:0,swap:0,ambiguous:0}
for await(const row of createInterface({input:process.stdin})){
  const [fen,expected]=JSON.parse(row)
  const pos=fromFen(fen,'chess960')
  const square=pos.board.findIndex(p=>p?.role==='k'&&p.color===pos.turn)
  const moves=fromSelection(legalMoves(pos),{square})
  const map=targets(moves)
  assert.deepEqual(moves.map(m=>squareName(square)+squareName(m.rookFrom??m.to)).sort(),expected,fen)
  counts.positions++
  for(const m of moves){
    assert.deepEqual(map.get(m.rookFrom??m.to),[m],fen)
    counts.moves++
    if(!m.castle)continue
    counts.castles++
    const after=play(pos,m).position
    assert.equal(after.board[m.to].id,pos.board[square].id,fen)
    assert.equal(after.board[m.rookTo].id,pos.board[m.rookFrom].id,fen)
    if(m.to===m.from||m.rookTo===m.rookFrom)counts.stationary++
    if(m.to===m.rookFrom&&m.rookTo===m.from)counts.swap++
    if(moves.some(o=>!o.castle&&o.to===m.to))counts.ambiguous++
  }
}
assert.ok(counts.positions>50000)
console.log(counts)
