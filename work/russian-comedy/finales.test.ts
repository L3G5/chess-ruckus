import test from 'node:test'
import assert from 'node:assert/strict'
import { createPosition, fromFen, kingSquare, opposite, parseSquare } from '../chess'
import { Director } from '../writers-room'
import { rehearsal } from '../ru-finales/positions'
import { Match } from '../../src/game/match'
import { defaults } from '../../src/game/options'
import { curtainFor } from '../../src/game/finale'
import { availableClips, castFor, shelfOf } from '../../src/library/catalogue'
import { findClips } from '../../src/library/find'
import { sequenceFor, storySound } from '../../src/library/stories'
import { previewLink,readScreening } from '../../src/library/links'
import { ru } from '../../src/i18n'
import { curtains,finaleReasons,finaleSequence } from './finales'

const options={...defaults(),players:'local' as const,lineup:'four' as const}
const clips=availableClips(options).filter(c=>c.finale)

test('All 17 curtains find the actual cast in a legal game, including promotion, castling and a drop',()=>{
  assert.equal(clips.length,17)
  let lines=0
  for(const [id,show] of curtains){
    const {start,steps,firstColor}=rehearsal(id)
    const initial=id==='rush'?[start,createPosition('bughouse',518,'B')]:[start]
    const match=new Match({...options,variant:start.variant},initial)
    assert.equal(curtainFor(match),undefined)
    for(const [i,step] of steps.entries())match.push(0,step.move,42+i)
    if(id==='resign')match.resign()
    const finale=curtainFor(match)!
    assert.equal(finale.id,id)
    assert.equal(finale.seed,41+steps.length)
    const clip=clips.find(c=>c.finale===id)!
    assert.equal(shelfOf(clip),'finale')
    const {lead,partner}=castFor(clip,initial,finale.seed,undefined,finale)
    assert.equal(lead,finale.lead)
    assert.equal(partner,finale.partner)
    assert.deepEqual([lead.role,partner!.role],show.cast)
    assert.equal(lead.color,firstColor)
    assert.equal(partner,match.home.board[kingSquare(match.home,opposite(firstColor))])
    if(id==='castle')assert.equal(lead.id,'A:h1')
    if(id==='hatch'){
      assert.equal(lead.promoted,true)
      assert.equal(lead.id,'A:f7')
      assert.equal(new Director(initial).actor(lead).name,new Director(initial).actor(steps[0].piece).name)
    }
    const seq=sequenceFor(clip,options,finale.seed)!
    assert.deepEqual(seq,finaleSequence(id))
    assert.equal(seq.beats.length,show.lines.length)
    lines+=show.lines.length
    const director=new Director(initial)
    const voice=(piece:typeof lead)=>({role:piece.role,name:director.actor(piece).name})
    const cast=[voice(lead),voice(partner!)] as const
    const sounds=storySound(seq,finale.seed,cast,true)
    const quiet=storySound(seq,finale.seed,cast,false)
    assert.ok(sounds.hits.length>quiet.hits.length&&quiet.hits.length>0,id)
    assert.equal(ru(clip.name),show.title[0])
    const [russian,english]=finaleReasons[id]
    assert.equal(ru(english),russian,id)
    for(const query of [russian,english]){
      assert.ok(findClips(clips,query,options).some(x=>x.clip===clip),query)
    }
    const preview=previewLink('https://example.org/?private=example#room=private',clip,'medieval',42)!
    assert.ok(!preview.includes('private')&&!preview.includes('room='))
    assert.equal(readScreening(preview)?.id,clip.id)
    if(id!=='resign'){
      assert.ok(match.undo())
      assert.equal(curtainFor(match),undefined)
      assert.ok(match.redo())
      assert.deepEqual(curtainFor(match),finale)
    }
  }
  assert.equal(lines,88)
})

test('A discovered checkmate credits the bishop, including when the viewer sits at the other board',()=>{
  const away=fromFen('7k/5K1p/8/8/8/8/1N6/B7 w - -','bughouse','B')
  for(const players of ['local','online','cpu'] as const){
    const m=new Match({...options,players,variant:'bughouse'},[createPosition('bughouse'),away])
    const last=m.push(1,{from:parseSquare('b2'),to:parseSquare('c4')},503)
    assert.equal(last.result.san,'Nc4#')
    const result=curtainFor(m)!
    assert.equal(result.id,'mate-b')
    assert.equal(result.lead.id,'B:a1')
    assert.equal(result.partner.id,'B:h8')
    assert.equal(result.seed,503)
  }
})

test('Resignation before the first move can give either king the telephone on either board',()=>{
  for(const board of [0,1] as const)for(const turns of ['w','b'] as const){
    const m=new Match({...options,variant:'bughouse'})
    m.resign(board,turns)
    const cast=curtainFor(m)!
    assert.equal(cast.id,'resign')
    assert.equal(cast.partner.color,turns)
    assert.equal(cast.lead.color,opposite(turns))
    assert.equal(cast.partner.id[0],board?'B':'A')
    assert.equal(cast.lead.id[0],board?'B':'A')
  }
})

test('A discovered double mate, an ordinary late queen mate and a smothered finish are distinct',()=>{
  const shape=rehearsal('fool')
  const late={...shape.start,fullmove:14}
  const m=new Match(options,[late])
  for(const step of shape.steps)m.push(0,step.move)
  assert.equal(curtainFor(m)?.id,'mate-q')
  for(const id of ['double','smother','mate-n'] as const){
    const {start,steps}=rehearsal(id)
    const game=new Match(options,[start])
    for(const step of steps)game.push(0,step.move)
    assert.equal(curtainFor(game)?.id,id)
  }
})
