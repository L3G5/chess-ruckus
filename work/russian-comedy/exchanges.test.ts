import assert from 'node:assert/strict'
import test from 'node:test'
import { parseSquare as sq,play,fromFen } from '../chess'
import { Director } from '../writers-room'
import { excerpt } from '../foley/score'
import { isDelivery } from './deliveries'
import { clubBits } from '../ru-club'
import { ru } from '../../src/i18n'
import { record } from '../../src/game/remarks'
import { prepareExchange, recordedAct, boardPose } from '../../src/game/exchange'
import { availableClips, castFor, scriptsFor } from '../../src/library/catalogue'
import { sequenceFor } from '../../src/library/stories'
import { liveBits, shortScripts, situations } from './stories'
import { choices, situation } from './positions'

test('311 exchanges spring from legal positions, with the exact names, lines and pair in replay',()=>{
  let count=0
  for(const key of situations){
    const {match,move,initial,o}=situation(key)
    const director=new Director(initial)
    const variations=choices(key)
    const clip=availableClips(o).find(c=>c.table===key)!
    const turn=match.push(0,move,42)
    assert.equal(variations.size,liveBits[key].length,key)
    for(const [row,{scene}] of variations){
      count++
      assert.equal(scene.lines.length,2)
      const [who,ru1,en1,ru2,en2]=liveBits[key][row]
      assert.deepEqual(scene.lines.map(l=>l.text),[en1,en2])
      assert.deepEqual(scene.lines.map(l=>ru(l.text)),[ru1,ru2])
      const act=scene.exchange!
      assert.equal(act.key,key)
      assert.equal(act.row,row)
      assert.equal(act.cast[who].id,scene.lines[0].speaker.id)
      assert.notEqual(act.cast[0].id,act.cast[1].id)
      for(const line of scene.lines){
        const exiting=line.speaker.id===turn.result.captured?.id
        assert.equal(exiting?key:turn.result.position.board[line.square]?.id,exiting?'pass':line.speaker.id)
        if(exiting)assert.equal(line.square,sq('d5'))
      }
      turn.scene=scene
      turn.remarks=[]
      assert.equal(recordedAct(turn,o),undefined)
      turn.remarks=record(scene,match.turns.length,p=>director.actor(p))
      assert.equal(recordedAct(turn,o),act)
      const cast=castFor(clip,initial,42,turn)
      assert.deepEqual([cast.lead,cast.partner],act.cast)
      assert.equal(recordedAct(turn,{...o,frequency:'off'}),undefined)
      if(key==='rude'){
        assert.equal(recordedAct(turn,{...o,cheeky:false}),undefined)
        assert.equal(recordedAct(turn,{...o,antics:false}),undefined)
      }
      if(scene.language)assert.equal(recordedAct(turn,{...o,language:false}),undefined)
      const index=scriptsFor(clip,o).indexOf(shortScripts[key][row])
      const s=sequenceFor(clip,o,index)!
      assert.equal(s.row,row)
      assert.deepEqual(s.beats.map(b=>b.en),[en1,en2])
      assert.deepEqual(s.beats.map(b=>b.ru),[ru1,ru2])
      if(key==='promotion')assert.equal(act.cast[0].role,'n')
      if(key==='deliver')assert.equal(act.cast[0].id,'B:g1')
      if(key==='fork')assert.deepEqual(act.cast.map(p=>p.role),['n','k'])
      if(key==='draw'||key==='repetition')assert.deepEqual(act.cast.map(p=>p.role),['k','k'])
    }
  }
  assert.equal(count,311)
})

test('a reply held by another move keeps its own music and a continuous pose',()=>{
  for(const key of situations){
    const {initial}=situation(key)
    const cast=new Director(initial)
    for(const {scene} of choices(key).values()){
      const act=scene.exchange!
      const {beats,duration,score}=prepareExchange(act,43,p=>cast.actor(p))
      assert.equal(beats.length,2)
      assert.ok(duration>=3640&&duration<=6000)
      const original=score.hits.map(x=>({...x}))
      const excerpts=beats.map(b=>excerpt(score,b.start,b.duration,-1))
      assert.equal(excerpts.flatMap(s=>s.hits).length,original.length)
      for(const i of [0,1] as const){
        assert.ok(excerpts[i].hits.length>0,key+act.row)
        for(const hit of excerpts[i].hits)assert.ok(hit.at>=0&&hit.at<excerpts[i].seconds)
        const pose=(line:0|1,t:number)=>boardPose(key,act.row,i,line,t,i?1:-1,43)
        assert.deepEqual(pose(0,1),pose(1,0))
        assert.equal(pose(0,0).reveal,0)
        assert.equal(pose(1,1).reveal,0)
      }
      assert.deepEqual(score.hits,original)
    }
  }
})

test('forks need a second target and optional material observes the two switches',()=>{
  const {o}=situation('fork')
  const before=fromFen('4k2r/8/8/1N6/8/8/8/6K1 w - - 0 1')
  const check=play(before,{from:sq('b5'),to:sq('c7')})
  assert.equal(check.status.check,true)
  for(let i=0;i<56;i++){
    let n=0
    const scene=new Director(before,()=>n++?i/56:0).afterMove(before,check,4,o)
    assert.notEqual(scene?.exchange?.key,'fork')
  }
  for(const key of situations){
    const mild={...o,language:false,cheeky:false}
    const allowed=choices(key,mild)
    assert.equal(allowed.size,key==='rude'?0:isDelivery(key)?liveBits[key].length:Object.hasOwn(clubBits,key)?6:8)
    assert.ok([...allowed.values()].every(a=>!a.scene.language))
    assert.equal(choices(key,{...o,frequency:'off'}).size,0)
  }
  assert.equal(choices('rude',{...o,cheeky:true,antics:false}).size,0)
})
