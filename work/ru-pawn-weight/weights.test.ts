import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'

test('The union rep surprises himself and the small kettlebell wins, with either hand leading',()=>{
  for(const seed of [42,43,322,1221]){
    const s=mirror(seed), spec={role:'p',distance:2,seed} as const
    const at=(variant:number,mark:number)=>sampleMove({...spec,variant},gestureCue(seed,mark))
    assert.equal(moveName({...spec,variant:4}),'Union rep')
    assert.equal(at(4,.239).face,'angry')
    const flinch=at(4,.535)
    assert.equal(flinch.face,'shock')
    assert.ok(flinch.blink>.9)
    assert.equal(glove(flinch,opposite(s)).gesture,'point')
    assert.equal(glove(flinch,s).gesture,'fist')
    assert.equal(moveName({...spec,variant:8}),'Heavyweight tryouts')
    const lift=at(8,.34), drop=at(8,.735)
    assert.equal(lift.face,'smug')
    assert.ok(glove(lift,s).y>.34 && glove(drop,s).y>.34)
    assert.ok(glove(lift,opposite(s)).y-glove(drop,opposite(s)).y>.28)
    assert.ok(s*lift.headYaw>0 && s*drop.headYaw<0)
    assert.equal(at(8,.79).face,'oops')
  }
})

test('The bell flips toward the ear, both weights clear the floor and replay preserves their grip',()=>{
  const props=new StageProps(),bounds=new Box3()
  for(const Model of [Carved,Puppet]) {
    const actor=new Model({role:'p',color:'w',id:'A:e2'})
    for(const seed of [42,43]) for(const variant of [4,8]){
      const spec:MoveSpec={role:'p',seed,variant,distance:2}
      const draw=(mark:number,patch:Partial<MoveSpec>={})=>{
        const take={...spec,...patch},t=gestureCue(seed,mark)
        const pose=sampleMove(take,t)
        actor.root.position.y=pose.lift
        actor.pose(pose,0,.6,Math.PI,1)
        actor.root.updateMatrixWorld(true)
        props.update(take,t,actor,pose,actor instanceof Carved?'court':'festival')
        props.root.updateMatrixWorld(true)
        const result:Mesh[]=[]
        props.root.traverseVisible(o=>{if(o instanceof Mesh)result.push(o)})
        return result
      }
      const axis=(mesh:Mesh)=>new Vector3(0,0,1).applyQuaternion(mesh.quaternion).x*mirror(seed)
      if(variant===4){
        assert.ok(axis(draw(.239)[0])>.45)
        assert.ok(axis(draw(.535)[0])<-.9)
      }
      const first=draw(.275).flatMap(m=>m.matrixWorld.toArray())
      assert.equal(first.length,variant===4?16:32)
      for(let i=1;i<36;i++)for(const mesh of draw(i/36)){
        bounds.setFromObject(mesh,true)
        assert.ok(bounds.min.y>0)
        assert.ok(bounds.max.x<.65 && bounds.min.x>-.65)
      }
      assert.deepEqual(draw(.275).flatMap(m=>m.matrixWorld.toArray()),first)
      assert.deepEqual(draw(1),[])
      assert.deepEqual(draw(.275,{reduced:true}),[])
      assert.deepEqual(draw(.275,{special:'promotion'}),[])
    }
    actor.dispose()
  }
  props.dispose()
})
