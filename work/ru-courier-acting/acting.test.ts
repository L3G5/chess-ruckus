import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose, type Pose } from '../choreography/model'
import { courierBits } from '../ru-couriers'
import { livePose } from '../ru-live-acting'
import { courierPose, scenes } from './index'
import type { Courier } from './actor'

const keys = Object.keys(courierBits) as Courier[]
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

test('All 104 courier exchanges have distinct opening, listening, reply and reaction combinations', () => {
  const signatures=Object.values(scenes).flat().map(x=>x[0].join(' '))
  assert.equal(signatures.length,104)
  assert.equal(new Set(signatures).size,104)
  for (const key of keys) {
    assert.equal(scenes[key].length,courierBits[key].length)
    for (const [row] of scenes[key]) {
      assert.notEqual(row[0],row[3],key)
      assert.notEqual(row[1],row[2],key)
    }
  }
})

test('Courier dialogue stays continuous through a speaker change and holds the last image', () => {
  for (const key of keys) for (const row of courierBits[key].keys()) {
    for (const actor of actors) for (const s of sides) {
      const sample = (line:0|1, t:number) => courierPose(key,row,actor,line,t,s,43)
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
  for(const key of keys) for(const row of courierBits[key].keys()) {
    for(const actor of actors) for(const line of actors) for (let frame=0;frame<=20;++frame) {
      const a=courierPose(key,row,actor,line,frame/20,1,7)
      const b=courierPose(key,row,actor,line,frame/20,-1,7)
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

function read(key:Courier, row:number, actor:0|1, time:number) {
  const line=time<1?0:1
  return courierPose(key,row,actor,line,time-line,1,7)
}

test('The guest keeps the same business when the king takes the first line', () => {
  const onFloor=read('arrivalN',3,0,1.3)
  const onBrow=read('repeatN',3,0,1.34)
  close(onBrow.right.x,onFloor.right.x)
  assert.ok(onBrow.right.y>onFloor.right.y+.25)
  assert.equal(onBrow.right.gesture,'point')
  const hit=read('repeatN',3,1,1.47)
  assert.ok(hit.headRoll>.36 && hit.blink===1)
  const cherry=read('arrivalB',1,0,.671)
  const dough=read('repeatB',1,0,.671)
  close(cherry.right.y,dough.right.y)
  close(cherry.left.y,dough.left.y)
  assert.ok(cherry.left.y>cherry.right.y+.15)
  assert.ok(dough.roll<cherry.roll)
})

test('The king stays on the chandelier and gets stuck on the second bow', () => {
  const up=read('arrivalR',1,1,1.35)
  const stillUp=read('repeatR',1,1,.55)
  assert.ok(up.lift>.16 && stillUp.lift>.16)
  for (const hand of ['left','right'] as const) {
    assert.equal(up[hand].gesture,'fist')
    assert.equal(stillUp[hand].gesture,'fist')
    for (const axis of ['x','y','z','roll'] as const) close(up[hand][axis],stillUp[hand][axis])
  }
  const bow=read('arrivalQ',2,1,1.58)
  const jam=read('repeatQ',2,1,.5)
  const rebound=read('repeatQ',2,1,1.521)
  assert.ok(bow.pitch>.31 && jam.pitch>.31)
  assert.ok(rebound.pitch<jam.pitch-.1 && rebound.pitch>.15)
  assert.equal(rebound.face,'sad')
})

test('A mosquito earns one clap and a duet, a demoted pawn reaches for jam', () => {
  const clap=read('arrivalQ',0,1,1.316)
  const wait=read('repeatQ',0,1,1.316)
  assert.ok(clap.left.x>wait.left.x+.134 && clap.right.x<wait.right.x-.08)
  assert.equal(clap.blink,1)
  assert.equal(read('repeatQ',0,0,1.5).face,'shock')
  const reach=read('crownBack',2,0,1.32)
  assert.ok(reach.stretch>1.26 && reach.lift>.12 && reach.left.y>.49)
  assert.equal(read('deliverAgain',3,0,.55).blink,1)
  assert.equal(read('deliverAgain',3,0,1.35).blink,0)
})

test('Bad rows return rest and replaying a moment makes two independent poses', () => {
  for (const row of [-1,.25,8]) assert.deepEqual(read('deliverAgain',row,1,.3),restPose())
  const frame=()=>read('crownBack',2,1,.84)
  const original=frame()
  const copy=frame()
  copy.left.y=200
  assert.deepEqual(frame(),original)
  assert.notDeepEqual(frame(),copy)
})
