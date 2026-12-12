import assert from 'node:assert/strict'
import test from 'node:test'
import { restPose } from '../choreography/model'
import { finales } from '../ru-finales'
import { finaleOffset, finalePose } from './index'
import type { Seat } from './actor'

const seats=[0,1] as const
const pose=(id:string,i:Seat,u:number)=>finalePose(id,i,Math.floor(u),u%1,43)
const mark=(id:string,i:Seat,u:number)=>{
  const [dx,z]=finaleOffset(id,i,Math.floor(u),u%1,43)
  return {x:(i-.5)*1.14+dx,z}
}

test('Actor choices hold through the line break, including replays and scrubbing',()=>{
  const performances=new Set<string>()
  for(const {id,lines} of finales)for(const i of seats){
    const moments=[]
    for(let l=0;l<lines.length;l++){
      const at=(t:number)=>finalePose(id,i,l,t,43)
      const offset=(t:number)=>finaleOffset(id,i,l,t,43)
      if(l){
        assert.deepEqual(at(0),finalePose(id,i,l-1,1,43))
        assert.deepEqual(offset(0),finaleOffset(id,i,l-1,1,43))
      }
      for(let j=0;j<=19;j++){
        const t=j/19
        const p=at(t)
        assert.equal(p.aim,1)
        assert.equal(p.scale,1)
        assert.equal(p.side,0)
        assert.equal(p.advance,0)
        assert.ok(p.lift>=0&&p.lift<.61)
        assert.ok(p.blink>=0&&p.blink<=1,id+' '+i+' '+l+' '+p.blink)
        assert.ok(p.stretch>.6&&p.stretch<1.4)
        assert.ok(offset(t).every(Number.isFinite))
        assert.ok(!JSON.stringify(p).includes('null'))
      }
      const a=at(.36),b=at(.36)
      assert.deepEqual(a,b)
      a.left.x=22
      assert.notEqual(b.left.x,22)
      moments.push(b)
    }
    performances.add(JSON.stringify(moments))
  }
  assert.equal(performances.size,34)
})

test('Every listener has a physical reaction beyond the ordinary breath and blink',()=>{
  const missed=[]
  for(const {id,lines} of finales)for(const [l,[speaker]] of lines.entries()){
    const samples=Array.from({length:29},(_,j)=>{
      const p=finalePose(id,speaker===1?0:1,l,j/28,43)
      return [p.pitch,p.yaw,p.roll,p.headPitch,p.headYaw,p.headRoll,p.left.y,p.right.y,p.left.x,p.right.x]
    })
    const spans=samples[0].map((_,k)=>{
      const channel=samples.map(v=>v[k])
      return Math.max(...channel)-Math.min(...channel)
    })
    if(Math.hypot(...spans)<.07)missed.push(id+' at '+l)
  }
  assert.deepEqual(missed,[])
})

test('Bases keep their distance in all of the blocking',()=>{
  for(const {id,lines} of finales)for(let j=0;j<lines.length*98;j++){
    const left=mark(id,0,j/98),right=mark(id,1,j/98)
    assert.ok(Math.hypot(left.x-right.x,left.z-right.z)>.79,id+' '+j/98)
  }
})

test('The knight is blindfolded until he breaks free and another finds his new ears',()=>{
  for(let j=15;j<=42;j++)assert.equal(pose('mate-n',0,j/10).blink,1)
  const clamp=pose('mate-n',1,2.08)
  assert.equal(clamp.left.gesture,'open')
  assert.equal(clamp.right.gesture,'open')
  assert.ok(pose('mate-n',0,4.48).lift>.31)
  const horse=pose('hatch',0,4.41)
  assert.ok(horse.left.y>.35&&horse.right.y>.35&&horse.blink===1)
  assert.ok(pose('hatch',1,4.92).right.y>.32)
})

test('Both collapses pivot through the base. The castle straightens halfway before the second fall',()=>{
  assert.ok(pose('castle',1,1.728).roll>1.29)
  assert.ok(pose('castle',1,3.68).roll<.72)
  assert.ok(pose('castle',1,4.83).roll>1.29)
  assert.ok(pose('mate-q',1,5.12).roll<.2)
  assert.ok(pose('mate-q',1,5.8).roll>1.29)
})

test('The soprano rises, the statue stays put and the hungry kings keep their hands away',()=>{
  assert.ok(pose('double',1,4.549).stretch>pose('double',1,1.354).stretch+.3)
  const first=pose('quiet',1,.26)
  for(let j=3;j<50;j++){
    const q=pose('quiet',1,j/10)
    assert.deepEqual(q.left,first.left)
    assert.deepEqual(q.right,first.right)
    assert.equal(q.roll,first.roll)
    assert.equal(q.stretch,first.stretch)
  }
  for(const i of seats){
    const p=pose('fifty',i,4.87)
    assert.ok(p.pitch>1.44)
    assert.ok(p.left.z<-.3&&p.right.z<-.3)
  }
})

test('Unknown or malformed selections return a fresh neutral actor on the mark',()=>{
  for(const [id,i,l] of [['?',0,0],['rush',0,5],['bare',0,-1],['repeat',1,.5],['fool',3,2]] as const){
    assert.deepEqual(finalePose(id,i as Seat,l,.5,43),restPose())
    assert.deepEqual(finaleOffset(id,i as Seat,l,.5,43),[0,0])
  }
})
