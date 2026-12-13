import {test} from 'node:test'
import assert from 'node:assert/strict'
import {RecentLines} from '../writers-room/recent'
import {say} from '../writers-room/scripts'
import {Director} from '../writers-room'
import {exercise} from '../russian-comedy/capture-positions'
import {rehearsal} from '../russian-comedy/serial-positions'
import {example} from '../russian-comedy/personal-fixtures'
import {dialogue,latest,series} from '../russian-comedy/serials'
import {defaults} from '../../src/game/options'
import {Match} from '../../src/game/match'
import {proposeChapter,recordedStory} from '../../src/game/serial'
import {record} from '../../src/game/remarks'
import {ru} from '../../src/i18n'
import {returns} from '../writers-room/repertoire'

test('the newest half of a pair counts and the oldest pair gets another chance first',()=>{
  const memory=new RecentLines()
  const a=say('A','B'),c=say('C'),d=say('D')
  memory.finish([{text:'B'}])
  assert.deepEqual(memory.prefer([a,c],[d]),[[c],[d]])
  memory.finish([{text:'C'}])
  assert.deepEqual(memory.prefer([a],[c]),[[a],[]])
  memory.finish([{text:'A'}])
  assert.deepEqual(memory.prefer([a],[c]),[[],[c]])
  memory.finish([])
  assert.equal(memory.last(say('B')),1)
  memory.finish([{text:'D'}])
  assert.equal(memory.last(say('B')),0)
  assert.equal(memory.last(a),2)
  assert.deepEqual(memory.prefer([],[]),[[],[]])
  assert.deepEqual(memory.prefer([a],[]),[[a],[]])
  const many=Array.from({length:400},(_,i)=>({text:String(i)}))
  memory.finish(many)
  assert.equal(memory.last(say('143')),0)
  assert.ok(memory.last(say('144')))
  assert.equal(new RecentLines().last(a),0)
})

test('four consecutive captures can use four different takes even with the same random stream',()=>{
  const {turn,match}=exercise('b','r','first')
  for(const style of ['court','festival','medieval','modern'] as const){
    const memory=new RecentLines()
    const unique=new Set<string>()
    for(let attempt=0;attempt<4;attempt++){
      const d=new Director(match.initial,()=>0,style,memory)
      const scene=d.afterMove(turn.before,turn.result,1,{...defaults(),style},{actedCapture:true})!
      assert.ok(scene)
      assert.ok(!scene.language&&!scene.cheeky)
      assert.equal(scene.lines.length,2)
      for(const line of scene.lines){
        assert.ok(!unique.has(line.text),line.text)
        assert.ok(ru(line.text)!==line.text,line.text)
        unique.add(line.text)
      }
      memory.finish(scene.lines)
    }
    assert.equal(unique.size,8)
  }
})

test('a recent setup makes room for another anecdote, and an old reply cannot interrupt the new one',()=>{
  const {options,start,moves,seeds}=rehearsal('iron','take')
  const match=new Match(options,[start])
  const memory=new RecentLines()
  memory.finish([{text:dialogue('iron','setup')![1]}])
  let id
  const d=new Director(match.initial,()=>0,options.style,memory)
  for(const [i,move] of moves.entries()){
    const turn=match.push(0,move,seeds[i])
    if(i%2)continue
    const chapter=proposeChapter(match.turns,turn,options,memory)!
    assert.ok(chapter)
    if(i===0){
      assert.notEqual(chapter.id,'iron')
      id=chapter.id
      memory.finish([{text:dialogue(id,'middle')![1]},{text:dialogue(id,'take')![1]}])
    }
    assert.equal(chapter.id,id)
    const scene=d.afterMove(turn.before,turn.result,i+1,options,{serial:chapter,routine:turn.routine})!
    turn.scene=scene
    turn.remarks=record(scene,i+1,d.actor.bind(d))
    assert.equal(latest(recordedStory(turn,options)!).moment,['setup','middle','take'][i/2])
    assert.equal(series.get(chapter.id)!.role,'p')
  }
})

test('a recurring character can start a different bit and still deliver a previously promised callback',()=>{
  const {match,opts}=example()
  const first=match.turns[0]
  const memory=new RecentLines()
  const personal=first.scene!.personal!
  assert.ok(personal)
  memory.finish(first.remarks!)
  const d=new Director(match.initial,()=>0,opts.style,memory)
  const scene=d.afterMove(first.before,first.result,1,opts,{character:personal})
  assert.ok(scene?.lines.length)
  assert.equal(scene.personal,undefined)
  const final=match.turns.at(-1)!
  memory.finish(final.remarks!)
  const callback=d.afterMove(final.before,final.result,5,opts,{character:final.scene!.personal})
  assert.equal(callback?.lines[0].text,final.remarks![0].text)
})

test('an exhausted repertoire keeps its rating, and the king has ten replies to a retreat',()=>{
  const options=defaults()
  const recent=new RecentLines()
  const {match,turn}=exercise('b','r','first')
  const d=new Director(match.initial,()=>0,options.style,recent)
  const ask=(random:number)=>{
    const draws=[0,random]
    const e=new Director(match.initial,()=>draws.shift()??0,options.style,recent)
    return e.afterMove(turn.before,turn.result,1,options,{actedCapture:true})!
  }
  for(let round=0;round<5;round++){
    const played=[]
    for(let i=0;i<100;i++){
      const scene=ask(i/100)
      assert.ok(scene.lines.length)
      assert.ok(!scene.cheeky&&!scene.language)
      played.push(...scene.lines)
    }
    recent.finish(played)
  }
  assert.equal(d.afterMove(turn.before,turn.result,1,{...options,frequency:'off'},{actedCapture:true}),null)
  assert.equal(returns.k.length,10)
  assert.equal(new Set(returns.k.map(s=>ru(s.line))).size,10)
})
