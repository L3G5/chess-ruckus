import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSquare as sq } from '../chess'
import { Director } from '../writers-room'
import { Match } from '../../src/game/match'
import { recordedStory, proposeChapter } from '../../src/game/serial'
import { record } from '../../src/game/remarks'
import { ru } from '../../src/i18n'
import { catalogue, castFor } from '../../src/library/catalogue'
import { sequenceFor, storySound, storyPoster } from '../../src/library/stories'
import { cleanLine,findClips } from '../../src/library/find'
import { previewLink, readScreening } from '../../src/library/links'
import { rehearsal } from './serial-positions'
import { dialogue, endings, series, latest, type SerialId, type Ending } from './serials'
import { atBeat } from './stories'

function scene(id:SerialId,ending:Ending,accept=true){
  const {options,start,moves,seeds}=rehearsal(id,ending)
  const match=new Match(options,[start])
  const director=new Director([start],()=>0,options.style)
  for(const [i,move] of moves.entries()){
    const turn=match.push(0,move,seeds[i])
    const part=proposeChapter(match.turns,turn,options)
    const cast=director.afterMove(turn.before,turn.result,i+1,options,{encore:turn.encore, interlude:turn.interlude, serial:part})
    turn.scene=cast
    turn.remarks=cast&&accept?record(cast,i+1,p=>director.actor(p)):[]
  }
  return Object.assign(match,{options})
}

test('a busy board can refuse a middle line and let that same actor try it again',()=>{
  const {options,start,moves,seeds}=rehearsal('iron','move')
  const match=new Match(options,[start])
  const director=new Director([start],()=>0,options.style)
  for(const [i,move] of moves.entries()){
    const turn=match.push(0,move,seeds[i])
    const part=proposeChapter(match.turns,turn,options)
    const play=director.afterMove(turn.before,turn.result,i+1,options,{encore:turn.encore, interlude:turn.interlude, serial:part})
    turn.scene=play
    turn.remarks=play&&i!==2?record(play,i+1,p=>director.actor(p)):[]
    if(i===0)assert.equal(latest(recordedStory(turn,options)!).moment,'setup')
    if(i===2){
      assert.equal(latest(play!.serial!).moment,'middle')
      assert.equal(recordedStory(turn,options),undefined)
    }
    if(i===4){
      const accepted=recordedStory(turn,options)!
      assert.deepEqual(accepted.steps.map(c=>c.moment),['setup','middle'])
      assert.equal(accepted.steps[1].seed,seeds[4])
    }
  }
})

test('all 18 returning players carry their own story through all three endings on legal boards',()=>{
  for(const [id] of series){
    for(const last of endings(id)){
      const match=scene(id,last)
      const played=match.turns.flatMap((turn,i)=>turn.scene?.serial?[{turn,i}]:[])
      const name=id+' '+last
      assert.deepEqual(played.map(({turn})=>latest(turn.scene!.serial!).moment),['setup','middle',last],name)
      const lead=played[0].turn.result.piece
      const clip=catalogue().find(c=>c.serial===id)!
      for(const [n,{turn}] of played.entries()){
        const chapter=recordedStory(turn,match.options)!
        assert.equal(chapter.id,id,name)
        assert.equal(chapter.actor.id,lead.id,name)
        const {lead:actor,partner}=castFor(clip,match.initial,turn.seed,turn)
        assert.equal(actor.id,lead.id)
        assert.equal(partner,undefined)
        assert.equal(recordedStory(turn,{...match.options,frequency:'off'}),undefined)
        assert.equal(chapter.steps.length,n+1,name)
        const seq=sequenceFor(clip,match.options,n,chapter)!
        assert.equal(seq.beats.length,n+1)
        const poster=storyPoster(seq)
        assert.ok(poster>=0&&poster<1)
        assert.ok(atBeat(seq,poster).line<=n)
        for(const [i,{moment}] of chapter.steps.entries()){
          const cue=played[i].turn
          assert.equal(seq.beats[i].en,cue.remarks?.[0]?.text,name)
          assert.equal(seq.beats[i].ru,dialogue(id,moment)![0])
          assert.equal(ru(seq.beats[i].en),seq.beats[i].ru)
        }
      }
      const turn=played[2].turn
      if(last==='taken')assert.equal(turn.result.captured?.id,lead.id)
      if(last==='take')assert.ok(turn.result.captured)
      if(last==='check')assert.ok(turn.result.status.check)
      if(last==='move')assert.ok(!turn.result.captured)
    }
  }
})

test('the story clock uses only the kept and accepted part of this game',()=>{
  const muted=scene('iron','taken',false)
  assert.ok(muted.turns.every(t=>!recordedStory(t,muted.options)))
  assert.ok(muted.turns.every(t=>!t.scene?.serial||latest(t.scene.serial).moment==='setup'))
  const match=scene('ice','take')
  const prior=match.turns.at(-1)!
  assert.equal(prior.scene?.serial?.steps.length,3)
  assert.ok(match.undo())
  assert.ok(match.redo())
  assert.equal(match.turns.at(-1)!.scene?.serial?.steps.length,3)
  assert.ok(match.undo())
  const alt=match.push(0,{from:sq('g5'),to:sq('e6')},513)
  assert.equal(latest(proposeChapter(match.turns,alt,match.options)!).moment,'move')
  assert.equal(alt.remarks,undefined)
})

test('each of 54 outcomes is searchable in either language and can be shared without a match',()=>{
  const clips=catalogue()
  const opts=scene('letter','take').options
  let outcomes=0
  for(const [id,{role,title}] of series){
    const clip=clips.find(c=>c.serial===id)!
    assert.equal(clip.name,title[1])
    assert.equal(ru(clip.name),title[0])
    for(const [i,ending] of endings(id).entries()){
      for(const query of dialogue(id,ending)!.slice(0,2)){
        const choice=findClips([clip],query,opts)[0]
        assert.equal(choice?.line,i,query)
      }
      const share=previewLink('https://example.com/?a=1#room',clip,'court',54,cleanLine(clip,opts,i,54))!
      const link=readScreening(share)!
      assert.equal(link.line,i)
      assert.ok(!share.includes('room'))
      const seq=sequenceFor(clip,opts,link.line!)!
      assert.equal(seq.beats.length,3)
      assert.equal(seq.serial!.steps[2].moment,ending)
      const actor={role,name:'Alex'}
      const sound=storySound(seq,54,[actor,actor],true)
      assert.ok(sound.hits.every(h=>h.at>=0&&h.at<seq.duration/1000))
      for(const beat of seq.beats){
        assert.ok(sound.hits.some(h=>h.at*1000>=beat.start&&h.at*1000<beat.start+beat.duration))
      }
      outcomes++
    }
  }
  assert.equal(outcomes,54)
})
