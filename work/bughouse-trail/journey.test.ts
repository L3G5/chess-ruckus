import assert from 'node:assert/strict'
import test from 'node:test'
import {journey} from './index'
import {Match} from '../../src/game/match'
import {parseSquare as sq} from '../chess'
import {variantTrial} from '../russian-comedy/variant-positions'
import {defaults} from '../../src/game/options'

function game(){
  return new Match({...defaults(),players:'local',lineup:'four',variant:'bughouse'})
}

test('two pawns in the same reserve can be used in either order',()=>{
  const m=game()
  const play=(from:string,to:string)=>m.push(0,{from:sq(from),to:sq(to)},43)
  play('e2','e4')
  play('d7','d5')
  const a=play('e4','d5')
  play('c7','c6')
  const b=play('d5','c6')
  assert.equal(journey(m.turns,a),undefined)
  m.push(1,{from:sq('e2'),to:sq('e4')})
  const first=m.push(1,{from:null,to:sq('e5'),drop:'p',dropId:'A:c7'})
  assert.equal(journey(m.turns,first)?.prev,b)
  assert.equal(journey(m.turns,b)?.next,first)
  assert.equal(journey(m.turns,a),undefined)
  m.push(1,{from:sq('g1'),to:sq('f3')})
  const last=m.push(1,{from:null,to:sq('d5'),drop:'p',dropId:'A:d7'})
  assert.equal(journey(m.turns,last)?.prev,a)
  assert.equal(journey(m.turns,a)?.next,last)
  assert.equal(journey(m.turns,last)?.piece.id,'A:d7')
  m.undo()
  assert.equal(journey(m.turns,a),undefined)
  assert.equal(journey(m.turns,last),undefined)
  m.redo()
  assert.equal(journey(m.turns,last)?.prev,a)
  assert.equal(journey(m.turns,first)?.next,undefined)
})

test('each promoted piece reappears as the same pawn on the other board',()=>{
  for(const board of [0,1] as const)for(const role of ['q','r','b','n'] as const){
    const {turns}=variantTrial('postcard-again',board,role)
    const [promotion,captured,drop]=turns
    assert.equal(journey(turns,promotion),undefined)
    assert.equal(captured.result.captured?.role,role)
    assert.equal(drop.result.piece.role,'p')
    assert.equal(journey(turns,captured)?.next,drop)
    assert.equal(journey(turns,drop)?.prev,captured)
    assert.equal(journey(turns,drop)?.piece.id,promotion.result.piece.id)
  }
})

test('the same pawn can travel three times. Unrelated turns never become part of its route',()=>{
  const m=game()
  const play=(board:0|1,from:string,to:string)=>m.push(board,from==='@'?
    {from:null,to:sq(to),drop:'p'}:{from:sq(from),to:sq(to)})
  play(0,'e2','e4')
  play(0,'d7','d5')
  const a=play(0,'e4','d5')
  play(1,'e2','e4')
  const b=play(1,'@','d5')
  const c=play(1,'e4','d5')
  const d=play(0,'@','e6')
  const e=play(0,'d5','e6')
  const f=play(1,'@','c6')
  const expected=[a,b,c,d,e,f]
  for(const [i,turn] of expected.entries()){
    const trip=journey(m.turns,turn)!
    assert.equal(trip.prev,expected[i-1])
    assert.equal(trip.next,expected[i+1])
    assert.equal(trip.piece.id,'A:d7')
  }
})
