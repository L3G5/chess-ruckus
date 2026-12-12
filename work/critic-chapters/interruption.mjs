import assert from 'node:assert/strict'
import {test} from './launch.mjs'
await test('interruption',async(p,out)=>{
  out.runs=await p.evaluate(()=>{
    const run=(freq,how)=>{
      initRun('iron','move',{frequency:freq})
      const history=[step(0)]
      finishLine()
      game.director.random=()=>.99
      history.push(step(1))
      finishLine()
      game.director.random=()=>0
      game.perform(0,moves[2],seeds[2])
      const candidate=game.match.turns.at(-1)
      advance((game.main.finalTime-game.time)/2)
      if(how==='settings')game.apply({...game.options,volume:.31},game.photos)
      if(how==='undo-redo'){
        game.command('undo')
        game.command('redo')
      }
      if(how==='control')complete()
      history.push({san:candidate.result.san,scene:candidate.scene?.serial?.steps.at(-1)?.moment,
         accepted:recordedStory(candidate,game.options)?.steps.at(-1)?.moment,remarks:candidate.remarks?.length,visible:!!game.voice.current,
         directorSpoke:game.director.spoke,active:!!game.voice.current,mainBusy:game.main.busy})
      finishLine()
      game.director.random=()=>.99
      history.push(step(3))
      finishLine()
      game.director.random=()=>0
      history.push(step(4))
      return history
    }
    return {settings:run('often','settings'),undoRedo:run('often','undo-redo'),control:run('often','control')}
  })
  for(const key of ['settings','undoRedo']){
    const path=out.runs[key]
    assert.equal(path[2].scene,'middle')
    assert.equal(path[2].accepted,undefined)
    assert.equal(path[4].accepted,'middle')
  }
  assert.deepEqual(out.runs.control.flatMap(s=>s.accepted??[]),['setup','middle','move'])
  assert.deepEqual(out.faults,[])
})
