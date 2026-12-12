import assert from 'node:assert/strict'
import {test} from './launch.mjs'
await test('reject',async(p,out)=>{
  out.runs=await p.evaluate(()=>{
    const run=(setting,overlap)=>{
      initRun('iron','move',setting)
      const history=[step(0)]
      finishLine()
      history.push(step(1))
      if(overlap) advance(1050)
      else finishLine()
      history.push(step(2))
      finishLine()
      game.director.random=()=>.99
      history.push(step(3))
      finishLine()
      game.director.random=()=>0
      history.push(step(4))
      return history
    }
    return {overlap:run({},true),control:run({},false)}
  })
  assert.deepEqual(out.runs.overlap.flatMap(s=>s.accepted??[]),['setup','middle'])
  assert.equal(out.runs.overlap[2].scene,'middle')
  assert.equal(out.runs.overlap[2].remarks,0)
  assert.equal(out.runs.overlap[4].accepted,'middle')
  assert.deepEqual(out.runs.control.flatMap(s=>s.accepted??[]),['setup','middle','move'])
  assert.deepEqual(out.faults,[])
})
