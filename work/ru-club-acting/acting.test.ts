import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose, type Pose } from '../choreography/model'
import { clubBits } from '../ru-club'
import { livePose } from '../ru-live-acting'
import { clubPose, scenes } from './index'
import type { Situation } from './actor'

const keys = Object.keys(clubBits) as Situation[]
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
    close(x.scale,y.scale)
    assert.equal(x.gesture,y.gesture)
  }
  assert.equal(a.face,b.face)
}

test('Every bilingual exchange has a unique set of four playable marks within its situation', () => {
  for (const key of keys) {
    assert.equal(scenes[key].length,clubBits[key].length)
    assert.equal(new Set(scenes[key].map(x=>x[0].join(' '))).size,scenes[key].length,key)
    for (const [row] of scenes[key]) {
      assert.notEqual(row[0],row[3],key)
      assert.notEqual(row[1],row[2],key)
    }
  }
})

test('Club dialogue stays continuous through a speaker change and holds the last image', () => {
  for (const key of keys) for (const row of clubBits[key].keys()) {
    for (const actor of actors) for (const s of sides) {
      const sample = (line:0|1, t:number) => clubPose(key,row,actor,line,t,s,43)
      assert.deepEqual(sample(0,1),sample(1,0),key)
      assert.deepEqual(sample(1,.808),sample(1,1),key)
      assert.deepEqual(sample(0,-.14),sample(0,0),key)
      assert.deepEqual(sample(1,1.1),sample(1,1),key)
      assert.deepEqual(sample(0,.65),livePose(key,row,actor,0,.65,s,43),key)
      assert.notDeepEqual(sample(0,.65),sample(1,.65),key)
    }
  }
})

test('Fixed positions mirror exactly and every glove is family friendly', () => {
  for(const key of keys) for(const row of clubBits[key].keys()) {
    for(const actor of actors) for(const line of actors) for (let frame=0;frame<=20;++frame) {
      const a=clubPose(key,row,actor,line,frame/20,1,7)
      const b=clubPose(key,row,actor,line,frame/20,-1,7)
      assertMirrored(a,b)
      assert.equal(a.aim,1)
      assert.equal(a.scale,1)
      assert.equal(a.advance,0)
      assert.equal(a.side,0)
      assert.ok(a.stretch>.58&&a.stretch<1.38)
      assert.ok(a.blink>=0&&a.blink<=1)
      assert.ok(a.lift>=0&&a.lift<.39)
      for(const glove of [a.left,a.right]){
        assert.notEqual(glove.gesture,'rude')
        assert.ok(Math.hypot(glove.x,glove.y,glove.z)<.74)
      }
    }
  }
})

test('Five hoofbeats, a late ping and an aborted jump follow the shared cue sheet', () => {
  for(const at of [.33,.66,.97,1.15,1.31]){
    const pose=(time:number)=>clubPose('pin',3,1,time<1?0:1,time%1,-1,7)
    assert.ok(pose(at-.071).lift>pose(at).lift+.023)
  }
  for(const actor of actors) assert.ok(clubPose('rim',0,actor,1,.564,1,7).blink>.99)
  assert.ok(clubPose('mirror',3,0,0,.265,1,7).lift<.049)
  assert.equal(clubPose('stable',0,1,1,1,-1,7).blink,1)
  assert.equal(clubPose('opposition',5,0,1,1,1,7).blink,1)
  assert.ok(clubPose('fianchetto',5,0,1,.306,1,7).lift>.14)
})

test('A sleeping queen, one covered eye and staggered bows follow the assigned speaker', () => {
  const sleeper=clubPose('early',0,0,0,.61,1,9)
  const sentry=clubPose('early',0,1,0,.61,-1,9)
  assert.equal(sleeper.blink,1)
  assert.equal(sentry.blink,0)
  const cover=clubPose('battery',0,0,1,.46,1,9)
  assert.equal(cover.right.gesture,'open')
  assert.ok(cover.right.y>.38 && cover.right.y>cover.left.y+.2)
  const dip=(actor:0|1, t:number)=>clubPose('battery',5,actor,1,t,actor?-1:1,9).pitch
  assert.ok(dip(1,.23)>dip(0,.23)+.2)
  assert.ok(dip(0,.61)>dip(1,.61))
  const ears=clubPose('pin',4,0,1,.586,1,9)
  for(const hand of [ears.right,ears.left]) {
    assert.equal(hand.gesture,'point')
    assert.ok(hand.y>.5)
  }
})

test('Missing rows fall back to rest. Poses are independent even on a repeated seek', () => {
  assert.deepEqual(clubPose('twins',-1,0,0,.2,1,0),restPose())
  const take = () => clubPose('stable',2,0,1,.375,1,4)
  const copy = take()
  copy.right.x = 111
  assert.notEqual(take().right.x,111)
})
