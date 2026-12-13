import assert from 'node:assert/strict'
import test from 'node:test'
import { actionTime,captureWeight,clockTime,moveDuration,sampleVictim } from '../choreography'
import { Director } from '../writers-room'
import { exercise } from './capture-positions'
import { liveTake,takeTiming } from '../../src/game/capture'
import { defaults } from '../../src/game/options'
import { movement } from '../../src/art/show'
import { availableClips,linesFor,staging } from '../../src/library/catalogue'

const o=defaults(),takes=availableClips(o).filter(c=>c.interlude)

test('All 90 slow capture exchanges change speakers at contact with both roles still present',()=>{
  for(const clip of takes){
    const {turn,match}=exercise(clip.role,clip.partner!)
    for(let row=0;row<3;row++){
      const draws=[0,(row+.25)/3]
      const director=new Director(match.initial,()=>draws.shift()!)
      const scene=director.afterMove(turn.before,turn.result,1,o,{interlude:true})
      const live=movement(turn,o,scene)
      const time=liveTake(turn,live,scene,o)
      assert.ok(time,clip.id)
      assert.deepEqual(time,takeTiming(live,linesFor(clip,o,row)))
      assert.ok(time.opening>=1450&&time.reply+time.opening>=time.duration+635)
      assert.ok(time.duration>=moveDuration(live)&&time.duration<=4500)
      assert.ok(Math.abs(time.opening/time.duration-.5)<.001)
      // The nesting doll and the prompter are deliberately smaller by this point.
      const height=clip.id==='qxq-story'?.62:clip.id==='qxb-story'?.78:.9
      assert.ok(sampleVictim(live,actionTime(time.opening/time.duration,true)).scale>height,clip.id)
      assert.ok(sampleVictim(live,actionTime((time.opening+250)/time.duration,true)).scale>.5,clip.id)
    }
  }
})

test('A declined take cannot lengthen a fast move, another scene or an online Bughouse handover',()=>{
  const {turn,match}=exercise('p','q')
  const scene=new Director(match.initial,()=>0).afterMove(turn.before,turn.result,1,o,{interlude:true})!
  const spec=movement(turn,o,scene)
  for(const settings of [{antics:false},{frequency:'off' as const},{speed:'reduced' as const},
      {speed:'fast' as const},{slowCaptures:false},{variant:'bughouse' as const,players:'online' as const}]){
    assert.equal(liveTake(turn,spec,scene,{...o,...settings}),undefined)
  }
  for(const bad of [null,{...scene,lines:scene.lines.slice(0,1)},{...scene,lines:[scene.lines[0],scene.lines[0]]}]){
    assert.equal(liveTake(turn,spec,bad,o),undefined)
  }
  assert.equal(takeTiming({...spec,special:'promotion'},scene.lines),undefined)
  assert.equal(takeTiming({...spec,reduced:true},scene.lines),undefined)
  assert.equal(takeTiming({...spec,slow:false},scene.lines),undefined)
  for(const status of [{over:true},{check:true,over:true}]){
    const other={...turn,result:{...turn.result,status:{...turn.result.status,...status}}}
    assert.equal(liveTake(other,spec,scene,o),undefined)
  }
  assert.ok(liveTake(turn,spec,scene,{...o,autoZoom:false}))
})

test('The second zucchini and pea stay full-size long enough for a second look',()=>{
  for(const [id,from,until] of [['pxq-story',.64,.802],['kxq-story',.633,.811]] as const){
    const clip=takes.find(c=>c.id===id)!
    for(let seed=0;seed<64;seed++){
      const spec=staging(clip,seed).spec
      const x=clockTime(from,true),y=clockTime(until,true),duration=moveDuration(spec)
      assert.ok((y-x)*duration>350,id)
      assert.equal(captureWeight(x,true),1)
      assert.ok(captureWeight(y,true)>.67)
      assert.ok(captureWeight(y,true)>captureWeight(y))
      assert.equal(captureWeight(1,true),0)
    }
  }
})

test('A late hand covers the hiccup before the camera releases the last actor',()=>{
  for(const speed of ['slow','normal'] as const){
    const weight=(at:number)=>captureWeight(clockTime(at,speed==='slow'),false,speed)
    assert.ok(weight(.833)>.72)
    assert.ok(weight(.875)>.49)
    assert.equal(weight(0),0)
    assert.equal(weight(.5),1)
    assert.equal(weight(1),0)
    for(let tick=51;tick<=100;tick++)assert.ok(weight(tick/100)<=weight((tick-1)/100))
  }
})

test('on a nonterminal checking capture the joke belongs to the piece and victim before the chorus',()=>{
  for(const c of takes)for(const sceneName of ['first','interlude'] as const){
    const {turn,match}=exercise(c.role,c.partner!,sceneName,true)
    const label=c.id+' '+sceneName+' '+turn.result.san
    assert.ok(turn.result.status.check&&!turn.result.status.over,label)
    const d=new Director(match.initial,()=>0)
    const scene=d.afterMove(turn.before,turn.result,1,o,{actedCapture:true,interlude:turn.interlude})
    assert.ok(scene,label)
    if(sceneName==='interlude'||scene.lines.length===2){
      const duet=liveTake(turn,movement(turn,o,scene),scene,o)
      assert.ok(duet,label)
      assert.equal(duet.opening,Math.round(duet.duration/2))
      assert.ok(duet.opening+duet.reply>duet.duration,label)
    }
  }
})
