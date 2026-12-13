// Run with node --import tsx work/ru-pantomime/verify.ts
import assert from 'node:assert/strict'
import { actionTime, clockTime, moveDuration, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { interludeActs } from '../ru-staging'
import { queue, royal } from './index'

interludeActs.p.p = queue
interludeActs.k.b = royal

const overlap = []
for (let seed = 0; seed < 128; ++seed) {
  const pp: MoveSpec = {role:'p',captured:'p',seed,distance:Math.SQRT2,interlude:true,slow:true}
  const kb: MoveSpec = {...pp,role:'k',captured:'b',distance:seed%2 ? 1 : Math.SQRT2}
  for (const spec of [pp,kb]) {
    let previous = 0
    assert.deepEqual(sampleMove(spec,0),restPose())
    assert.deepEqual(sampleMove(spec,1),restPose(1))
    for (let j = 0; j <= 180; ++j) {
      const t = j/180
      const p = sampleMove(spec,t), v = sampleVictim(spec,t)
      assert.ok(p.advance >= previous && p.advance <= 1)
      assert.ok(p.scale === 1 && v.scale <= 1 && v.scale >= 0)
      previous = p.advance
      for (const a of [p,v]) {
        assert.ok(a.lift < 1.12)
        for (const glove of [a.left,a.right]) assert.notEqual(glove.gesture,'rude')
      }
    }
    assert.equal(sampleMove(spec,.795).advance,1)
    assert.equal(sampleVictim(spec,.76).scale,0)
    for (const sample of [sampleMove,sampleVictim]) for (const t of [.24,.41,.5,.56,.685,.82]) {
      assert.deepEqual(sample({...spec,reduced:true},t),sample({...spec,reduced:true,interlude:false},t))
      assert.deepEqual(sample({...spec,cheeky:true},t),sample(spec,t))
    }
  }
  const place = sampleVictim(pp,.28)
  assert.ok(place.left.gesture === 'point' && place.right.gesture === 'point')
  assert.ok(place.left.roll < -2.4 && place.right.roll > 2.4)
  const hop = sampleMove(pp,.503)
  assert.ok(hop.lift>.5&&hop.advance>.36)
  const winner = sampleMove(pp,.617), protest = sampleVictim(pp,.617)
  assert.ok(winner.left.x > .31 && winner.right.x < -.31)
  assert.ok(winner.face === 'smug' && winner.aim === 0 && winner.advance > .68)
  assert.ok(protest.face === 'angry' && protest.scale === 1)
  overlap.push((clockTime(.686,true)-clockTime(.568,true))*moveDuration(pp))
  for (const t of [.25, .427]) {
    const king = sampleMove(kb,t), bishop = sampleVictim(kb,t)
    assert.ok(Math.abs(king.roll)>.3 && king.roll === bishop.roll)
    for (const performer of [king, bishop]) {
      assert.equal(performer.left.gesture,'point')
      assert.equal(performer.right.gesture,'point')
      assert.ok(performer.left.y>.5 && performer.right.y>.5)
    }
  }
  assert.ok(sampleVictim(kb,.6).stretch < .48)
  assert.equal(sampleVictim(kb,.68).scale,0)
  assert.equal(sampleMove(kb,.819).right.gesture,'point')
}
console.log('128 seeds, both king distances, all start, finish, scene and movement checks passed')
console.log('Folded arms until victim reaches half scale in ms', Math.floor(Math.min(...overlap)), Math.ceil(Math.max(...overlap)))
console.log('Suggested PP and KB poster actions',actionTime(.508,true),actionTime(.402,true))
