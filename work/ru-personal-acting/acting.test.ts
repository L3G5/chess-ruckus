import { strict as assert } from 'node:assert'
import test from 'node:test'
import { restPose, type Pose, type Role, type Side } from '../choreography'
import { courtParts } from '../ru-personal-court'
import { medievalParts } from '../ru-personal-medieval'
import { modernParts } from '../ru-personal-modern'
import { cast } from './cast'
import { court } from './court'
import { modern } from './modern'
import { medieval } from './medieval'
import { personalPose } from './index'

const productions={court,medieval,modern,festival:court}
const scripts={court:courtParts,medieval:medievalParts,modern:modernParts,festival:courtParts}
const eras=['court','festival','medieval','modern'] as const
const parts=[0,1] as const
const roles:Role[]=['p','n','b','r','q','k']
const sides:Side[]=[-1,1]
const rest=restPose()

test('all 64 company members have a complete track for every production',()=>{
  const names=cast.map(({name})=>name).sort()
  assert.equal(new Set(names).size,64)
  for(const era of eras) {
    assert.deepEqual(Object.keys(scripts[era]).sort(),names)
    assert.deepEqual(Object.keys(productions[era]).sort(),names)
    for(const tracks of Object.values(productions[era]))assert.equal(tracks.length,3)
  }
})

test('reply inherits the exact held pose, then clears before the separate callback',()=>{
  for(const era of eras)for(const {name,piece} of cast)for(const part of parts)for(const side of sides) {
    for(const role of part?roles:[piece.role]) {
      const pose=(beat:0|1|2,t:number)=>personalPose(name,era,role,part,beat,t,side,146)
      assert.deepEqual(pose(0,0),rest)
      assert.notDeepEqual(pose(0,1),rest)
      assert.deepEqual(pose(0,1),pose(1,0))
      assert.deepEqual(pose(1,1),rest)
      assert.deepEqual(pose(2,0),rest)
      assert.deepEqual(pose(2,1),rest)
      for(const t of [.19,.42,.66,.81]) {
        if(part)assert.deepEqual(pose(2,t),rest)
        else assert.notDeepEqual(pose(2,t),rest)
      }
    }
  }
})

test('finite, clean stationary actions for either sign and every allied role',()=>{
  const check=(p:Pose)=>{
    assert.equal(p.side,0)
    assert.equal(p.advance,0)
    assert.equal(p.scale,1)
    assert(p.stretch>=.741&&p.stretch<=1.185)
    assert(p.lift>=0&&p.lift<.36)
    assert(p.blink>=0&&p.blink<=1)
    assert(p.aim>=0&&p.aim<=1)
    for(const node of [p,p.left,p.right])for(const value of Object.values(node))if(typeof value==='number')assert(Number.isFinite(value))
    for(const g of [p.left,p.right]){
      assert(g.scale>=.72&&g.scale<=1)
      assert.notEqual(g.gesture,'rude')
      assert(Math.hypot(g.x,g.y,g.z)<.72)
    }
  }
  for(const era of eras)for(const {name,piece} of cast)for(const side of sides)for(const beat of [0,1,2] as const) {
    for(let n=0;n<=20;n++) {
      check(personalPose(name,era,piece.role,0,beat,n/20,side,43))
      if(beat!==2)for(const role of roles)check(personalPose(name,era,role,1,beat,n/20,side,43))
    }
  }
})

test('each piece has its own physical performance, including a distinct callback',()=>{
  const conversations=new Set<string>(),callbacks=new Set<string>()
  for(const era of ['court','medieval','modern'] as const)for(const {name} of cast) {
    // Same pawn body and seed for everyone. Differences must come from direction.
    const pose=(line:0|1|2,t:number,part:0|1)=>personalPose(name,era,'p',part,line,t,1,43)
    const times=[.21,.34,.42,.52,.62,.71,.79]
    const duet=JSON.stringify(times.map(t=>parts.map(part=>[pose(0,t,part),pose(1,t,part)])))
    const solo=JSON.stringify(times.map(t=>pose(2,t,0)))
    assert(!conversations.has(duet),name+' '+era)
    assert(!callbacks.has(solo),name+' '+era)
    conversations.add(duet)
    callbacks.add(solo)
  }
  assert.equal(conversations.size,192)
  assert.equal(callbacks.size,192)
})

test('rehearsal can scrub in either direction without carrying state',()=>{
  for(const era of eras)for(const {name,piece} of cast) {
    const sample=(beat:0|1|2,t:number)=>personalPose(name,era,piece.role,0,beat,t,-1,9281)
    const first=sample(1,.45)
    const damaged=sample(1,.45)
    damaged.left.gesture='rude'
    damaged.right.y+=2
    damaged.stretch=0
    sample(2,.72); sample(0,.66)
    assert.deepEqual(sample(1,.45),first)
    assert.deepEqual(sample(0,-.1),rest)
    assert.deepEqual(sample(1,1.1),rest)
    assert.deepEqual(sample(1,NaN),rest)
  }
  for(const name of ['missing','constructor','__proto__'])assert.deepEqual(personalPose(name,'court','k',0,1,.4,1,3),rest)
})

test('approach rest smoothly from both sides, including the long festival muzzle',()=>{
  for(const era of eras)for(const {name,piece} of cast)for(const part of parts) {
    for(const [beat,t] of [[0,.0001],[1,.9999],[2,.0001],[2,.9999]] as const) {
      const pose=personalPose(name,era,piece.role,part,beat,t,1,43)
      const near=(a:Pose|Pose['left'],b:Pose|Pose['left'])=>{
        for(const [key,value] of Object.entries(a)){
          const expected=b[key as keyof typeof b]
          if(typeof expected==='number')assert(Math.abs(value-expected)<.00005,[name,era,part,beat,t,key,value].join(' '))
          if(typeof expected==='string')assert.equal(value,expected)
        }
      }
      near(pose,rest)
      near(pose.left,rest.left)
      near(pose.right,rest.right)
    }
  }
})
