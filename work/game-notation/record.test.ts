import assert from 'node:assert/strict'
import test from 'node:test'
import {review} from '../ru-replay/fixtures'
import {searchRecord} from '../../src/library/quotes'

test('a notation hit has its own turn and optional line, even with a twin on the other board',()=>{
  const {match,remarks,options}=review('both')
  const hits=(text:string)=>searchRecord(match.turns,remarks,options,text)
  const pair=hits('e4')
  assert.deepEqual(pair.map(h=>h.move),['B · 1. e4','A · 1. e4'])
  assert.equal(pair[0].line,undefined)
  assert.equal(pair[1].line?.text,'Keep the deposit.')
  assert.equal(hits('1A. e4')[0].line,pair[1].line)
  assert.equal(hits('B 1.e4')[0].turn,match.turns[1])
  assert.equal(hits('e5')[0].line,undefined)
  assert.equal(hits('e5')[0].turn,match.turns[2])
  assert.equal(hits('Сидр блинчик')[0].turn,match.turns[5])
  assert.deepEqual(hits('Аренда'),[])
})

test('switching off chatter hides only the lines. Undo and redo change the available turns',()=>{
  const {match,remarks,options}=review('both')
  const hits=(text:string)=>searchRecord(match.turns,remarks,{...options,frequency:'off'},text)
  assert.deepEqual(hits('Keep the deposit'),[])
  assert.equal(hits('e4').length,2)
  assert.ok(hits('e4').every(h=>!h.line&&!h.part))
  const saved=hits('B · 3… d6')[0]
  assert.ok(saved)
  match.undo()
  assert.deepEqual(hits('B · 3… d6'),[])
  match.redo()
  assert.deepEqual(hits('B · 3… d6'),[saved])
})
