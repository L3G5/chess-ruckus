import assert from 'node:assert/strict'
import test from 'node:test'
import {
  actionTime, captureName, clockTime, contactAt, restPose, sampleMove, sampleVictim,
  type MoveSpec
} from '../choreography'
import {glove,mirror,opposite} from '../choreography/motion'

const spanish:MoveSpec={role:'b',captured:'n',distance:Math.SQRT2,seed:42}
const sets=['court','festival','medieval','modern'] as const
const cast=sets.flatMap(style=>[true,false].flatMap(crowded=>[true,false].flatMap(photo=>
  ([-1,1,undefined] as const).map(cameraSide=>({...spanish,style,crowded,photo,cameraSide})))))

test('Only the first bishop taking a knight gets the hiccups',()=>{
  assert.equal(captureName(spanish),'Loose lips')
  for(const other of [{encore:true},{interlude:true},{role:'n',captured:'b'}] as const)
    assert.notEqual(captureName({...spanish,...other}),captureName(spanish))
  for(const t of [.216,.5,.632,.833,.875])for(const sample of [sampleMove,sampleVictim]){
    const reduced=sample({...spanish,reduced:true},t)
    assert.deepEqual(reduced,{...restPose(reduced.advance),scale:reduced.scale})
  }
})

test('A single startle at halfway tips the full knight backwards',()=>{
  for(const spec of cast){
    const wind=sampleMove(spec,.454),spread=sampleMove(spec,contactAt)
    assert.ok(wind.stretch<.86&&spread.stretch>1.12)
    for(const side of [-1,1] as const){
      const close=glove(wind,side),open=glove(spread,side)
      assert.equal(close.gesture,'fist')
      assert.equal(open.gesture,'open')
      assert.ok(open.y>.39&&side*(open.x-close.x)>.2)
    }
    assert.ok(Math.abs(sampleVictim(spec,.5).pitch)<.01)
    assert.equal(sampleVictim(spec,.53).face,'shock')
    let previous=0
    for(let i=52;i<=75;i++){
      const p=sampleVictim(spec,i/100)
      if(i<=65)assert.equal(p.scale,1)
      assert.ok(p.pitch<=previous)
      previous=p.pitch
    }
    const tip=sampleVictim(spec,.632)
    assert.ok(Math.cos(tip.pitch)<-.99&&tip.lift>1.68)
    assert.equal(sampleVictim(spec,.78).scale,0)
  }
})

test('The knight and bishop share one hiccup, then the near palm snaps shut',()=>{
  for(const spec of cast){
    const near=spec.cameraSide??mirror(spec.seed)
    const knight=sampleVictim(spec,.216),bishop=sampleMove(spec,.833)
    for(const actor of [knight,bishop]){
      assert.equal(actor.face,'oops')
      assert.equal(actor.blink,1)
      assert.ok(actor.lift>.1)
      assert.equal(actor.left.gesture,'open')
      assert.equal(actor.right.gesture,'open')
    }
    assert.ok(Math.abs(knight.pitch-bishop.pitch)<1e-8)
    assert.ok(Math.abs(knight.stretch-bishop.stretch)<1e-8)
    const stop=sampleMove(spec,.8)
    assert.equal(stop.advance,1)
    assert.equal(stop.lift,0)
    assert.equal(stop.stretch,1)
    const sealed=sampleMove(spec,.875)
    const palm=glove(sealed,near)
    assert.equal(palm.gesture,'open')
    assert.ok(palm.x*near<-.18&&palm.roll*near>1.3&&palm.y>.25)
    assert.equal(glove(sealed,opposite(near)).gesture,'fist')
    assert.equal(sealed.face,'shock')
  }
})

test('The usual clocks, route, take variation and cleanup survive seeking',()=>{
  const hops=new Set<number>()
  for(const seed of [3,42,43,71,-1]){
    const take={...spanish,seed}
    hops.add(sampleVictim(take,.216).lift)
    for(const distance of [Math.SQRT2,3*Math.SQRT2,7*Math.SQRT2]){
      const spec={...take,distance}
      assert.deepEqual(sampleMove(spec,0),restPose())
      assert.deepEqual(sampleVictim(spec,0),restPose())
      assert.deepEqual(sampleMove(spec,1),restPose(1))
      assert.deepEqual(sampleVictim(spec,1),{...restPose(),scale:0})
      const transfer=sampleMove(spec,.875)
      let previous=0,lastScale=1
      for(let i=0;i<=240;i++){
        const t=i/240
        const lead=sampleMove(spec,t),partner=sampleVictim(spec,t)
        assert.ok(lead.advance>=previous&&lead.advance<=1)
        assert.ok(partner.scale<=lastScale)
        if(t>=.795)assert.equal(lead.advance,1)
        previous=lead.advance
        lastScale=partner.scale
      }
      assert.deepEqual(sampleMove(spec,.875),transfer)
    }
  }
  assert.equal(hops.size,5)
  for(const slow of [true,false])for(const t of [.216,.5,.632,.795,.833,.875])
    assert.ok(Math.abs(actionTime(clockTime(t,slow),slow)-t)<1e-6)
})
