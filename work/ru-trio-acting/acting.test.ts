import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose } from '../choreography/model'
import { trios } from '../ru-trios'
import { trioOffset,trioPose } from './index'
import type { Seat } from './actor'

const seats=[0,1,2] as const
const pose=(id:string,i:Seat,time:number)=>trioPose(id,i,Math.floor(time),time%1,43)
function point(id:string,i:Seat,time:number){
  const [dx,z]=trioOffset(id,i,Math.floor(time),time%1,43)
  return {x:(i-1)*1.14+dx,z}
}
test('All 36 parts are distinct, deterministic and continuous at all 70 lines',()=>{
  const seen=new Set<string>()
  let lines=0
  for(const scene of trios){
    const {id}=scene
    lines+=scene.lines.length
    for(const i of seats){
      const sample=[]
      for(let line=0;line<scene.lines.length;line++){
        const at=(t:number)=>trioPose(id,i,line,t,43)
        const mark=(t:number)=>trioOffset(id,i,line,t,43)
        for(const t of [0,.21,.423,.78,1]){
          const p=at(t)
          assert.equal(p.aim,1)
          assert.equal(p.scale,1)
          assert.ok(p.lift>=0&&p.lift<.55)
          assert.ok(p.blink>=0&&p.blink<=1)
          assert.ok(p.stretch>.6&&p.stretch<1.4)
          assert.ok(mark(t).every(Number.isFinite))
          assert.equal(p.side,0)
          assert.equal(p.advance,0)
          assert.ok(!JSON.stringify(p).includes('null'))
          sample.push(p)
        }
        const one=at(.73),two=at(.73)
        assert.deepEqual(one,two)
        one.left.x=44
        assert.notEqual(two.left.x,44)
        if(line){
          assert.deepEqual(at(0),trioPose(id,i,line-1,1,43))
          assert.deepEqual(mark(0),trioOffset(id,i,line-1,1,43))
        }
      }
      seen.add(JSON.stringify(sample))
    }
  }
  assert.equal(lines,70)
  assert.equal(seen.size,36)
})

test('There is room to move in front and behind without the bases crossing',()=>{
  for(const scene of trios)for(let j=0;j<scene.lines.length*121;j++){
    const t=j/121
    const cast=seats.map(s=>point(scene.id,s,t))
    for(const i of seats)for(let k=0;k<i;k++){
      const d=Math.hypot(cast[i].x-cast[k].x,cast[i].z-cast[k].z)
      assert.ok(d>.767,scene.id+' '+t+' gap '+d+' between '+i+' and '+k)
    }
  }
})

test('Both listeners have a reaction beyond the ordinary breath and blink',()=>{
  for(const {id,lines} of trios)for(const [l,[speaker]] of lines.entries())for(const i of seats){
    if(i===speaker)continue
    const values=Array.from({length:23},(_,step)=>{
      const p=trioPose(id,i,l,step/22,43)
      return [p.pitch,p.yaw,p.roll,p.headPitch,p.headYaw,p.headRoll,p.left.y,p.right.y]
    })
    const spans=values[0].map((_,j)=>{
      const channel=values.map(v=>v[j])
      return Math.max(...channel)-Math.min(...channel)
    })
    assert.ok(Math.hypot(...spans)>.071,id+' line '+l+' listener '+i)
  }
})

test('A king can hide behind both blind rooks, and the same cast can castle in its sleep',()=>{
  for(let i=8;i<60;i++)for(const j of [0,2] as const)assert.equal(pose('hide',j,i*.1).blink,1)
  assert.ok(point('hide',1,1.32).x<-.842)
  assert.ok(point('hide',1,2.34).x>.842)
  for(let i=0;i<60;i++)assert.deepEqual(point('snooze',1,i*.1),{x:0,z:0})
  assert.ok(point('snooze',2,2.14).x>1.1)
  assert.ok(point('snooze',2,2.613).z<-.9)
  assert.ok(point('snooze',2,3.151).x<-.79)
  assert.ok(pose('snooze',1,2.631).blink===1)
})

test('A photo unmasks the king, the witness gives away the bishop and a tired pawn works from home',()=>{
  function obscured(t:number){
    const b=point('portrait',1,t),c=point('portrait',2,t)
    return Math.abs(b.x-c.x)<.157&&b.z>c.z+.872
  }
  assert.ok(obscured(.419))
  assert.ok(!obscured(4.224))
  assert.equal(pose('portrait',2,4.224).blink,1)
  assert.ok(obscured(5.824))
  assert.ok(pose('witness',1,4.615).lift>.31)
  assert.ok(Math.abs(point('witness',1,4.615).x-point('witness',2,4.615).x)<.1)
  for(const [i,t] of [5.383,5.56,5.741,5.932].entries()){
    const {x,z}=point('shuttle',1,t)
    assert.ok(Math.hypot(x,z)<.02)
    const {headYaw}=pose('shuttle',1,t)
    assert.ok((i%2?-1:1)*headYaw>.59)
  }
})

test('Copycats reproduce all pose channels on both echoes but miss the invitation',()=>{
  for(const l of [1,3])for(let i=0;i<=32;i++){
    const t=i/32
    assert.deepEqual(trioPose('mirror',1,l,t,43),trioPose('mirror',2,l+1,t,43))
  }
  assert.notDeepEqual(pose('mirror',1,5.48),pose('mirror',2,6.48))
  assert.equal(pose('mirror',2,6.837).face,'smile')
  assert.equal(pose('mirror',1,6.837).face,'shock')
})

test('Malformed selections leave a fresh neutral actor exactly on the mark',()=>{
  for(const [id,i,l] of [['?',0,0],['compartment',0,5],['mirror',0,-1],['mirror',1,.5],['pony',3,2]] as const){
    assert.deepEqual(trioPose(id,i as Seat,l,.5,43),restPose())
    assert.deepEqual(trioOffset(id,i as Seat,l,.5,43),[0,0])
  }
})
