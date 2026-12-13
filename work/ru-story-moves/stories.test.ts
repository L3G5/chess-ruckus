import test from 'node:test'
import assert from 'node:assert/strict'
import {Match} from '../../src/game/match'
import {proposeChapter,recordedStory,stageStoryMove} from '../../src/game/serial'
import {record} from '../../src/game/remarks'
import {movement} from '../../src/art/show'
import {availableClips,clipFromTurn,roles,staging} from '../../src/library/catalogue'
import {moveName,rotationSize,storyVariant} from '../choreography'
import {Director} from '../writers-room'
import {rehearsal} from '../russian-comedy/serial-positions'
import {series} from '../russian-comedy/serials'
import {storyMoves} from './index'

test('a quiet chapter uses its own travel, on the actual board and in a replay',()=>{
  for(const role of roles)for(const [id,entry] of storyMoves[role]){
    assert.equal(series.get(id)!.role,role,id)
    const variant=storyVariant(role,id)!
    assert.ok(variant>=rotationSize(role))
    const {options,start,moves,seeds}=rehearsal(id,'move')
    const match=new Match(options,[start])
    const director=new Director([start],()=>0,options.style)
    const clips=availableClips(options)
    const performed:string[]=[]
    for(const [i,m] of moves.entries()){
      const t=match.push(0,m,seeds[i])
      const serial=proposeChapter(match.turns,t,options)
      t.scene=director.afterMove(t.before,t.result,i+1,options,{serial})
      stageStoryMove(t)
      t.remarks=t.scene?record(t.scene,i+1,p=>director.actor(p)):[]
      const story=recordedStory(t,options)
      if(story?.id!==id)continue
      performed.push(story.steps.at(-1)!.moment)
      assert.equal(t.routine,variant)
      assert.equal(moveName(movement(t,options,t.scene??null)),entry[0])
      const clip=clipFromTurn(t,options,clips)
      assert.equal(clip.id,role+variant)
      const {spec,from,to}=staging(clip,t.seed,t)
      assert.equal(moveName(spec),entry[0])
      assert.equal(from,m.from)
      assert.equal(to,m.to)
    }
    assert.deepEqual(performed,['setup','middle','move'],id)
    const before=match.turns.map(t=>t.routine)
    match.undo()
    match.redo()
    assert.deepEqual(match.turns.map(t=>t.routine),before)
  }
})

test('a bystander can tell the story without lending the mover a prop',()=>{
  const {options,start,moves,seeds}=rehearsal('elastic','move')
  const match=new Match(options,[start])
  const one=match.push(0,moves[0],seeds[0])
  const setup=proposeChapter(match.turns,one,options)!
  assert.equal(setup.id,'elastic')
  const two=match.push(0,moves[1],seeds[1])
  const regular=two.routine
  two.scene={lines:[],serial:{...setup,steps:[...setup.steps,{moment:'middle',seed:two.seed}]}}
  stageStoryMove(two)
  assert.equal(two.routine,regular)
  assert.equal(storyVariant('p','elastic'),undefined)
  assert.equal(recordedStory(two,options),undefined)
})

test('a late chapter leaves captures and exits to the two actors in the scene',()=>{
  for(const ending of ['taken','take'] as const){
    const {options,start,moves,seeds}=rehearsal('elastic',ending)
    const match=new Match(options,[start])
    const director=new Director([start],()=>0,options.style)
    for(const [i,m] of moves.entries()){
      const t=match.push(0,m,seeds[i])
      t.scene=director.afterMove(t.before,t.result,i+1,options,{serial:proposeChapter(match.turns,t,options)})
      stageStoryMove(t)
      t.remarks=t.scene?record(t.scene,i+1,p=>director.actor(p)):[]
    }
    const capture=match.turns.at(-1)!
    assert.ok(capture.result.captured)
    assert.equal(recordedStory(capture,options)!.steps.at(-1)!.moment,ending)
    assert.equal(capture.routine,undefined)
    assert.equal(clipFromTurn(capture,options,availableClips(options)).group,'captures')
  }
})
