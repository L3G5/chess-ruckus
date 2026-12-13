import {test} from 'node:test'
import assert from 'node:assert/strict'
import {sampleMove,type MoveSpec} from '../choreography'
import {clockTime} from '../choreography/timing'
import {scoreMove} from '../foley/score'
import {mopSide,rap} from './index'

const take:MoveSpec={role:'b',captured:'r',interlude:true,distance:6*Math.SQRT2,seed:42}
test('only the full bishop and rook interlude chooses a live mop hand',()=>{
  assert.equal(mopSide(take,14,56,0),1)
  assert.equal(mopSide(take,14,56,Math.PI),-1)
  for(const patch of [{role:'r'},{captured:'p'},{interlude:false},{reduced:true},{special:'drop'}] as const)
    assert.equal(mopSide({...take,...patch},14,56,0),undefined)
})

test('the bishop stops for the two taps and extends the same hand for the higher beat',()=>{
  for(const propSide of [-1,1] as const)for(const seed of [0,1,42,222]){
    const spec={...take,seed,propSide}
    const pose=(t:number)=>{
      const p=sampleMove(spec,t)
      rap(p,t,propSide,-propSide*Math.PI/2)
      return p
    }
    const grip=(t:number)=>propSide===1?pose(t).right:pose(t).left
    assert.equal(pose(.356).advance,pose(.48).advance)
    assert.ok(pose(.321).advance>.84)
    assert.ok(grip(.321).y>grip(.394).y+.22)
    assert.ok(grip(.48).y>grip(.321).y)
    assert.ok(grip(.48).z>grip(.321).z)
    for(const t of [0,1])assert.deepEqual(pose(t),sampleMove(spec,t))
    for(const slow of [true,false]){
      const score=scoreMove({...spec,slow},2500)
      for(const at of [.321,.48]){
        const hit=score.hits.find(h=>h.sound==='wood'&&Math.abs(h.at-clockTime(at,slow)*2.5)<1e-6)
        assert.ok(hit)
        assert.equal(Math.sign(hit.offset),propSide)
      }
    }
  }
})
