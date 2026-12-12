import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition } from '../chess'
import { defaults } from '../../src/game/options'
import { availableClips, castFor } from '../../src/library/catalogue'
import { findClips } from '../../src/library/find'
import { previewLink, readScreening } from '../../src/library/links'
import { sequenceFor, storySound } from '../../src/library/stories'
import { prepareExchange } from '../../src/game/exchange'
import { proposePersonal, recordedPersonal } from '../../src/game/personal'
import { ru } from '../../src/i18n'
import { excerpt } from '../foley/score'
import { partFor, personalTitle } from './personal'
import { example } from './personal-fixtures'
import { companyFor } from '../writers-room/cast'

const standard=defaults()
const clips=availableClips(standard),pairs=clips.filter(c=>c.personal)
const styles=['court','medieval','modern','festival'] as const

test('Each cast member leads a story, answers once and retains an ally on either shuffled or touring board',()=>{
  assert.equal(pairs.length,64)
  assert.equal(new Set(pairs.map(p=>p.friend)).size,64)
  assert.equal(new Set(pairs.map(p=>p.personal)).size,64)
  assert.equal(availableClips({...standard,frequency:'off'}).filter(c=>c.personal).length,0)
  for(const id of [3,184,518,769,959]){
    const actors=[createPosition('chess960',id),createPosition('bughouse',518,'B')]
    const names=companyFor(actors)
    for(const c of pairs){
      const {lead,partner}=castFor(c,actors,23)
      assert.ok(partner)
      assert.notEqual(lead.id,partner.id)
      assert.equal(lead.color,partner.color)
      assert.equal(lead.id[0],partner.id[0])
      assert.equal(names.get(lead.id)?.name,c.personal)
      assert.equal(names.get(partner.id)?.name,c.friend)
      assert.equal(lead.role,c.role)
      assert.equal(partner.role,c.partner)
    }
  }
})

test('Russian originals, adaptations and title cards stay separate in all three productions',()=>{
  const english=new Set(),russian=new Set(),titles=new Set()
  for(const c of pairs){
    const name=c.personal!
    for(const style of styles){
      const [ruTitle,enTitle]=personalTitle(name,style)
      const script=partFor(name,style)
      if(style==='festival'){
        assert.deepEqual(script,partFor(name,'court'))
        continue
      }
      for(const title of [ruTitle,enTitle]){
        assert.ok(title.length<=24,title)
        assert.ok(!titles.has(title),title)
        titles.add(title)
      }
      for(const [source,target] of script){
        assert.equal(ru(target),source,name+' '+target)
        assert.ok(Math.max(source.length,target.length)<=34,source)
        assert.ok(!english.has(target),target)
        assert.ok(!russian.has(source),source)
        english.add(target)
        russian.add(source)
      }
      const sequence=sequenceFor(c,{...standard,style},0)!
      assert.deepEqual(sequence.beats.map(b=>b.speaker),[0,1,0])
      assert.equal(sequence.beats.at(-1)!.start+sequence.beats.at(-1)!.duration,sequence.duration)
    }
  }
  assert.equal(english.size,576)
  assert.equal(russian.size,576)
  assert.equal(titles.size,384)
})

test('Bilingual title and line searches find character scenes. A shared link contains only a staged performance',()=>{
  for(const [i,c] of pairs.entries()){
    const name=c.personal!
    const style=styles[i%4],opts={...standard,style}
    const title=personalTitle(name,style)
    for(const text of [title[i%2],partFor(name,style)[i%3][1-i%2]]){
      assert.ok(findClips(pairs,text,opts).some(x=>x.clip===c),text)
    }
    assert.ok(findClips(clips,ru(name),opts).some(x=>x.clip.solo===name))
    for(const pair of [name+' '+c.friend!,ru(name)+' '+ru(c.friend!)]){
      assert.ok(findClips(pairs,pair,opts).some(x=>x.clip===c),pair)
    }
    const url=previewLink('https://game.test/path/?board=B#room=data',c,style,99)!
    assert.deepEqual(readScreening(url),{id:c.id,style,seed:99})
    assert.equal(new URL(url).hash,'')
  }
})

test('A callback requires two accepted lines. Switching productions, undoing or losing the actor cancels it',()=>{
  const {match,director,opts}=example()
  const start=match.turns[0],callback=match.turns.at(-1)!
  const actor=director.actor.bind(director)
  const choose=(style=opts.style)=>proposePersonal(match.turns,callback,opts,style,actor)
  assert.equal(choose()?.returning,true)
  assert.equal(choose('festival')?.returning,true)
  assert.ok(!choose('modern')?.returning)
  assert.ok(!recordedPersonal(start,{...opts,frequency:'off'}))
  const record=start.remarks!
  start.remarks=record.slice(0,1)
  assert.ok(!recordedPersonal(start,opts))
  assert.ok(!choose()?.returning)
  start.remarks=record
  const friend=start.scene!.personal!.cast[1]
  match.turns[2].result.captured=friend
  assert.equal(choose()?.returning,true)
  match.turns[2].result.captured=record[0].piece
  assert.ok(!choose()?.returning)
  assert.ok(!proposePersonal([],callback,opts,opts.style,actor)?.returning)
  assert.ok(!example({},false).match.turns[4].scene?.personal?.returning)
  assert.ok(example({frequency:'off'}).match.turns.every(t=>!t.scene?.personal))
})

test('Live episodes keep their original cast and sound. The first replay only includes what the audience has heard',()=>{
  for(const variant of ['standard','chess960','bughouse'] as const)for(const style of styles){
    const {match,director,opts}=example({style,variant,index:3,lineup:'four'})
    const [first,,,,last]=match.turns
    const pair=recordedPersonal(first,opts)!,back=recordedPersonal(last,opts)!
    assert.ok(pair&&!pair.returning)
    assert.equal(pair.name,variant==='bughouse'?'Tess':'Pip')
    assert.equal(back.returning,true)
    assert.deepEqual(pair.cast,back.cast)
    assert.equal(back.seed,first.seed)
    const clip=pairs.find(c=>c.personal===pair.name)!
    const names=pair.cast.map(p=>({...p,name:director.actor(p).name})) as [typeof pair.cast[0]&{name:string},typeof pair.cast[1]&{name:string}]
    const full=sequenceFor(clip,opts,0,undefined,first.seed)!
    const sound=storySound(full,first.seed,names,true)
    for(const turn of [first,last]){
      const act=turn.scene!.personal!
      const cast=castFor(clip,match.initial,turn.seed,turn)
      assert.equal(cast.lead,pair.cast[0])
      assert.equal(cast.partner,pair.cast[1])
      const rec=sequenceFor(clip,opts,0,undefined,turn.seed,act)!
      assert.equal(rec.beats.length,turn===first?2:3)
      assert.deepEqual(rec.beats,full.beats.slice(0,rec.beats.length))
      const recorded=storySound(rec,act.seed,names,true)
      assert.deepEqual(recorded.hits,excerpt(sound,0,rec.duration).hits)
      const live=prepareExchange(act,turn.seed,director.actor.bind(director))
      assert.deepEqual(live.score.hits,sound.hits)
      assert.deepEqual(turn.remarks!.map(l=>l.text),full.beats.slice(turn===first?0:2,turn===first?2:3).map(b=>b.en))
    }
  }
})
