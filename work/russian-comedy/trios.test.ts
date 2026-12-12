import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition } from '../chess'
import { Director } from '../writers-room'
import { plays, trioCast, trioSequence } from './trios'
import { inspiration } from './trio-positions'
import { castFor, catalogue, shelfOf, staging } from '../../src/library/catalogue'
import { inspired } from '../../src/library/inspired'
import { sequenceFor, storySound } from '../../src/library/stories'
import { defaults } from '../../src/game/options'
import { previewLink, readScreening } from '../../src/library/links'
import { billing, findClips } from '../../src/library/find'
import { ru } from '../../src/i18n'

const o=defaults()
const clips=catalogue().filter(c=>c.trio)
test('the 12 trio invitations each have a legal trigger and no dependence on a future turn',()=>{
  assert.equal(clips.length,12)
  for(const clip of clips){
    const match=inspiration(clip.trio!)
    const {turns}=match
    const turn=turns.at(-1)!
    const label=clip.id+' '+turns.map(t=>t.result.san).join(' ')
    assert.equal(inspired(turns,turn),clip.id,label)
    for(const [i,move] of turns.entries())assert.equal(inspired(turns.slice(0,i+1),move),inspired(turns,move),label)
    const people=castFor(clip,match.initial,turn.seed,turn)
    assert.equal(new Set([people.lead.id,people.partner?.id,people.third?.id]).size,3,label)
    const {from,to,other}=staging(clip,42,turn)
    assert.deepEqual([from,to,other],[26,26,27])
    assert.equal(shelfOf(clip),'trio')
    const link=previewLink('https://example.org/?game=private#room=no',clip,'medieval',turn.seed)!
    assert.equal(readScreening(link)?.id,clip.id)
    assert.doesNotMatch(link,/game|private|room/)
  }
})

test('actors take roles from the two real lineups and keep their places in all Chess960 layouts',()=>{
  for(let index=0;index<960;index++){
    const start=createPosition('chess960',index)
    for(const [id,scene] of plays){
      const {lead,partner,third}=trioCast(id,[start],index)
      const actors=[lead,partner,third]
      const squares=actors.map(p=>start.board.indexOf(p))
      assert.ok(squares.every(s=>s>=0),id)
      assert.deepEqual(actors.map(p=>p.role),scene.cast)
      assert.deepEqual(actors.map(p=>p.color),scene.teams)
      assert.equal(new Set(squares).size,3)
      if(id==='hide'||id==='snooze')assert.ok(squares[0]<squares[1]&&squares[1]<squares[2])
      if(id==='mirror')assert.equal(squares[1]^56,squares[2])
      if(id==='witness')assert.equal((squares[1]^(squares[1]>>3))&1,0)
    }
  }
  const both=[createPosition('bughouse',518,'A'),createPosition('bughouse',518,'B')]
  const cast=trioCast('shuttle',both,42)
  assert.deepEqual([cast.lead,cast.partner,cast.third].map(p=>p.id[0]),['A','A','B'])
  for(const id of ['hitch','promotion'] as const){
    const {lead,partner,third}=trioCast(id,both,36)
    assert.deepEqual([lead,partner,third].map(p=>p.id[0]),['B','A','A'])
  }
})

test('trio billing, script, sound and searches follow the selected roles and language',()=>{
  const initial=[createPosition()]
  const director=new Director(initial)
  for(const clip of clips){
    const seq=trioSequence(clip.trio!)
    assert.deepEqual(seq,sequenceFor(clip,o,12))
    const {lead,partner,third}=castFor(clip,initial,42)
    const voice=(p:typeof lead)=>({name:director.actor(p).name,role:p.role})
    const cast=[voice(lead),voice(partner!),voice(third!)] as const
    assert.ok(!/[a-z]/i.test(ru(billing(clip))))
    const part=storySound(seq,42,cast,true)
    assert.equal(part.seconds,seq.duration/1000)
    assert.ok(part.hits.length>=seq.beats.length)
    for(const [i,beat] of seq.beats.entries()){
      const person=cast[beat.speaker]
      assert.ok(person.name&&person.role,clip.id+'/'+i)
      assert.equal(ru(beat.en),beat.ru)
      for(const text of [beat.en,beat.ru])assert.ok(findClips(clips,text,o).some(r=>r.clip.id===clip.id),text)
      if(clip.trio==='mirror'&&(i===1||i===3))assert.equal(seq.beats[i+1].duration,beat.duration)
    }
  }
  assert.equal(findClips(clips,'960 трио',o).length,3)
  assert.equal(findClips(clips,'bughouse trios',o).length,3)
  assert.equal(findClips(clips,'как меня не видно',{...o,frequency:'off'}).length,0)
})
