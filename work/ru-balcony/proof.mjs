import assert from 'node:assert/strict'
import {house,royal} from './balcony.ts'
import {first} from '../ru-pair-lines/first.ts'

// Exercise the same pages before or after registration. A temporary assignment
// here belongs only to the current Node process.
const pages={...house,...royal}
let installed=0
for(const [key,page] of Object.entries(pages)){
  if(Object.hasOwn(first,key)){
    assert.equal(first[key],page)
    installed++
  }else first[key]=page
}
const {defaults}=await import('../../src/game/options.ts')
const {ru}=await import('../../src/i18n/index.ts')
const {productionFor}=await import('../eras/index.ts')
const {Director}=await import('../writers-room/index.ts')
const {pairReadings}=await import('../russian-comedy/pairs.ts')
const {exercise}=await import('../russian-comedy/capture-positions.ts')
const {availableClips,firstReading,linesFor,scriptsFor}=await import('../../src/library/catalogue.ts')
const {cleanLine,findClips}=await import('../../src/library/find.ts')
const {previewLink,readScreening}=await import('../../src/library/links.ts')

const {personalLine}=await import('../foley/speech.ts')
const {scoreConversation}=await import('../foley/score.ts')
const {render}=await import('../foley/render.ts')
const audio={
  createBuffer(n,size){
    const channels=Array.from({length:n},()=>new Float32Array(size))
    return {getChannelData:i=>channels[i]}
  }
}

let game=0,quotes=0,links=0,voices=0
const readings=[]
for(const [style,local] of Object.entries({court:3,festival:3,medieval:4,modern:5})){
  const options={...defaults(),style}
  for(const [key,page] of Object.entries(pages)){
    const {match,turn}=exercise(key[0],key[1],'first')
    const actor=turn.result.piece
    const target=turn.result.captured
    assert.equal(actor.role,key[0])
    assert.equal(target.role,key[1])
    const scripts=pairReadings(key,style)
    for(const [offset,index] of [0,local,1,2].entries()){
      const [lead,a,b,c,d]=page[index]
      const rolls=[0,(offset+.01)/6]
      const director=new Director(match.initial,()=>rolls.shift()??0,style)
      const name=p=>director.actor(p).name
      if(productionFor(style).conversation(name(actor),name(target)))rolls.unshift(0)
      const reply=director.afterMove(turn.before,turn.result,1,options,{actedCapture:true})
      assert.ok(reply&&!reply.language&&!reply.cheeky)
      assert.deepEqual(reply.lines.map(l=>l.speaker.id),lead?[target.id,actor.id]:[actor.id,target.id])
      assert.deepEqual(reply.lines.map(l=>l.text),[b,d])
      assert.deepEqual(reply.lines.map(l=>ru(l.text)),[a,c])
      assert.equal(scripts[offset].lead,lead?'other':'actor')
      // Use the named cast's existing wordless voices for a separate table read.
      const speakers=reply.lines.map(l=>l.speaker)
      const score=scoreConversation(speakers[0].role,speakers[1].role,42+offset,2900,speakers.map(name))
      const parts=speakers.map(p=>{
        const personal=personalLine(p.role,name(p))
        assert.ok(personal?.length)
        voices++
        return personal.map(([sound])=>sound)
      })
      assert.deepEqual(score.hits.map(h=>h.sound),parts.flat())
      const clip=render(audio,score,0)
      for(const channel of [0,1]){
        const samples=clip.getChannelData(channel)
        assert.ok(samples.every(Number.isFinite))
        assert.ok(samples.some(v=>Math.abs(v)>.005))
      }
      readings.push([style,key,index,...reply.lines.flatMap((l,i)=>[name(l.speaker),parts[i].join(' '),ru(l.text),l.text])])
      game++
    }
  }
  for(const language of [false,true])for(const cheeky of [false,true]){
    const opts={...options,language,cheeky}
    const clips=availableClips(opts)
    for(const [key,page] of Object.entries(pages)){
      const clip=clips.find(c=>c.id===key[0]+'x'+key[1])
      assert.ok(clip)
      const choices=scriptsFor(clip,opts)
      for(const [offset,index] of [0,local,1,2].entries()){
        const [lead,a,b,c,d]=page[index]
        const seed=42+offset
        const n=firstReading(clip,opts,seed)
        assert.equal(n,choices.length-4+offset)
        const script=linesFor(clip,opts,n)
        assert.deepEqual(script.map(l=>l.partner),[!!lead,!lead])
        assert.deepEqual(script.map(l=>l.text),[b,d])
        assert.deepEqual(script.map(l=>ru(l.text)),[a,c])
        const safe=cleanLine(clip,opts,n,seed)
        const link=previewLink('https://example.invalid/',clip,style,seed,safe)
        assert.equal(readScreening(link).line,safe)
        assert.deepEqual(linesFor(clip,options,safe),script)
        links++
        for(const q of [a,b,c,d]){
          const [match]=findClips(clips,q,opts)
          assert.equal(match?.clip.id,clip.id,q)
          assert.equal(match.line,n,q)
          assert.equal(findClips([clip],q,{...opts,frequency:'off'})[0]?.line,undefined)
          quotes++
        }
      }
    }
  }
}
console.error(JSON.stringify({registeredPages:installed,fixturePages:10-installed,game,links,quotes,voices}))
console.log(['cast','pair','row','lead','cue','ru','en','reply','cue','ru','en'].join('\t'))
for(const row of readings)console.log(row.join('\t'))
