import test from 'node:test'
import assert from 'node:assert/strict'
import { restPose, type Pose } from '../choreography/model'
import { reactionDuration } from '../choreography/reactions'
import { ensemblePose, ensembleTakes } from './index'

const roles=['p','n','b','r','q','k'] as const
const kinds=['check','alarm','mate','cheer'] as const
const styles=['festival','court','medieval','modern'] as const

test('one bilingual title and three shared sounds per take',()=>{
  assert.equal(ensembleTakes.length,5)
  assert.equal(new Set(ensembleTakes.map(s=>s.id)).size,5)
  for(const {title:[ru,en],cues:[a,b,c]} of ensembleTakes) {
    assert.match(ru,/[а-яё]/i)
    assert.match(en,/[A-Za-z]/)
    assert.ok(0<a&&a+.15<b&&b+.18<c&&c<.8)
  }
  for(const kind of kinds)
    assert.equal(reactionDuration(kind),kind==='mate'||kind==='cheer'?1430:830)
})

test('fixed square, deterministic sampling and independent mutable poses',()=>{
  for(const kind of kinds)for(const role of roles)for(const take of ensembleTakes.keys()){
    const sample=(t:number,i=take)=>ensemblePose(kind,role,87,t,i)
    for(const t of [-1,0,1,2])assert.deepEqual(sample(t),restPose())
    const p=sample(.49)
    assert.deepEqual(p,sample(.49,take+ensembleTakes.length))
    assert.deepEqual(p,sample(.49,take-ensembleTakes.length))
    p.right.y=100
    p.left.gesture='rude'
    assert.notDeepEqual(p,sample(.49))
  }
})

function business(p:Pose) {
  const {left:l,right:r}=p
  return [l.x,l.y,l.z,l.roll*.18,r.x,r.y,r.z,r.roll*.18,
    p.headRoll,p.headYaw,p.headPitch,p.yaw,p.roll,p.pitch,p.stretch,p.scale,p.lift]
}

test('every role and every side has distinct stage business, even without faces',()=>{
  for(const kind of kinds) {
    const signatures=new Set<string>()
    for(const role of roles)for(const take of ensembleTakes.keys()){
      const steps=[.14,.26,.37,.47,.57,.68,.78,.85]
      const physical=steps.flatMap(t=>business(ensemblePose(kind,role,0,t,take)))
      signatures.add(physical.map(n=>Math.round(n*10)).join(','))
      const moves=steps.map(t=>business(ensemblePose(kind,role,0,t,take)).slice(0,8))
      assert.ok(Math.max(...moves.map(a=>Math.hypot(...a)))>.24,[kind,role,take].join('/'))
    }
    assert.equal(signatures.size,roles.length*ensembleTakes.length)
  }
})

test('in the same rank, different pawn jobs survive a matching mirror direction',()=>{
  // Seeds 0 and 1 both lead with the left hand.
  for(const kind of kinds)for(const [take,{cues}] of ensembleTakes.entries()){
    const contrast=cues.map(t=>{
      const a=business(ensemblePose(kind,'p',0,t,take))
      const b=business(ensemblePose(kind,'p',1,t,take))
      return Math.hypot(...a.map((v,i)=>v-b[i]))
    })
    assert.ok(Math.max(...contrast)>.32,[kind,take].join('/'))
  }
})

test('the cues land on the king and the extra beat resolves on mate',()=>{
  for(const seed of [0,1,3,8,103]){
    const sample=(i:number,t:number)=>ensemblePose('mate','k',seed,t,i)
    assert.ok(sample(0,.44).blink>.9)
    assert.ok(sample(1,.45).lift>.18)
    assert.ok(sample(2,.52).lift>.09)
    assert.equal(sample(3,.43).face,'smile')
    assert.equal(sample(3,.73).face,'shock')
    assert.ok(sample(4,.68).stretch<.86)
    for(const take of ensembleTakes.keys()){
      const held=sample(take,.855)
      const tag=business(held)
      const short=business(ensemblePose('alarm','k',seed,.855,take))
      assert.ok(Math.hypot(...tag.map((v,i)=>v-short[i]))>.21)
      assert.ok(held.face==='sad'||held.face==='oops')
    }
  }
})

test('body and hands move continuously with no rude gestures or floor crossings',()=>{
  for (const style of styles)for(const role of roles)for(const kind of kinds)
    for(const take of ensembleTakes.keys())for(const seed of [0,3]){
      let last=business(restPose())
      for(let frame=1;frame<=96;frame++){
        const p=ensemblePose(kind,role,seed,frame/96,take,style)
        const here=business(p)
        assert.ok(here.every(Number.isFinite))
        assert.ok(p.left.gesture!=='rude'&&p.right.gesture!=='rude')
        assert.ok(p.blink>=0&&p.blink<=1)
        assert.ok(p.advance===0&&p.side===0)
        assert.ok(p.stretch>.63&&p.scale>.79)
        assert.ok(p.lift+1e-10>=.349*p.scale*Math.hypot(p.roll,p.pitch))
        for(let i=0;i<here.length;i++){
          if(Math.abs(here[i]-last[i])>.222)
            assert.fail([style,role,kind,take,frame,seed,i,last[i],here[i]].join('/'))
        }
        last=here
      }
    }
})
