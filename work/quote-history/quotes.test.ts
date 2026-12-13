import assert from 'node:assert/strict'
import test from 'node:test'
import { review } from '../ru-replay/fixtures'
import { quotations } from '../../src/library/quotes'

test('the same capture and reply can be found from either language on the partner board',()=>{
  const {match,options,remarks}=review('both')
  const hits=(text:string)=>quotations(match.turns,remarks,options,text)
  for(const q of ['блинчик','what would you like','B 3 Nxe5','Сидр блинчик']){
    const [hit]=hits(q)
    assert.equal(hit?.turn,match.turns[5],q)
    assert.equal(hit.move,'B · 3. Nxe5')
  }
  for(const q of ['инструкц','how do i get it off','Val снять']){
    const [hit]=hits(q)
    assert.equal(hit.turn,match.turns[5])
    assert.equal(hit.line.name,'Val')
  }
  assert.equal(hits('deposit')[0].move,'A · 1. e4')
  assert.equal(hits('B 3 d6')[0].move,'B · 3… d6')
  assert.deepEqual(hits('e5'),[])
  assert.deepEqual(hits('rent'),[])
  assert.deepEqual(hits(''),[])
})

test('a late line leads back to the actual turn until it is undone and only returns on redo',()=>{
  const {match,remarks,options}=review('filter')
  const hit=()=>quotations(match.turns,remarks,options,'КорОнОЙ')
  assert.equal(hit().length,1)
  assert.equal(hit()[0].move,'2. d4')
  assert.equal(hit()[0].line.name,'Sal')
  match.undo()
  assert.equal(hit()[0].move,'2. d4')
  match.undo()
  assert.deepEqual(hit(),[])
  match.redo()
  assert.equal(hit()[0].move,'2. d4')
})

test('only accepted dialogue can appear, with the same independent switches as Banter',()=>{
  const {match,remarks,options}=review('filter')
  const [actor,partner]=match.turns[2].remarks!
  actor.cheeky=true
  partner.language=true
  const hits=(query:string,changes={})=>quotations(match.turns,remarks,{...options,...changes},query)
  assert.deepEqual(hits('camera'),[])
  assert.deepEqual(hits('filter',{cheeky:true}),[])
  assert.deepEqual(hits('filter',{language:true,frequency:'off'}),[])
  assert.equal(hits('кадре',{cheeky:true})[0].line,actor)
  assert.equal(hits('фильтр',{language:true})[0].line,partner)
  assert.deepEqual(quotations(match.turns,[{...partner}],{...options,language:true},'filter'),[])
})
