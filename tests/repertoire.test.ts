import test from 'node:test'
import assert from 'node:assert/strict'
import { fromFen } from '../work/chess'
import { Director } from '../work/writers-room'
import { variantCount } from '../work/choreography'
import { Match } from '../src/game/match'
import { audible, record } from '../src/game/remarks'
import { defaults } from '../src/game/options'
import { movement } from '../src/art/show'
import { availableClips, castFor, clipFromTurn, staging } from '../src/library/catalogue'
import { previewLink, readScreening } from '../src/library/links'
import { scoreMove } from '../work/foley/score'

test('quiet moves show every routine before repeating, even with identical seed draws',()=>{
  const o=defaults(),m=new Match(o),clips=availableClips(o)
  for(let i=0;i<12;i++){
    const white=8+i,black=48+i%8-8*Math.floor(i/8)
    m.push(0,{from:white,to:white+8},1024)
    m.push(0,{from:black,to:black-8},1024)
  }
  const count=variantCount('p')
  const chosen=m.turns.map(t=>t.routine)
  assert.equal(new Set(chosen.slice(0,count)).size,count)
  assert.equal(new Set(chosen.slice(count)).size,count)
  assert.notEqual(chosen[count-1],chosen[count])
  for(const turn of m.turns) {
    assert.equal(clipFromTurn(turn,o,clips).variant,turn.routine)
    assert.equal(movement(turn,o,null).variant,turn.routine)
  }
  m.undo()
  m.redo()
  assert.deepEqual(m.turns.map(t=>t.routine),chosen)
  m.undo()
  assert.equal(m.push(0,{from:19,to:27},1024).routine,chosen[22])
  assert.equal(m.canRedo,false)
})

test('recorded exchanges honor all opt-outs after the game, undo and redo',()=>{
  const o={...defaults(),language:true,cheeky:true}
  const m=new Match(o,[fromFen('7k/8/8/3pP3/8/8/8/K7 w - d6 0 1')])
  const turn=m.push(0,{from:36,to:43})
  const picks=[0,.999]
  const director=new Director(m.initial,()=>picks.shift()!)
  const scene=director.afterMove(turn.before,turn.result,1,o)!
  assert.equal(scene.language,true)
  turn.remarks=record(scene,1,p=>director.actor(p))
  assert.ok(turn.remarks.length)
  assert.deepEqual(audible(turn.remarks,{...o,language:false}),[])
  assert.deepEqual(audible(turn.remarks,{...o,frequency:'off'}),[])
  assert.deepEqual(audible(turn.remarks,{...o,cheeky:false}),turn.remarks)
  assert.ok(m.undo())
  assert.equal(m.turns.length,0)
  assert.ok(m.redo())
  assert.deepEqual(audible(m.last(0)?.remarks,o).map(line=>line.text),scene.lines.map(line=>line.text))
  assert.ok(!m.exportMoves().includes(scene.lines[0].text))
})

test('a post-move sketch replays the actual onlookers and stays behind its own content switch',()=>{
  const o={...defaults(),cheeky:true}
  const m=new Match(o)
  m.push(0,{from:12,to:28})
  m.push(0,{from:48,to:40})
  const turn=m.push(0,{from:3,to:12})
  const director=new Director(m.initial,()=>0)
  const scene=director.afterMove(turn.before,turn.result,3,o)!
  turn.scene=scene
  assert.equal(scene.stunt?.kind,'rude')
  const clip=availableClips(o).find(c=>c.id===scene.stunt!.kind)!
  const cast=castFor(clip,m.initial,turn.seed,turn)
  assert.equal(cast.lead.id,scene.stunt!.actor.id)
  assert.equal(cast.partner?.id,turn.result.piece.id)
  const {from,to,other,spec}=staging(clip,turn.seed,turn)
  assert.equal(from,to)
  assert.notEqual(from,other)
  assert.equal(spec.captured,undefined)
  const remarks=record(scene,3,p=>director.actor(p))
  assert.ok(remarks.length)
  assert.deepEqual(audible(remarks,defaults()),[])
  assert.equal(availableClips(defaults()).some(c=>c.id==='rude'),false)
  assert.equal(availableClips({...o,antics:false}).some(c=>c.id==='slap'||c.flirt||c.id==='rude'),false)
})

test('a checkmating turn can replay its final reaction with the fallen king',()=>{
  const o=defaults(),m=new Match(o)
  for(const [from,to] of [[13,21],[52,36],[14,30],[59,31]]) m.push(0,{from,to})
  const turn=m.last(0)!
  assert.equal(turn.result.status.reason,'checkmate')
  const mate=availableClips(o).find(c=>c.id==='mate')!
  const cast=castFor(mate,m.initial,turn.seed,turn)
  assert.equal(cast.lead.role,'q')
  assert.equal(cast.partner?.role,'k')
  assert.equal(cast.partner?.color,'w')
})

test('repeated pawn captures use all three sketches and replay the chosen pair and score',()=>{
  const options=defaults(),m=new Match(options),clips=availableClips(options)
  // 1.e4 d5 2.exd5 c6 3.dxc6 bxc6
  for(const [from,to] of [[12,28],[51,35],[28,35],[50,42],[35,42],[49,42]]){
    m.push(0,{from,to},142)
  }
  const takes=m.turns.filter(t=>t.result.captured)
  assert.equal(takes.length,3)
  assert.equal(takes.filter(t=>t.encore).length,1)
  assert.equal(takes.filter(t=>t.interlude).length,1)
  const original=takes.map(t=>clipFromTurn(t,options,clips).id)
  assert.deepEqual(new Set(original),new Set(['pxp','pxp-encore','pxp-story']))
  assert.ok(m.undo())
  assert.ok(m.redo())
  for(const turn of takes){
    const spec=movement(turn,options,null)
    const clip=clipFromTurn(turn,options,clips)
    const screen=staging(clip,turn.seed,turn)
    assert.equal(!!spec.encore,!!screen.spec.encore)
    assert.equal(!!spec.interlude,!!screen.spec.interlude)
    assert.deepEqual(scoreMove(screen.spec,2350).hits,scoreMove(spec,2350).hits)
  }
})

test('a shared clip can open only a clean library take, without game or user data',()=>{
  const page='https://games.example/chess/?language=1&private=example#analysis'
  const clips=availableClips({...defaults(),cheeky:true})
  for(const clip of clips){
    const url=previewLink(page,clip,'modern',153)
    if(clip.flirt||clip.react==='rude'||clip.table==='rude'){
      assert.equal(url,undefined)
      assert.equal(readScreening('https://games.example/?clip='+clip.id+'&cheeky=1'),undefined)
    } else {
      assert.ok(url)
      assert.equal(url,'https://games.example/chess/?clip='+clip.id+'&set=modern&take=153')
      assert.deepEqual(readScreening(url),{id:clip.id,style:'modern',seed:153})
    }
  }
  assert.deepEqual(readScreening('https://games.example/?clip=nxn&set=not-a-set&take=-2'),
    {id:'nxn',style:'court',seed:43})
})
