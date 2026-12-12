import assert from 'node:assert/strict'
import test from 'node:test'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec, type Pose, type Role } from '../choreography'
import { interludes } from '../ru-captures'
import { interludeActs } from './index'

const movers:Role[]=['p','n','b','r','q','k']
const partners=['p','n','b','r','q'] as const
const steps={p:Math.SQRT2,n:Math.sqrt(5),b:Math.SQRT2,r:1,q:1,k:1}
const clips = movers.flatMap(role => partners.map(captured => ({
  role,captured,distance:steps[role],seed:43,interlude:true,
})))
const stages=[.228,.318,.41,.49,.538,.6,.634,.715]

test('all titles agree and the choreography dispatcher selects each interlude',()=>{
  assert.equal(clips.length,30)
  for(const spec of clips) {
    const {role,captured}=spec
    const key=`${role}${captured}` as keyof typeof interludes
    const expected=interludes[key].title[1]
    assert.equal(captureName(spec),expected)
    assert.equal(interludeActs[role][captured][0],expected)
  }
})

function visible(p:Pose) {
  for(const component of [p,p.left,p.right]) for(const value of Object.values(component)) {
    if(typeof value==='number') assert.ok(Number.isFinite(value))
    assert.notEqual(value,'rude')
  }
  assert.ok(p.advance>=0 && p.advance<=1)
  assert.ok(p.aim>=0 && p.aim<=1)
  assert.ok(p.scale>=0 && p.scale<=1.25)
  assert.ok(p.lift>=0 && p.lift<2.5)
  assert.ok(p.stretch>=.44 && p.stretch<=1.46)
  assert.ok(p.blink>=0 && p.blink<=1.001)
}

test('actors begin, contact and leave on time. Both sides are seekable',()=>{
  for(const clip of clips) for(const seed of [12,43,44,-897]) {
    const spec={...clip,seed}
    assert.deepEqual(sampleMove(spec,0),restPose())
    assert.deepEqual(sampleMove(spec,1),restPose(1))
    assert.deepEqual(sampleVictim(spec,0),restPose())
    assert.equal(sampleVictim(spec,.76).scale,0)
    assert.ok(sampleVictim(spec,.48).scale>=.6)
    const frames=stages.map(t=>[sampleMove(spec,t),sampleVictim(spec,t)])
    for(let i=0;i<=100;i++){
      visible(sampleMove(spec,i/100))
      visible(sampleVictim(spec,i/100))
    }
    for(let i=stages.length-1;i>=0;i--) {
      const t=stages[i]
      assert.deepEqual(frames[i],[sampleMove(spec,t),sampleVictim(spec,t)])
    }
  }
})

test('both actors get distinct gestures across all thirty scenes and both previous takes',()=>{
  for(const sample of [sampleMove,sampleVictim]){
    const fingerprint=(spec:MoveSpec)=>JSON.stringify(stages.map(t=>{
      const {left,right,roll,yaw,headPitch,headRoll}=sample(spec,t)
      return [left,right,roll,yaw,headPitch,headRoll]
    }))
    const fingerprints=new Set<string>()
    for(const clip of clips) {
      const signature=fingerprint(clip)
      fingerprints.add(signature)
      for(const encore of [false,true]) assert.notEqual(signature,fingerprint({...clip,interlude:false,encore}))
    }
    assert.equal(fingerprints.size,30)
  }
})

test('reduced motion skips both performances. Special capture and cheeky choices keep precedence',()=>{
  for(const clip of clips) for(const t of stages) {
    const spec={...clip,reduced:true}
    for(const sample of [sampleMove,sampleVictim]) assert.deepEqual(sample(spec,t),sample({...spec,interlude:false},t))
  }
  const special:MoveSpec[]=[
    {...clips[0],special:'enPassant'},
    {...clips[3],special:'promotion',promotion:'q'},
    {...clips[9],cheeky:true},
    {...clips[21],cheeky:true},
  ]
  for(const spec of special){
    assert.equal(captureName(spec),captureName({...spec,interlude:false}))
    for(const sample of [sampleMove,sampleVictim]) for(const t of stages)
      assert.deepEqual(sample(spec,t),sample({...spec,interlude:false},t))
  }
})
