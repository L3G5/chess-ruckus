import assert from 'node:assert/strict'
import test from 'node:test'
import { createPosition } from '../chess'
import { plays, trioSequence } from './trios'
import { specialPlays, variantSequence } from './variants'
import { liveBits, atBeat, atLine, liveSequence, situations, sketches, sketchSequence, type Sequence } from './stories'
import { catalogue, castFor, availableClips, linesFor, scriptsFor, staging } from '../../src/library/catalogue'
import { previewLink, readScreening, shareable } from '../../src/library/links'
import { cleanLine, findClips } from '../../src/library/find'
import { sequenceFor, storyPoster } from '../../src/library/stories'
import { defaults } from '../../src/game/options'
import { curtains,finaleSequence } from './finales'
import { ru } from '../../src/i18n'

const o=defaults()
const full={...o,language:true,cheeky:true}
const clips=catalogue(true).filter(c=>c.group==='stories')
const forAll:Sequence[]=[
  ...Array.from(specialPlays.keys(),variantSequence),
  ...Array.from(plays.keys(),trioSequence),
  ...Array.from(curtains.keys(),finaleSequence),
  ...sketches.map(s=>sketchSequence(s.id)),
  ...situations.flatMap(key=>liveBits[key].map((_,i)=>liveSequence(key,i))),
]

test('every line can be read, sought and performed through a single bilingual clock',()=>{
  assert.equal(forAll.length,380)
  for(const seq of forAll){
    const poster=storyPoster(seq)
    assert.ok(poster>0&&poster<1)
    assert.equal(atBeat(seq,0).line,0)
    assert.equal(atBeat(seq,1).t,1)
    assert.equal(atLine(seq,seq.beats.length),1)
    for(const [i,beat] of seq.beats.entries()){
      assert.equal(ru(beat.en),beat.ru,beat.en)
      assert.ok(beat.en.length<=48&&beat.ru.length<=48)
      assert.ok(beat.duration>=1250&&beat.duration<4000)
      for(const t of [0,.01,.5,.84,.9999]){
        const cue=atBeat(seq,atLine(seq,i+t))
        assert.equal(cue.beat,beat,(seq.specialPlay||seq.finale||seq.trio||seq.sketch||seq.table)+' beat '+i+' at '+t)
        assert.ok(Math.abs(cue.t-t)<.00001)
      }
    }
  }
})

test('28 anecdotes, 12 trios, 17 finales, 12 variant stories and all eligible exchanges are discoverable by name and dialogue in either language',()=>{
  assert.equal(clips.filter(c=>c.sketch).length,28)
  assert.equal(clips.filter(c=>c.trio).length,12)
  assert.equal(clips.filter(c=>c.finale).length,17)
  assert.equal(clips.filter(c=>c.specialPlay).length,12)
  assert.equal(clips.filter(c=>c.table).length,45)
  for(const c of clips){
    for(const name of [c.name,ru(c.name)]){
      assert.ok(name)
      assert.ok(findClips(clips,name,full).some(r=>r.clip===c),name)
      assert.equal(findClips(catalogue(true),name,full)[0].clip.id,c.id,name)
    }
    const count=c.sketch||c.trio||c.finale||c.specialPlay?1:c.serial?3:scriptsFor(c,full).length
    for(let i=0;i<count;i++){
      const seq=sequenceFor(c,full,i)!
      assert.ok(seq,c.id)
      assert.deepEqual(linesFor(c,full,i),seq.beats.map(b=>({partner:!!b.speaker,text:b.en})))
      for(const last of [seq.beats.at(-1)!.ru,seq.beats.at(-1)!.en]){
        const match=findClips([c],last,full)[0]
        assert.ok(match,last+' in '+c.id)
        if(c.table||c.serial)assert.equal(match.line,i,last)
      }
    }
  }
})

test('short scenes keep gestures separate from strong language, even following a shared link',()=>{
  const count=(opts:typeof o)=>availableClips(opts).filter(c=>c.table).reduce((n,c)=>n+scriptsFor(c,opts).length,0)
  assert.equal(count(o),296)
  assert.equal(count({...o,language:true}),302)
  assert.equal(count({...o,cheeky:true}),304)
  assert.equal(count(full),311)
  assert.equal(count({...full,antics:false}),302)
  for(const clip of clips.filter(c=>c.table)){
    const rows=scriptsFor(clip,full)
    for(const [i,speech] of rows.entries()){
      const clean=cleanLine(clip,full,i,0)
      const link=previewLink('https://example.org/',clip,'modern',0,clean)
      if(clip.table==='rude'){
        assert.equal(shareable(clip),false)
        assert.equal(link,undefined)
        assert.equal(sequenceFor(clip,o,i),undefined)
      }else{
        const parsed=readScreening(link!)!
        const preview=sequenceFor(clip,o,parsed.line??parsed.seed)!
        assert.equal(preview.beats[0].en===speech.line,!speech.language)
        assert.ok(preview.row<8)
      }
    }
  }
  assert.equal(readScreening('https://example.org/?clip=bit-rude&line=6'),undefined)
})

test('both oaths about dark squares are true in all Chess960 layouts, and friends have different identities',()=>{
  const board1=createPosition()
  for(const clip of clips){
    const {lead,partner}=castFor(clip,[board1],41)
    if(clip.serial){assert.equal(partner,undefined);continue}
    assert.ok(partner&&lead.id!==partner.id)
    if(clip.sketch==='farewell')assert.equal(lead.color,partner.color)
    if(clip.sketch==='lower-bunk')assert.equal(partner.color,'w')
  }
  const two=clips.filter(c=>c.sketch==='solemn-oath'||c.sketch==='kitchen-duty')
  assert.equal(two.length,2)
  for(const clip of two){
    const {from,other}=staging(clip,43)
    assert.ok((other+(other>>3))%2===0&&from+1===other)
  }
  for(let i=0;i<960;i++){
    const chess=createPosition('chess960',i)
    for(const c of two){
      const {lead,partner}=castFor(c,[chess],i)
      assert.ok(partner&&lead.id!==partner.id)
      const at=chess.board.indexOf(partner)
      assert.equal(partner.role,'b')
      assert.ok(at>=0&&(at+(at>>3))%2===0)
    }
  }
})
