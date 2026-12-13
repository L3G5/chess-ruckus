import assert from 'node:assert/strict'
import test from 'node:test'
import { captureName, sampleMove, sampleVictim, type MoveSpec, type Side } from '../choreography'
import { glove, mirror, opposite } from '../choreography/motion'

const sets=['medieval','modern','court','festival'] as const
const base:MoveSpec={role:'q', captured:'n', seed:43, distance:1}
const hands: Array<Side|undefined>=[1,-1,undefined]

test('Royal escort holds the dip at full size and lets only the queen recover',()=>{
  assert.equal(captureName(base),'Royal escort')
  for(const style of sets)for(const crowded of [true,false])for(const cameraSide of hands){
    const spec={...base,style,crowded,cameraSide}
    const side=cameraSide??mirror(spec.seed)
    for(const t of [.323,.401,.452,.50,.55]){
      const q=sampleMove(spec,t),n=sampleVictim(spec,t)
      assert.equal(q.scale,1)
      assert.equal(n.scale,1)
      assert.equal(q.aim,1)
      assert.equal(n.aim,1)
      assert.equal(glove(q,side).gesture,'open')
      assert.equal(glove(n,opposite(side)).gesture,'open')
    }
    const lead=(t:number)=>sampleMove(spec,t)
    const partner=(t:number)=>sampleVictim(spec,t)
    assert.ok(lead(.40).pitch<0&&partner(.40).pitch>0)
    assert.ok(lead(.50).pitch>.55&&partner(.50).pitch<-.84)
    assert.equal(partner(.5).face,'smile')
    assert.equal(partner(.565).face,'shock')
    assert.equal(partner(.565).scale,1)
    assert.ok(lead(.65).pitch<0&&partner(.65).pitch<-1.4)
    assert.equal(partner(.78).scale,0)
    assert.equal(lead(.87).advance,1)
  }
})

test('The step stays on the route and reduced motion bypasses the dance',()=>{
  for(const seed of [0,43,49,121,813,-6])for(const distance of [1, Math.SQRT2,3,7,7*Math.SQRT2]){
    for(const crowded of [true,false]){
      const spec={...base,seed,distance,crowded}
      let previous=0
      for(let i=0;i<=120;i++) {
        const q=sampleMove(spec,i/120)
        assert.ok(q.advance>=0&&q.advance<=1)
        assert.ok(Math.abs(q.advance-previous)<.08)
        previous=q.advance
      }
    }
  }
  const reduced={...base,reduced:true}
  for(const sample of [sampleMove,sampleVictim]){
    const actor=sample(reduced,.5)
    assert.equal(actor.pitch,0)
    assert.equal(actor.lift,0)
    assert.equal(actor.aim,0)
    assert.equal(actor.right.gesture,'fist')
    assert.equal(actor.left.gesture,'fist')
  }
})

test('A portrait leaves room above the tilted base without dropping the dance',()=>{
  for(const style of sets)for(const crowded of [true,false])for(const cameraSide of hands){
    const spec={...base,style,crowded,cameraSide,photo:true}
    const queen=sampleMove(spec,.508)
    const knight=sampleVictim(spec,.508)
    assert.ok(queen.pitch>.35&&queen.pitch<sampleMove({...spec,photo:false},.508).pitch)
    assert.equal(knight.scale,1)
    assert.ok(knight.pitch<-.84)
    assert.ok(sampleMove(spec,.32).advance>=0)
    assert.equal(sampleMove(spec,.864).advance,1)
  }
})
