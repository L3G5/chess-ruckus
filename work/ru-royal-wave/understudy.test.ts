import assert from 'node:assert/strict'
import test from 'node:test'
import { Mesh, Vector3 } from 'three'
import { captureName, contactAt, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, mirror, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { bow, copy, dip, first, land, pop, sweep } from './index'
import { setup } from './fixture'

const normal:MoveSpec={role:'p',captured:'q',distance:Math.SQRT2,seed:42}

test('The understudy matches the royal wrist, takes over and gets the curtsy',()=>{
  assert.equal(captureName(normal),'The understudy')
  assert.equal(captureName({...normal,encore:true}),'Staff photo')
  assert.equal(captureName({...normal,interlude:true}),'Pass the zucchini')
  for(const seed of [41,42,43,44])for(const cameraSide of [-1,1,undefined] as const){
    const spec={...normal,seed,cameraSide,propSide:cameraSide?opposite(cameraSide):undefined}
    const side=opposite(cameraSide??mirror(seed))
    const pawn=(t:number)=>sampleMove(spec,t)
    const queen=(t:number)=>sampleVictim(spec,t)
    assert.equal(glove(pawn(first),side).gesture,'fist')
    assert.equal(glove(queen(first),side).gesture,'open')
    for(const t of [copy,.361]){
      const a=glove(pawn(t),side),b=glove(queen(t),side)
      assert.equal(a.gesture,'open')
      assert.equal(b.gesture,'open')
      assert.equal(a.roll,b.roll)
      assert.ok(Math.abs(a.y-b.y)<.002)
    }
    assert.ok(pawn(dip).stretch<.85)
    assert.equal(queen(contactAt).face,'shock')
    assert.equal(queen(contactAt).scale,1)
    assert.ok(glove(pawn(pop),side).roll*side>.1)
    assert.ok(glove(pawn(sweep),side).roll*side<-.6)
    assert.equal(pawn(sweep).face,'smug')
    assert.ok(queen(bow).pitch>.22&&queen(bow).stretch<.7&&queen(bow).blink===1)
    assert.equal(queen(bow).scale,1)
    assert.equal(pawn(land).advance,1)
    assert.equal(queen(land).scale,0)
    assert.deepEqual(pawn(1),restPose(1))
    for(const promotion of ['q','r','n','b'] as const)for(const t of [first,copy,pop,contactAt]){
      assert.deepEqual(sampleMove({...spec,special:'promotion',promotion},t),pawn(t))
    }
  }
})

test('The foam cuff follows the actual wrist through a rewind, with or without portraits',()=>studio(()=>{
  const hasGlove=(mesh:Mesh[])=>mesh.some(m=>m.name==='Royal glove')
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [true,false]){
    const {lead,props,spec,pose,dispose}=setup(style,side,side<0?43:42,photo,true,false)
    spec.propSide=opposite(side)
    const frame=(t:number,reverse=false)=>{
      pose(t,reverse)
      const visible:Mesh[]=[]
      props.root.traverseVisible(m=>{if(m instanceof Mesh)visible.push(m)})
      return visible
    }
    try{
      assert.deepEqual(frame(copy),[])
      for(const t of [pop,contactAt,sweep,bow,.69,.736]){
        const visible=frame(t)
        assert.equal(visible.length,1)
        assert.ok(hasGlove(visible))
        const pivot=visible[0].getWorldPosition(new Vector3())
        const palm=lead.handAnchor(opposite(side)).getWorldPosition(new Vector3())
        assert.ok(pivot.distanceTo(palm)<1e-7)
        const snapshot=visible[0].matrixWorld.toArray()
        assert.deepEqual(frame(.935),[])
        assert.deepEqual(frame(t,true)[0].matrixWorld.toArray(),snapshot)
      }
      spec.reduced=true
      assert.deepEqual(frame(pop),[])
      spec.reduced=false
      spec.special='promotion'
      // The glove stays on until the last little wrist flick, then folds
      // away before the new role appears on the same square.
      for(const role of ['q','r','n','b'] as const){
        spec.promotion=role
        for(const t of [pop,sweep,bow,.662]){
          const [glove]=frame(t,true)
          assert.equal(glove?.name,'Royal glove')
          const palm=lead.handAnchor(opposite(side)).getWorldPosition(new Vector3())
          assert.ok(glove.getWorldPosition(new Vector3()).distanceTo(palm)<1e-7)
        }
        for(const t of [.758,.78,.893,.958])assert.equal(frame(t).length,0)
      }
      spec.promotion=undefined
      spec.special=undefined
      spec.encore=true
      assert.ok(!hasGlove(frame(pop)))
      spec.encore=false
      spec.interlude=true
      assert.ok(!hasGlove(frame(pop)))
    }finally{dispose()}
  }
}))
