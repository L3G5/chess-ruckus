/** Counterexamples for the wording in the two-person Bughouse scenes.
 * Run from the repo with TSX_DISABLE_CACHE=1 node --import tsx work/critic-revisits/positions.ts
 */
import assert from 'node:assert/strict'
import {fromFen, transfer, play, parseSquare as sq, legalMoves, squareName} from '../chess'

const checked = play(fromFen('5r1k/8/8/8/8/8/8/4K3[b] b - - 0 1','bughouse','B'),
  {from:null,drop:'b',to:sq('d2')})
assert.equal(checked.status.check,true)
assert.equal(checked.status.over,false)
const exits = legalMoves(checked.position).map(m=>squareName(m.to))
assert.ok(exits.includes('d1'))
assert.ok(!exits.includes('f1'))
console.log('entryCheckB #5', checked.san, 'Legal replies',exits.join(', '), 'd1 and f1 are the same color. The rook covers f1.')

for (const promotion of ['q','b','r','n'] as const) {
  const promoted=play(fromFen('1r5k/P7/8/8/8/8/8/7K w - - 0 1','bughouse','A'),{from:sq('a7'),to:sq('a8'),promotion})
  const taken=play(promoted.position,{from:sq('b8'),to:sq('a8')})
  let b=transfer(fromFen('7k/8/8/8/8/8/8/7K w - - 0 1','bughouse','B'),taken.captured!)
  let waiting=0
  for(let i=0;i<10;i++) for(const move of ['h1g1','h8g8','g1h1','g8h8']) {
    b=play(b,{from:sq(move.slice(0,2)),to:sq(move.slice(2))}).position
    waiting++
  }
  const back=play(b,{from:null,drop:'p',to:sq('c4')})
  assert.equal(back.piece.id,promoted.piece.id)
  assert.equal(back.piece.role,'p')
  console.log('crownBack #6', promoted.san, taken.san, waiting, 'intervening half-moves on board B', back.san, back.piece.id)
}

const landed=play(fromFen('5k2/8/8/8/8/8/8/4K3[R] w - - 0 1','bughouse','B'),
  {from:null,drop:'r',to:sq('h1')})
const replied=play(landed.position,{from:sq('f8'),to:sq('g8')})
assert.equal(legalMoves(replied.position).some(m=>m.castle),false)
console.log('arrivalR #5',landed.san, replied.san, 'No castling right restored on h1.')

const b1=play(fromFen('7k/8/8/8/8/8/8/3R3K[b] b - - 0 1','bughouse','B'),{from:null,drop:'b',to:sq('d4')})
const b2=play(b1.position,{from:sq('d1'),to:sq('d4')})
const a1=play(transfer(fromFen('7k/8/8/8/8/8/8/2R4K b - - 0 1','bughouse','A'),b2.captured!),{from:null,drop:'b',to:sq('c5')})
const a2=play(a1.position,{from:sq('c1'),to:sq('c5')})
const b3=play(transfer(b2.position,a2.captured!),{from:null,drop:'b',to:sq('d3')})
assert.equal(b1.piece.id,b3.piece.id)
assert.equal(b1.piece.id,a1.piece.id)
assert.ok(!b1.status.check&&!a1.status.check&&!b3.status.check)
console.log('repeatB #1',b1.piece.id, 'B', b1.san,b2.san,'A',a1.san,a2.san,'B',b3.san,'Same king as first visit, opposite square color.')
