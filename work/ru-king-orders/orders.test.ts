import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { beat, gestureCue, glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'
import { presentOrders } from './staging'

test('The king salutes through the bow and insists on his own north',()=>{
  for(const seed of [2,7,8,42,43]){
    const spec={role:'k',seed,distance:1} as const,s=mirror(seed)
    const at=(variant:number,mark:number)=>sampleMove({...spec,variant},gestureCue(seed,mark))
    assert.equal(moveName({...spec,variant:2}),'Royal salute')
    assert.equal(moveName({...spec,variant:7}),'As planned')
    const brass=at(2,.184),silver=at(2,.347),bow=at(2,.623)
    for(const shot of [brass,silver,bow]){
      assert.equal(glove(shot,opposite(s)).gesture,'open')
      assert.ok(glove(shot,opposite(s)).y>.33)
      assert.equal(glove(shot,s).grasp,1)
    }
    assert.ok(glove(brass,s).y>glove(silver,s).y+.05)
    assert.ok(bow.blink>.84&&bow.pitch>.22&&bow.roll*s<-.16)
    assert.equal(at(7,.453).face,'shock')
    assert.equal(at(7,.621).face,'angry')
    assert.equal(at(7,.819).face,'smug')
  }
})

test('Three medals unfold and the fingertip stops the red needle. Seeking restores the same transforms.',()=>{
  const props=new StageProps()
  const point=new Vector3()
  for(const Model of [Carved,Puppet]){
    const model=new Model({role:'k',color:'w',id:'A:e1'})
    for(const seed of [2,7,8,42,43])for(const bearing of [0,Math.PI/2,-Math.PI/4,3*Math.PI/4]){
      const spec:MoveSpec={role:'k',distance:Math.abs(Math.sin(2*bearing))>.5?Math.SQRT2:1,seed}
      const draw=(variant:number,mark:number)=>{
        const take={...spec,variant}, t=gestureCue(seed,mark)
        const pose=sampleMove(take,t), view=presentOrders(take,t,pose,bearing)!
        for(const k of ['advance','side','lift'] as const)assert.equal(view.pose[k],pose[k])
        model.root.position.y=pose.lift
        model.pose(view.pose,0,.45,bearing,1)
        model.root.updateMatrixWorld(true)
        props.update(take,t,model,view.pose,model instanceof Carved?'court':'festival')
        props.root.updateMatrixWorld(true)
        const parts:Mesh[]=[]
        props.root.traverseVisible(o=>{
          if(o instanceof Mesh){
            assert.ok(new Box3().setFromObject(o,true).min.y>0)
            parts.push(o)
          }
        })
        return parts
      }
      assert.deepEqual(draw(2,.184).map(m=>m.name),['Bronze'])
      assert.deepEqual(draw(2,.347).map(m=>m.name),['Bronze','Silver'])
      assert.deepEqual(draw(2,.623).map(m=>m.name),['Bronze','Silver','Grand star'])
      const snap=()=>draw(7,.621).map(m=>m.matrixWorld.toArray())
      const saved=snap()
      for(const mark of [.621,.678,.733]){
        const needle=draw(7,mark).find(m=>m.name==='Needle')!
        const hand=model.handAnchor(opposite(mirror(seed)))
        const pts=hand.geometry.attributes.position
        const pin=new Vector3(0,.143-(spec.distance===1?0:.104*beat(mark,.221,.332,.626,.741)),.071).applyMatrix4(needle.matrixWorld)
        let gap=Infinity
        for(let i=0;i<pts.count;i++)
          gap=Math.min(gap,point.fromBufferAttribute(pts,i).applyMatrix4(hand.matrixWorld).distanceTo(pin))
        assert.ok(gap<.032)
        if(mark===.733)assert.ok(Math.abs(needle.rotation.z)<1e-5)
      }
      assert.deepEqual(snap(),saved)
      for(const extra of [{special:'drop'},{reduced:true},{captured:'p'}] as const)
        assert.equal(presentOrders({...spec,variant:2,...extra},.5,sampleMove(spec,.5),bearing),undefined)
    }
    model.dispose()
  }
  let count=0
  props.root.traverse(o=>{if(o instanceof Mesh)o.geometry.addEventListener('dispose',()=>count++)})
  props.dispose()
  assert.equal(count,6)
})

test('Side-on replays keep their full width even after a diagonal move',()=>{
  for(const seed of [42,43])for(const variant of [2,7])for(const mark of [.184,.347,.539,.621,.733]){
    const t=gestureCue(seed,mark)
    const stage=(distance:number)=>{
      const spec:MoveSpec={role:'k',distance,variant,seed}
      return presentOrders(spec,t,sampleMove(spec,t),Math.PI/2)!.pose
    }
    const diagonal=stage(Math.SQRT2),rank=stage(1)
    for(const side of [-1,1] as const)assert.ok(Math.abs(glove(diagonal,side).x-glove(rank,side).x)<1e-9)
    assert.equal(diagonal.stretch,rank.stretch)
  }
})
