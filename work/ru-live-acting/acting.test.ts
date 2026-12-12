import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose, type Pose } from '../choreography/model'
import { liveBits } from '../ru-live'
import { livePose } from './index'
import { scenes, type Context } from './scenes'

const keys = Object.keys(liveBits) as Context[]
const actors = [0,1] as const
const sides = [-1,1] as const
const close = (x:number, y:number) => assert.ok(Math.abs(x-y)<1e-9, x+' vs '+y)

function assertMirrored(a:Pose,b:Pose) {
  for (const k of ['stretch','blink','headPitch','pitch','lift'] as const) close(a[k],b[k])
  for (const k of ['roll','yaw','headYaw','headRoll'] as const) close(a[k],-b[k])
  for(const [x,y] of [[a.left,b.right], [a.right,b.left]]) {
    close(x.x,-y.x)
    close(x.roll,-y.roll)
    close(x.y,y.y)
    close(x.z,y.z)
    assert.equal(x.gesture,y.gesture)
  }
  assert.equal(a.face,b.face)
}

test('Every bilingual exchange has a unique set of four playable marks within its situation', () => {
  for (const key of keys) {
    assert.equal(scenes[key].length,liveBits[key].length)
    assert.equal(new Set(scenes[key].map(x=>x.join(' '))).size,scenes[key].length,key)
    for (const row of scenes[key]) {
      assert.notEqual(row[0],row[3],key)
      assert.notEqual(row[1],row[2],key)
    }
  }
})

test('Live dialogue stays continuous through a speaker change and holds the last image', () => {
  for (const key of keys) for (const row of liveBits[key].keys()) {
    for (const actor of actors) for (const s of sides) {
      const sample = (line:0|1, t:number) => livePose(key,row,actor,line,t,s,43)
      assert.deepEqual(sample(0,1),sample(1,0),key)
      assert.deepEqual(sample(1,.808),sample(1,1),key)
      assert.deepEqual(sample(0,-.14),sample(0,0),key)
      assert.deepEqual(sample(1,1.1),sample(1,1),key)
      assert.deepEqual(sample(0,.65),sample(0,.65),key)
      assert.notDeepEqual(sample(0,.65),sample(1,.65),key)
    }
  }
})

test('Both marks are stationary and mirrored. Only the cheeky pawn uses a rude glove', () => {
  for(const key of keys) for(const row of liveBits[key].keys()) {
    let rude=false
    for(const actor of actors) for(const line of actors) for (let frame=0;frame<=20;++frame) {
      const a=livePose(key,row,actor,line,frame/20,1,7)
      const b=livePose(key,row,actor,line,frame/20,-1,7)
      assertMirrored(a,b)
      assert.equal(a.aim,1)
      assert.equal(a.scale,1)
      assert.equal(a.advance,0)
      assert.equal(a.side,0)
      assert.ok(a.stretch>.58&&a.stretch<1.38)
      assert.ok(a.blink>=0&&a.blink<=1)
      assert.ok(a.lift>=0&&a.lift<.39)
      if(a.left.gesture==='rude'||a.right.gesture==='rude') {
        assert.ok(key==='rude' && actor===0)
        rude=true
      }
    }
    assert.equal(rude,key==='rude')
  }
})

test('The photographer catches a blink, a trapped button springs loose and two bad photos trade places', () => {
  assert.ok(livePose('castle',4,0,1,.477,1,7).blink>.9)
  assert.ok(livePose('pass',4,1,1,.25,-1,7).lift>.14)
  assert.equal(livePose('repetition',4,0,0,.61,1,7).blink,1)
  assert.equal(livePose('repetition',4,1,1,.76,-1,7).blink,1)
  assert.equal(livePose('repetition',4,0,1,.76,1,7).blink,0)
  assert.equal(livePose('castle',0,0,1,1,1,7).blink,1)
})

test('Missing rows fall back to rest. Poses are independent even on a repeated seek', () => {
  assert.deepEqual(livePose('check',-1,0,0,.2,1,0),restPose())
  const take = () => livePose('fork',2,0,1,.375,1,4)
  const copy = take()
  copy.right.x = 111
  assert.notEqual(take().right.x,111)
})
