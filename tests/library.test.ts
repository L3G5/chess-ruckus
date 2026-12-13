import {routinesByRole,cleanClips} from './expected'
import assert from 'node:assert/strict'
import test from 'node:test'
import { fromFen, parseSquare, type Move } from '../work/chess'
import { actionTime, captureWeight, clockTime, moveDuration, moveVariant, sampleMove, sampleVictim } from '../work/choreography'
import { scoreMove } from '../work/foley/score'
import { Match } from '../src/game/match'
import { defaults } from '../src/game/options'
import { movement } from '../src/art/show'
import { castFor, catalogue, clipFromTurn, linesFor, roles, staging } from '../src/library/catalogue'

test('library gate covers both mature captures and the caught gesture',()=>{
  const o=defaults()
  assert.equal(o.cheeky,false)
  assert.equal(o.language,false)
  const clean=catalogue(o.cheeky), adult=catalogue(true)
  assert.equal(clean.length,cleanClips)
  assert.equal(adult.length,cleanClips+4)
  assert.equal(new Set(adult.map(c=>c.id)).size,adult.length)
  assert.deepEqual(adult.filter(c=>!clean.some(v=>v.id===c.id)).map(c=>c.id),['nxq-flirt','qxn-flirt','rude','bit-rude'])
  for(const role of roles){
    const clips=clean.filter(c=>c.role===role)
    assert.equal(clips.filter(c=>c.group==='moves').length,routinesByRole[role])
    assert.equal(clips.filter(c=>c.group==='captures').length,15)
  }
})

test('every library entry has an actor, available lines and finite staging across all casts',()=>{
  const options={...defaults(),cheeky:true}
  const game=new Match({...options,variant:'chess960',index:74})
  for(const clip of catalogue(true)) {
    const seed=413
    for(const style of ['court','medieval','modern','festival'] as const){
      const scripts=linesFor(clip,{...options,style},seed)
      assert.ok(clip.specialPlay?scripts.length>=5&&scripts.length<=6:
        clip.finale?scripts.length>=4&&scripts.length<=6:clip.trio?scripts.length>=5&&scripts.length<=7:clip.serial||clip.personal?scripts.length===3:clip.sketch?scripts.length>=3&&scripts.length<=6:scripts.length>0&&scripts.length<=2,clip.id)
      for(const s of scripts)assert.ok(s.text&&(!s.partner||clip.partner),clip.id)
    }
    const {lead,partner}=castFor(clip,game.initial,seed)
    assert.equal(lead.role,clip.role)
    assert.equal(partner?.role,clip.partner)
    assert.notEqual(lead.id,partner?.id)
    const {spec,from,to}=staging(clip,seed)
    assert.ok(Number.isFinite(from+to+moveDuration(spec)))
    if(!clip.react){
      assert.equal(sampleMove(spec,1).advance,1)
      if(spec.captured)assert.equal(sampleVictim(spec,1).scale,0)
    }
  }
})

test('the slow approach is monotone, keeps the contact beat and retimes every sound',()=>{
  let last=-1
  for(let i=0;i<=1000;i++) {
    const clock=i/1000
    const t=actionTime(clock,true)
    assert.ok(t>last)
    assert.ok(Math.abs(clock-clockTime(t,true))<1e-6)
    assert.equal(actionTime(clock,false),clock)
    assert.ok(captureWeight(clock)>=0&&captureWeight(clock)<=1)
    last=t
  }
  assert.ok(actionTime(.55,true)-actionTime(.45,true)<.045)
  assert.equal(actionTime(.5,true),.5)
  assert.equal(captureWeight(.5),1)
  assert.equal(captureWeight(0)+captureWeight(1),0)
  for(const clip of catalogue(true).filter(c=>c.group==='captures')) {
    const {spec}=staging(clip,502)
    const speed={...spec,slow:false}
    const swift=scoreMove(speed,moveDuration(speed))
    const held=scoreMove(spec,moveDuration(spec))
    assert.ok(held.seconds>2*swift.seconds)
    assert.equal(held.hits.length,swift.hits.length)
    for(const [i,hit] of held.hits.entries()){
      const original=swift.hits[i]
      assert.equal(hit.sound,original.sound)
      assert.ok(Math.abs(actionTime(hit.at/held.seconds,true)-original.at/swift.seconds)<1e-6)
    }
  }
})

test('record replay keeps the original identity, path and variant of special moves',()=>{
  const options=defaults(),all=catalogue()
  const demo=(fen:string,move:Move,expected:string)=>{
    const variant=expected==='castle960'?'chess960':expected==='drop-r'?'bughouse':'standard'
    const board=fromFen(fen,variant)
    const m=new Match({...options,variant},variant==='bughouse'?[board,fromFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1',variant,'B')]:[board])
    const turn=m.push(0,move,396)
    const clip=clipFromTurn(turn,options,all)
    assert.equal(clip.id,expected)
    const stage=staging(clip,turn.seed,turn)
    const cast=castFor(clip,m.initial,turn.seed,turn)
    assert.equal(cast.lead.id,turn.result.piece.id)
    assert.equal(stage.to,move.to)
    assert.equal(stage.from,move.from??move.to)
    if(turn.result.captured)assert.equal(cast.partner?.id,turn.result.captured.id)
    if(turn.result.move.capture!==undefined)assert.equal(stage.other,turn.result.move.capture)
    if(turn.result.move.castle)assert.equal(cast.partner?.role,'r')
  }
  const sq=parseSquare
  demo('4k3/8/8/8/8/8/8/5KR1 w G - 0 1',{from:5,to:6,castle:'king'},'castle960')
  demo('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',{from:sq('e5'),to:sq('d6')},'pass')
  demo('4k3/8/8/8/8/8/8/4K3[R] w - - 0 1',{from:null,to:32,drop:'r'},'drop-r')
  demo('r3k3/1P6/8/8/8/8/8/4K3 w - - 0 1',{from:49,to:56,promotion:'n'},'promote-n')
  const m=new Match(options)
  const turn=m.push(0,{from:12,to:28},791)
  assert.equal(clipFromTurn(turn,options,all).variant,moveVariant(movement(turn,options,null)))
})

test('capture settings act independently and spare the live partner',()=>{
  const o={...defaults(),variant:'bughouse' as const}
  const m=new Match(o)
  for(const b of [0,1] as const) {
    m.push(b,{from:12,to:28})
    m.push(b,{from:51,to:35})
    const turn=m.push(b,{from:28,to:35})
    assert.equal(movement(turn,{...o,autoZoom:false},null).slow,b===0)
    assert.equal(movement(turn,{...o,slowCaptures:false},null).slow,false)
    assert.equal(movement(turn,{...o,speed:'reduced'},null).slow,false)
  }
})
