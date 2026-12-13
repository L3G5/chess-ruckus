import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Vector3, Euler } from 'three'
import type { SetStyle } from '../../src/game/options'
import { humanEyeY } from '../../src/art/humans'
import { headY, headZ } from '../../src/art/costumes'
import { neckOf } from '../../src/art/turning'
import { restPose, type Role, type Pose } from '../choreography/model'
import { actionTime, clockTime } from '../choreography/timing'
import { spectatorPose } from './index'

const roles=['p','n','b','r','q','k'] as const
const styles=['court','festival','medieval','modern'] as const
const sides=[-1,1] as const

function turn(style:SetStyle,role:Role,d:number) {
  if(style==='court')return d*(role==='n'?1.09:role==='b'?.07:0)
  if(style==='festival')return d*(role==='n'?.54:role==='p'?.064:.11)
  return 0
}

// Apply the actual pivot, profile and pitch/roll corrections used by each rig.
function head(style:SetStyle,role:Role,p:Pose,restYaw:number) {
  const sculpt=style==='court', cartoon=style==='festival'
  const h=new Vector3()
  if(sculpt)h.y=neckOf(role)
  else if(cartoon)h.set(0,headY[role],headZ[role])
  else {
    const stretch=1+(p.stretch-1)*.73
    const scale=role==='p'?.87:role==='q'?1.027:role==='k'?1.07:1
    h.set(0,humanEyeY[role]*stretch-(1-stretch)*.085,.023/Math.sqrt(stretch)).multiplyScalar(scale)
  }
  const angle=(v:number)=>sculpt?v-.08*Math.sin(v):v
  return h.multiplyScalar(p.scale)
    .applyEuler(new Euler(angle(p.pitch),restYaw*(1-p.aim)+p.yaw,angle(p.roll),'YXZ'))
}

test('Spectators stay on their square and recover before the end of the capture',()=>{
  const rest=restPose()
  for(const style of styles)for(const role of roles)for(const side of sides){
    for(const t of [-1,0,.90,.91,1,2,NaN]){
      assert.deepEqual(spectatorPose(role,style,t,side,1),rest)
    }
    for(let i=0;i<=100;i++){
      const p=spectatorPose(role,style,i/100,side,583,turn(style,role,-1))
      assert.equal(p.advance,0)
      assert.equal(p.side,0)
      assert.ok(p.lift>=0 && p.lift<.13)
      assert.ok(p.blink>=0 && p.blink<=1)
      assert.deepEqual(p.left,rest.left)
      assert.deepEqual(p.right,rest.right)
      if(style==='court'){
        assert.deepEqual({...p,pitch:0,roll:0,lift:0},rest)
      }
    }
  }
})

test('Both profiles clear the requested side through contact at normal and slow speeds',()=>{
  for(const style of styles)for(const role of roles)for(const side of sides)for(const facing of sides) {
    const yaw=turn(style,role,facing)
    const start=head(style,role,restPose(),yaw)
    for(const slow of [false,true])for(const seed of [0,19,92,-1]){
      for(let i=25;i<=62;i++){
        const t=actionTime(clockTime(i/100,slow),slow)
        const p=spectatorPose(role,style,t,side,seed,yaw)
        const delta=head(style,role,p,yaw).sub(start)
        assert.ok(side*delta.x>=.14 && side*delta.x<=.2,
          [style,role,side,facing,t,delta.x].join(' '))
        assert.ok(delta.z>0)
      }
    }
  }
})

test('The six timings read through their silhouettes even with a photo or a plain carving',()=>{
  for(const style of styles) {
    const tracks=roles.map(role=>[.1,.145,.26,.32,.49,.76,.832].map(t=>{
      const p=spectatorPose(role,style,t,1,66)
      return [p.roll,p.pitch].map(n=>Math.round(n*20))
    }))
    assert.equal(new Set(tracks.map(a=>JSON.stringify(a))).size,roles.length)
  }
})

test('Seeking returns a fresh deterministic pose with continuous motion',()=>{
  for(const style of styles)for(const role of roles)for(const side of sides){
    const yaw=turn(style,role,1)
    const sample=(t:number)=>spectatorPose(role,style,t,side,-2147483648,yaw)
    const stale=sample(.27)
    stale.left.x=1
    assert.equal(sample(.27).left.x,0)
    const early=sample(.27)
    let before=sample(0)
    for(let i=1;i<=500;i++) {
      const current=sample(i/500)
      for(const k of ['roll','pitch','aim','lift','headRoll','headYaw','headPitch','stretch','scale'] as const)
        assert.ok(Math.abs(before[k]-current[k])<.023,[style,role,k,i].join(' '))
      before=current
    }
    assert.deepEqual(sample(.27),early)
  }
})
