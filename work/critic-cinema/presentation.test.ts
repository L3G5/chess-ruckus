import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { sampleMove } from '../choreography'
import { presentInstrument } from '../ru-staging/knights'
import { Rehearsal, specFor } from '../ru-props/rehearse'
import { house } from '../ru-props/helpers'
import { PropFrame } from '../props/frame'

test('shared props honor zero, reversed and oblique audience headings and the optional rehearsal fallback',()=>{
  const first=new PropFrame(),other=new PropFrame()
  first.foot.x=1
  assert.equal(house(first,other),-Math.PI)
  const scene=new Rehearsal()
  try{
    const spec=specFor('qr',42)
    const {mover}=scene.pose(spec,.45,'court')
    const pose=sampleMove(spec,.45)
    for(const heading of [Math.PI,0,-1.52,undefined]){
      first.set(mover,pose,'court',.45,1,heading)
      first.foot.set(1,0,0)
      assert.equal(house(first,other),heading??-Math.PI)
    }
  }finally{scene.dispose()}
})

test('clock, booth, doll and perched pigeon face front in both board orders',()=>{
  const scene=new Rehearsal()
  try{
    for(const key of ['qr','qb','qq','kn'])for(const seed of [42,43]){
      for(const bearing of [0,Math.PI/2,-Math.PI/2,Math.PI])for(const reverse of [true,false]){
        scene.pose(specFor(key,seed),.46,'court',reverse,bearing)
        const parts=scene.props.root.children.find(obj=>obj.visible)!.children
        const pair=parts.find(obj=>obj.visible&&obj.name==='')!
        const prop=pair.children[0]
        assert.ok(prop.visible)
        const normal=prop.getWorldDirection(new Vector3())
        assert.ok(normal.z>.7,key+' at '+bearing)
      }
    }
  }finally{scene.dispose()}
})

test('instrument postures keep the original hand anchors, side and movement',()=>{
  for(const key of ['nn','nq','nr'])for(const t of [.32,.45,.5,.68]){
    const spec=specFor(key,42)
    const pose=sampleMove(spec,t)
    const original=structuredClone(pose)
    const left=presentInstrument(spec,t,pose,-Math.PI/2)!
    const right=presentInstrument(spec,t,pose,Math.PI/2)!
    assert.ok(left.bearing<=0&&right.bearing>=0&&right.bearing<.4)
    assert.ok(left.pose.headYaw<=pose.headYaw&&right.pose.headYaw>=pose.headYaw)
    for(const hand of ['left','right'] as const)assert.equal(right.pose[hand],pose[hand])
    assert.equal(right.pose.advance,pose.advance)
    assert.equal(right.pose.lift,pose.lift)
    assert.equal(right.pose.roll,pose.roll)
    assert.deepEqual(pose,original)
    const a=presentInstrument(spec,t,pose,-Math.PI+1e-6)!
    const b=presentInstrument(spec,t,pose,Math.PI-1e-6)!
    assert.ok(Math.abs(a.pose.headYaw-b.pose.headYaw)<.00001)
    for(const mute of [{reduced:true},{interlude:false},{cheeky:true},{special:'promotion' as const}])
      assert.equal(presentInstrument({...spec,...mute},t,pose,1),undefined)
  }
  for(const key of ['np','nb','bq','qp']){
    const spec=specFor(key,43)
    assert.equal(presentInstrument(spec,.4,sampleMove(spec,.4),1),undefined)
  }
})
