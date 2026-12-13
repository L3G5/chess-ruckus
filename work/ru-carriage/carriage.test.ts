import assert from 'node:assert/strict'
import test from 'node:test'
import {captureName, restPose, sampleMove, sampleVictim, type MoveSpec} from '../choreography'
import {glove, mirror, opposite} from '../choreography/motion'

const nxq:MoveSpec={role:'n', captured:'q', distance:Math.sqrt(5), seed:43}
const casts=['court','festival','medieval','modern'] as const
const shows=casts.flatMap(style=>[true,false].flatMap(crowded=>[true,false].flatMap(photo=>
  ([-1,1,undefined] as const).map(cameraSide=>({...nxq,style,crowded,photo,cameraSide})))))

test('The carriage has a clean default and keeps the optional acts separate',()=>{
  assert.equal(captureName(nxq),'Royal carriage')
  assert.equal(captureName({...nxq,cheeky:true}),'Tip jar')
  assert.notEqual(captureName({...nxq,encore:true}),captureName(nxq))
  assert.notEqual(captureName({...nxq,interlude:true}),captureName(nxq))
  for(const sample of [sampleMove,sampleVictim]){
    for(const t of [.33,.426,.5,.621,.704,.82]){
      const actor=sample({...nxq,reduced:true},t)
      assert.deepEqual(actor,{...restPose(actor.advance),scale:actor.scale})
      assert.notEqual(sample(nxq,t).face,'kiss')
    }
  }
})

test('The driver catches her on the near side and lifts her before she lets go',()=>{
  for(const spec of shows){
    const near=spec.cameraSide??mirror(spec.seed)
    for(const t of [.33,.354,.396,.421,.438]){
      const driver=sampleMove(spec,t), queen=sampleVictim(spec,t)
      assert.equal(driver.aim,1)
      assert.equal(queen.aim,1)
      assert.equal(driver.scale,1)
      assert.equal(queen.scale,1)
      assert.equal(glove(driver,near).gesture,'open')
      assert.equal(glove(queen,opposite(near)).gesture,'open')
    }
    assert.ok(sampleMove(spec,.243).lift>sampleMove(spec,.354).lift)
    assert.ok(sampleMove(spec,.432).lift>sampleMove(spec,.354).lift+.14)
    assert.ok(sampleVictim(spec,.432).lift>sampleVictim(spec,.354).lift+.53)
  }
})

test('After the turn she waves, hangs in the air, notices, then bounces',()=>{
  for(const spec of shows){
    const near=spec.cameraSide??mirror(spec.seed)
    const wave=sampleVictim(spec,.546)
    const driver=sampleMove(spec,.546)
    assert.equal(wave.left.gesture,'open')
    assert.equal(wave.right.gesture,'open')
    assert.ok(wave.left.y>.35&&wave.right.y>.35)
    assert.ok(wave.yaw*near < -1.5&&driver.yaw*near>1.5)
    assert.equal(driver.left.gesture,'fist')
    assert.equal(driver.right.gesture,'fist')
    assert.ok(Math.abs(driver.roll)>.38)
    assert.equal(wave.roll,0)
    assert.equal(wave.headRoll,0)
    assert.equal(wave.scale,1)
    assert.equal(sampleVictim(spec,.575).scale,1)
    assert.equal(sampleVictim(spec,.621).face,'oops')
    if(!spec.crowded){
      assert.equal(sampleVictim(spec,.664).scale,1)
      assert.ok(wave.lift>driver.lift+.45)
      assert.ok(sampleVictim(spec,.686).lift>sampleVictim(spec,.664).lift)
    }
    assert.equal(sampleVictim(spec,.778).scale,0)
    assert.equal(sampleMove(spec,.749).advance,1)
    assert.equal(sampleMove(spec,.826).face,'shock')
    assert.equal(glove(sampleMove(spec,.826),near).gesture,'open')
  }
})

test('Both approaches clear the intervening squares and keep the landing centered',()=>{
  for(const spec of shows)for(const seed of [3,43,1001]){
    const route={...spec,seed}
    let prev=0
    for(let i=0;i<=180;i++){
      const driver=sampleMove(route,i/180)
      const at=driver.advance
      assert.ok(at>=prev&&at<=1)
      assert.ok(at-prev<.048)
      if(at>.25&&at<.75)assert.ok(driver.lift>1.2)
      if(i/180>.749)assert.equal(Math.abs(driver.side),0)
      prev=at
    }
  }
})
