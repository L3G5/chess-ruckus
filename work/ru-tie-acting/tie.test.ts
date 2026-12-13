import { strict as assert } from 'node:assert'
import test from 'node:test'
import { restPose, type Pose } from '../choreography/model'
import { tieBits } from '../ru-ties'
import { tiePose } from './index'

const reasons=Object.keys(tieBits) as (keyof typeof tieBits)[]
const styles=['court','festival','medieval','modern'] as const
const roles=['p','b','n','q','r','k'] as const
const hands=({left,right}:Pose)=>[left,right].flatMap(h=>[h.x,h.y,h.z,h.roll*.18])
const motion=(p:Pose)=>[...hands(p),p.pitch,p.roll,p.yaw,p.headPitch,p.headRoll,p.headYaw,p.stretch,p.lift,p.scale,p.aim]

test('Replaying a frame is independent of sampling order. Both colors support the same joke.',()=>{
  for(const reason of reasons)for(const style of styles)for(const role of roles) {
    const sample=(t:number,first=true)=>tiePose(reason,role,1,t,first,style)
    for(const t of [-2,0,1,10,NaN]) assert.deepEqual(sample(t),restPose())
    const frame=sample(.444)
    const copy=sample(.444)
    copy.left.x=-1
    assert.deepEqual(sample(.444),frame)
    if(role!=='k')assert.deepEqual(frame,sample(.444,false))
  }
})

test('Every supporting role and both pawn parts have their own physical performance',()=>{
  for(const style of styles) {
    const parts=new Set()
    for(const reason of reasons)for(const role of roles) {
      for(const seed of role==='p'?[0,1]:[0])for(const first of role==='k'?[true,false]:[true]) {
        const beats=[.17,.29,.44,.57,.68,.81]
        const gestures=beats.flatMap(t=>hands(tiePose(reason,role,seed,t,first,style)))
        const mark=gestures.map(v=>Math.round(v*10)).join(',')
        assert.ok(!parts.has(mark),[style,reason,role,seed,first].join(' '))
        parts.add(mark)
      }
    }
  }
})

test('Balance stays on the square. No jumps, floor crossings or discontinuous strikes.',()=>{
  for(const style of styles)for(const role of roles)for(const reason of reasons)
    for(const first of [true,false])for(const seed of [0,1,13]) {
      let before=motion(restPose())
      for(let i=1;i<=108;i++){
        const p=tiePose(reason,role,seed,i/108,first,style)
        const v=motion(p)
        assert.ok(v.every((n,j)=>Math.abs(n-before[j])<.2),[style,reason,role,seed,first,i].join(' '))
        assert.ok(p.left.gesture!=='rude'&&p.right.gesture!=='rude'&&p.blink>=0&&p.blink<=1)
        assert.equal(p.side,0)
        assert.equal(p.advance,0)
        assert.ok(p.lift>=.349*Math.hypot(p.pitch,p.roll)*p.scale && p.lift<.072)
        before=v
      }
    }
})

test('The painter makes two passes. His neighbor tests both edges of the same base.',()=>{
  for(const style of styles){
    const sample=(t:number,first=false)=>tiePose('stalemate','k',6,t,first,style)
    assert.ok(sample(.18,true).pitch>.11&&sample(.44,true).pitch<0)
    assert.equal(sample(.72,true).face,'smug')
    assert.equal(sample(.72,true).right.x,sample(.18,true).right.x)
    assert.ok(sample(.44).stretch>1.2&&sample(.44).roll*sample(.72).roll<0)
    assert.ok(sample(.56).headYaw<0&&sample(.72).headYaw>0)
  }
})

test('The first two skips match. Everyone anticipates the third and freezes before the click.',()=>{
  for(const style of styles)for(const first of [true,false]){
    const sample=(t:number)=>tiePose('threefold','k',80,t,first,style)
    assert.deepEqual(sample(.18),sample(.44))
    assert.ok(sample(.44).roll<-.1&&sample(.32).roll===0)
    assert.deepEqual(sample(.62),sample(.70))
    assert.equal(sample(.62).roll,sample(.18).roll)
    assert.ok(sample(.62).headYaw*(first?1:-1)>.4)
  }
})

test('One king keeps blowing after lights out. Both flinch when the candle comes back.',()=>{
  for(const style of styles)for(const first of [true,false]){
    const sample=(t:number)=>tiePose('fifty-move','k',42,t,first,style)
    assert.ok(sample(.17).pitch<-.1&&sample(.42).pitch>.1)
    assert.equal(sample(.42).face,'kiss')
    assert.equal(sample(.61).face,first?'smug':'kiss')
    assert.equal(sample(.73).face,'shock')
    assert.ok(sample(.82).pitch<-.12&&sample(.82).headPitch>.27)
  }
})

test('The purse turns over. Gazes follow the moth while the hands wait for change.',()=>{
  for(const style of styles){
    const sample=(t:number,first=false)=>tiePose('insufficient','k',41,t,first,style)
    assert.ok(sample(.35,true).right.y-sample(.42,true).right.y>.14)
    assert.ok(sample(.42,true).right.roll>2)
    assert.equal(sample(.44).left.gesture,'open')
    assert.equal(sample(.44).right.gesture,'open')
    assert.deepEqual(hands(sample(.44)),hands(sample(.85)))
    for(const first of [true,false])assert.ok(sample(.63,first).headPitch>.21&&sample(.85,first).headPitch<-.2)
  }
})
