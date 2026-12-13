import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Match} from '../../src/game/match'
import {defaults} from '../../src/game/options'
import {currentRecord} from '../../src/ui/record'
import {parseSquare} from '../chess'

const desk=(round=2)=>new Match({...defaults(),players:'online',round,variant:'bughouse',lineup:'four'})

test('reading Moves can see a confirmed move on the other board without advancing the performance',()=>{
  const visible=desk(),record=desk()
  const before=visible.exportMoves()
  const move={from:parseSquare('d2'),to:parseSquare('d4')}
  record.push(1,move,74)
  const news=currentRecord(visible,record)
  assert.match(news.exportMoves(),/1B\. d4 \*\n$/)
  assert.equal(visible.exportMoves(),before)
  record.resign(1,'w')
  assert.match(currentRecord(visible,record).exportMoves(),/1B\. d4 1-0\n$/)
  assert.equal(visible.outcome,undefined)
})

test('an older replay or a different round never replaces today’s visible record',()=>{
  const visible=desk()
  visible.push(0,{from:parseSquare('e2'),to:parseSquare('e4')},48)
  for(const copy of [desk(),undefined,new Match(defaults())])assert.equal(currentRecord(visible,copy),visible)
  for(const round of [1,3]){
    const other=desk(round)
    other.push(0,{from:parseSquare('g2'),to:parseSquare('g4')},38)
    assert.equal(currentRecord(visible,other),visible)
  }
  const local=new Match({...defaults(),players:'local',round:2})
  assert.equal(currentRecord(local,visible),local)
})

test('the result names the deciding board even after a switch on one device',()=>{
  const m=new Match({...defaults(),players:'local',variant:'bughouse',lineup:'four'})
  m.resign(1,'w')
  assert.equal(m.resultTitle(),'Black wins on B')
  assert.equal(m.switchBoard(),true)
  assert.equal(m.resultTitle(),'Black wins on B')
  assert.match(m.exportMoves(),/1-0\n$/)
})
