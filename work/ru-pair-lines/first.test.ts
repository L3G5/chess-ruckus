import assert from 'node:assert/strict'
import test from 'node:test'
import {first} from './first'
import {pairReadings} from '../russian-comedy/pairs'
import {exercise} from '../russian-comedy/capture-positions'
import {Director} from '../writers-room'
import {productionFor} from '../eras'
import {defaults} from '../../src/game/options'
import {movement} from '../../src/art/show'
import {liveTake} from '../../src/game/capture'
import {availableClips,clipFromTurn,firstReading,linesFor,scriptsFor} from '../../src/library/catalogue'
import {cleanLine,findClips} from '../../src/library/find'
import {previewLink,readScreening} from '../../src/library/links'
import {ru} from '../../src/i18n'

const clean=defaults()
const clips=availableClips(clean)
const primary=clips.filter(c=>c.group==='captures'&&!c.encore&&!c.interlude&&!c.flirt&&c.role+c.partner in first)
const styles=['court','festival','modern','medieval'] as const

test('an exact line belongs to one reading, in Russian and English',()=>{
  const seen=new Set<string>()
  assert.equal(primary.length,Object.keys(first).length)
  for(const [name,rows] of Object.entries(first)){
    assert.equal(rows.length,6)
    for(const [,a,b,c,d] of rows){
      for(const [russian,english] of [[a,b],[c,d]]){
        assert.equal(ru(english),russian,name)
        assert.ok(russian.length<=42&&english.length<=44,english)
        for(const text of [russian,english]){
          const code=text.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]/gu,'')
          assert.ok(code&&!seen.has(code),text)
          seen.add(code)
        }
      }
    }
  }
})

test('cast and gesture readings keep old numbers and can be found and shared under either humor setting',()=>{
  for(const clip of primary)for(const style of styles){
    const key=clip.role+clip.partner
    const plain={...clean,style}
    const cues=pairReadings(key,style)
    assert.equal(cues.length,4)
    for(const opts of [plain,{...plain,language:true,cheeky:true}]){
      const list=scriptsFor(clip,opts)
      assert.deepEqual(list.slice(-4),cues)
      for(const [i,script] of cues.entries()){
        const seed=42+i
        const row=firstReading(clip,opts,seed)
        const line=cleanLine(clip,opts,row,seed)!
        assert.equal(list[row],script)
        assert.equal(scriptsFor(clip,plain)[line],script)
        const url=previewLink('https://example.org/?language=true#photos',clip,style,seed,line)!
        assert.equal(readScreening(url)?.line,line)
        assert.deepEqual(linesFor(clip,plain,line).map(l=>l.text),[script.line,script.reply])
        for(const text of [script.line,script.reply!])for(const query of [ru(text),text]){
          const hit=findClips([clip],query,opts)
          assert.equal(hit[0]?.line,row,clip.id+' '+query)
          assert.equal(findClips([clip],query,{...opts,frequency:'off'})[0]?.line,undefined)
        }
      }
    }
  }
})

test('a legal first capture can speak both parts on the contact clock and decline the prop dialogue cleanly',()=>{
  for(const c of primary)for(const style of styles){
    const {match,turn}=exercise(c.role,c.partner!,'first')
    const opts={...clean,style}
    const actor=turn.result.piece,target=turn.result.captured!
    const scripts=pairReadings(c.role+c.partner,style)
    const read=(roll:number,actedCapture=true,antics=true)=>{
      const draws=[0,roll]
      const d=new Director(match.initial,()=>draws.shift()??0,style)
      if(productionFor(style).conversation(d.actor(actor).name,d.actor(target).name))draws.unshift(0)
      return d.afterMove(turn.before,turn.result,1,{...opts,antics},{actedCapture})
    }
    assert.equal(clipFromTurn(turn,opts,clips),c)
    for(const [i,s] of scripts.entries()){
      const answer=read((i+.01)/6)
      assert.ok(answer)
      const pair=s.lead==='actor'?[actor,target]:[target,actor]
      assert.deepEqual(answer.lines.map(l=>l.speaker.id),pair.map(p=>p.id))
      assert.deepEqual(answer.lines.map(l=>l.text),[s.line,s.reply])
      const schedule=liveTake(turn,movement(turn,opts,answer),answer,opts)
      assert.ok(schedule)
      assert.equal(schedule.opening,Math.round(schedule.duration/2))
      assert.ok(!answer.cheeky&&!answer.language)
    }
    for(const scene of [read(0,false),read(0,true,false)]){
      assert.ok(!scripts.some(s=>s.line===scene?.lines[0].text))
    }
  }
})
