import assert from 'node:assert/strict'
import test from 'node:test'
import { fromFen, opposite, parseSquare as sq, play, type Move, type Position } from '../chess'
import { clubTitles } from '../ru-club/titles'
import { clubPair, type Club } from '../writers-room/club'
import { situation } from './positions'

function step(uci:string):Move{return {from:sq(uci.slice(0,2)),to:sq(uci.slice(2))}}
function trial(board:string,uci:string,ply=1){
  const p=fromFen(board+' w - - 0 '+ply)
  return clubPair(p,play(p,step(uci)))
}
function reflected(source:Position){
  // Test every combination of sides, files, actors and replies from a fresh
  // position. Castling and en passant belong to the special scenes below.
  const p=fromFen('7k/8/8/8/8/8/8/K7 w - - 0 1')
  for(const [sq,man] of source.board.entries())
    p.board[sq^56]=man?{...man,color:opposite(man.color)}:null
  p.fullmove=source.fullmove
  p.turn=opposite(source.turn)
  return p
}
const mirror=({from,to}:Move):Move=>({from:from===null?null:from^56,to:to^56})

test('each board joke reads the correct pair on either side of the board',()=>{
  for(const key of Object.keys(clubTitles) as Club[]){
    const {match,before,move,result}=situation(key)
    const previous=match.last(0)?.result.move
    const pair=clubPair(before,result,previous)!
    assert.equal(pair?.situation,key)
    const [, ,a,b,team]=clubTitles[key]
    const lead=result.position.board[pair.actor]!,other=result.position.board[pair.other]!
    assert.equal(lead.role,a)
    assert.equal(other.role,b)
    assert.notEqual(lead.id,other.id)
    assert.equal(lead.color===other.color,team)
    const alt=reflected(before)
    const reflectedPair=clubPair(alt,play(alt,mirror(move)),previous&&mirror(previous))
    assert.deepEqual(reflectedPair,{situation:key,actor:pair.actor^56,other:pair.other^56},key)
  }
})

test('a reflection needs the exact length and file of the previous step on this board',()=>{
  const {before,result}=situation('mirror')
  assert.equal(clubPair(before,result),undefined)
  for(const uci of ['e2e3','d2d4','d4d3','d1d3'])
    assert.equal(clubPair(before,result,step(uci)),undefined,uci)
  assert.equal(clubPair(before,result,{from:null,drop:'p',to:sq('d3')}),undefined)
  const p=fromFen('7k/3p4/8/8/3P4/8/8/K7 b - - 0 2')
  assert.equal(clubPair(p,play(p,step('d7d5')),step('d2d4'))?.situation,'mirror')
})

test('chains cannot wrap around, recruit an unmoved pawn or masquerade as a final sprint',()=>{
  for(const [fen,move] of [
    ['7k/7p/8/8/8/7P/P7/7K','a2a4'],
    ['7k/8/8/8/P7/8/7P/7K','h2h4'],
    ['7k/8/8/8/8/8/PP6/7K','a2a3'],
    ['7k/8/PP6/8/8/8/8/7K','a6a7'],
    ['7k/8/8/3p4/8/8/3P4/7K','d2d3'],
  ]) assert.equal(trial(fen,move),undefined,move)
  assert.equal(trial('7k/8/8/8/8/6P1/7P/7K','h2h4')?.situation,'chain')
  assert.equal(trial('7k/8/8/8/8/1P6/P7/7K','a2a4')?.situation,'chain')
})

test('lines of sight depend on the actual blockers and monarch',()=>{
  assert.equal(trial('4k3/3p4/2n5/8/8/8/8/5B1K','f1b5'),undefined)
  assert.equal(trial('4k3/7p/2n5/8/8/8/8/5B1K','f1b5')?.situation,'pin')
  assert.equal(trial('3k4/7p/2n5/8/8/8/8/5B1K','f1b5'),undefined)
  assert.equal(trial('7k/7p/8/8/8/8/8/5B1K','f1g2'),undefined)
  assert.equal(trial('7k/7p/8/8/8/6p1/8/5B1K','f1g2'),undefined)
  assert.equal(trial('7k/7p/8/8/8/3P4/4Q3/1B5K','e2e4'),undefined)
  const battery=trial('7k/7p/8/8/4Q3/8/B7/7K','a2b1')
  assert.deepEqual(battery,{situation:'battery',actor:sq('b1'),other:sq('e4')})
  assert.equal(trial('7k/7p/8/8/8/8/8/R1B3KR','c1d2'),undefined)
  assert.equal(trial('7k/7p/8/8/8/R1P4R/8/6K1','c3c4')?.situation,'connected')
  assert.equal(trial('7k/7p/8/8/8/8/8/R5K1','a1a3'),undefined)
  assert.equal(trial('7k/7p/8/3p4/8/8/8/R5K1','a1d1'),undefined)
  assert.equal(trial('7k/7p/8/8/8/8/8/R5K1','a1d1')?.situation,'openFile')
})

test('early queens require an opening, a home knight and the right actor',()=>{
  const {before,result}=situation('early')
  assert.equal(clubPair(before,result,undefined,()=>false),undefined)
  assert.equal(trial('6k1/p7/8/8/8/8/8/1N1Q3K','d1a4',8),undefined)
  assert.equal(trial('6k1/p7/8/8/8/8/1N6/3Q3K','d1a4',3),undefined)
  assert.equal(trial('6k1/p7/8/8/8/8/8/1N1Q3K','d1a4',7)?.situation,'early')
  assert.equal(trial('7k/7p/8/8/8/8/2N5/1N5K','b1a3')?.situation,'stable')
  assert.equal(trial('7k/7p/8/8/8/8/2n5/1N5K','b1a3')?.situation,'rim')
})

test('kings argue over an empty square between them, in a rank or file',()=>{
  assert.equal(trial('8/7p/8/3k4/3p4/8/3K4/8','d2d3'),undefined)
  assert.equal(trial('8/7p/8/4k3/8/8/3K4/8','d2d3'),undefined)
  assert.equal(trial('8/7p/8/8/8/5k2/3K4/8','d2d3')?.situation,'opposition')
})

test('checks, special moves, captures and results keep the stage to themselves',()=>{
  for(const key of ['check','mate','promotion','pass','race','deliver','castle','shuffle','draw'] as const){
    const {before,result}=situation(key)
    assert.equal(clubPair(before,result),undefined,key)
  }
  assert.equal(trial('7k/7p/8/8/8/p7/8/1N5K','b1a3'),undefined)
})
