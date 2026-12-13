import assert from 'node:assert/strict'
import test from 'node:test'
import { Vector3 } from 'three'
import { captureName, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { setup, support } from './fixture'

test('The knight offers a step, absorbs the weight and launches the king',()=>{
  for(const style of styles)for(const cameraSide of [-1,1] as const)for(const distance of [1,Math.SQRT2]){
    for(const crowded of [false,true])for(const photo of [false,true]){
      const spec:MoveSpec={role:'k',captured:'n',style,seed:45,distance,crowded,photo,cameraSide}
      const k=(t:number)=>sampleMove(spec,t),n=(t:number)=>sampleVictim(spec,t)
      assert.equal(captureName(spec),'A lift, please')
      assert.ok(k(.266).headPitch>0)
      for(const side of [-1,1] as const){
        for(const t of [.266,.371,.447,.508]){
          const palm=glove(n(t),side)
          assert.equal(palm.gesture,'open')
          assert.ok((palm.cup??0)>1.45)
        }
        assert.equal(glove(k(.55),side).gesture,'open')
        assert.equal(glove(k(.628),side).gesture,'fist')
      }
      assert.ok(n(.371).stretch>n(.447).stretch)
      assert.ok(k(.371).lift-k(.447).lift>.14)
      assert.ok(k(.508).lift>k(.447).lift+.25)
      assert.equal(k(.371).advance,k(.508).advance)
      const dt=.00001
      const speed=(t:number)=>(k(t+dt).lift-k(t).lift)/dt
      assert.ok(Math.abs(speed(.508)-speed(.508-dt))<.01)
      assert.ok(speed(.508)>7)
      assert.ok(k(.611).lift>1.16)
      assert.ok(Math.abs(speed(.613))<.1)
      assert.equal(k(.555).face,'shock')
      assert.equal(k(.628).face,'scared')
      assert.ok((k(.628).lookY??0)<-.95)
      assert.ok((n(.628).lookY??0)>.95)
      assert.equal(n(.63).scale,1)
      const near=glove(n(.615),opposite(cameraSide))
      assert.equal(near.gesture,'open')
      assert.ok(near.y>.6)
      assert.ok(near.y>glove(n(.615),cameraSide).y+.49)
      assert.equal(n(.742).scale,0)
      assert.ok(k(.794).lift>0)
      assert.equal(k(.795).advance,1)
      assert.equal(k(.795).lift,0)
      assert.ok(k(.824).stretch<.85)
      assert.equal(k(.899).face,'smug')
      assert.deepEqual(k(1),restPose(1))
    }
  }
})

test('Both upturned hands meet the plinth in all four casts and survive rewind',()=>studio(()=>{
  const slope=new Vector3()
  for(const style of styles)for(const seat of [-1,1] as const)for(const photo of [false,true]){
    for(const seed of [41,42,43,44]){
      const {pose,lead,partner,props,dispose}=setup(style,seat,seed,photo,seed>42,seed%2===1)
      try{
        const hands=()=>[partner.handAnchor(-1),partner.handAnchor(1)]
        const snapshot=()=>hands().map(m=>m.matrixWorld.toArray())
        for(const t of [.371,.382,.4,.417,.432,.447,.455,.471,.489,.5,.508]){
          pose(t)
          for(const side of [-1,1] as const){
            const {gap}=support(lead,partner,side,style)
            const tag=[style,seat,seed,photo,t,side].join(' ')
            assert.ok(Math.abs(gap)<.006,tag+' gap '+gap)
            const normal=slope.set(0,0,1).transformDirection(partner.handAnchor(side).matrixWorld)
            assert.ok(normal.y>.92,tag+' palm '+normal.y)
          }
          assert.ok(!props.root.children.some(m=>m.visible))
        }
        const loaded=snapshot()
        pose(.615)
        const visor=snapshot()
        pose(.796)
        assert.equal(partner.root.visible,false)
        pose(.124,true)
        pose(.508,true)
        assert.deepEqual(snapshot(),loaded)
        pose(.615,true)
        assert.deepEqual(snapshot(),visor)
        pose(.508)
        assert.deepEqual(snapshot(),loaded)
      }finally{dispose()}
    }
  }
}))

test('Reduced motion keeps the path and omits the lift',()=>{
  const spec:MoveSpec={role:'k',captured:'n',seed:45,distance:Math.SQRT2,reduced:true}
  for(const t of [.266,.447,.508,.614,.795]){
    const lead=sampleMove(spec,t),guest=sampleVictim(spec,t)
    assert.equal(lead.lift,0)
    assert.equal(guest.lift,0)
    assert.equal(guest.right.cup,undefined)
    assert.equal(guest.left.cup,undefined)
    assert.equal(lead.face,'neutral')
  }
  assert.equal(sampleVictim(spec,.614).scale,0)
  assert.deepEqual(sampleMove(spec,1),restPose(1))
})
