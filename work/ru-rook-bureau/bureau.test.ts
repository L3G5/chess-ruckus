import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'

test('The drum winds the road, the clerk reverses a decision and both props rewind',()=>{
  const props=new StageProps(),bounds=new Box3()
  const meshes=new Map<string,Mesh>()
  for (const Model of [Carved,Puppet]){
    const actor=new Model({role:'r',color:'b',id:'A:a8'})
    for(const seed of [42,43,2,7,8]){
      const s=mirror(seed)
      const draw=(variant:number,mark:number)=>{
        const spec:MoveSpec={role:'r',variant,seed,distance:2}
        const t=gestureCue(seed,mark),pose=sampleMove(spec,t)
        actor.root.position.y=pose.lift
        actor.pose(pose,0,.44,Math.PI,1)
        actor.root.updateMatrixWorld(true)
        props.update(spec,t,actor,pose,actor instanceof Carved?'court':'festival')
        props.root.updateMatrixWorld(true)
        meshes.clear()
        props.root.traverseVisible(o=>{if(o instanceof Mesh)meshes.set(o.name,o)})
        return pose
      }
      const floor=(name:string)=>bounds.setFromObject(meshes.get(name)!,true).min.y
      const frame=()=>[...meshes.values()].flatMap(m=>[...m.matrixWorld.elements,m.geometry.drawRange.count])
      const front=()=>new Vector3(0,0,1).applyQuaternion(meshes.get('Application')!.quaternion).z
      const press=draw(6,.281)
      assert.equal(press.face,'angry')
      assert.ok(!meshes.has('Asphalt')&&meshes.has('Drum'))
      assert.ok(floor('Drum')>0&&floor('Drum')<.008)
      draw(6,.49)
      const part=frame()
      const fraction=meshes.get('Asphalt')!.geometry.drawRange.count
      const recoil=draw(6,.63)
      assert.equal(recoil.face,'shock')
      assert.ok(glove(recoil,s).y>glove(recoil,opposite(s)).y+.18)
      draw(6,.742)
      assert.ok(floor('Drum')>.075)
      assert.ok(fraction>0&&fraction<meshes.get('Asphalt')!.geometry.drawRange.count)
      draw(6,.49)
      assert.deepEqual(frame(),part)

      const reject=draw(8,.186)
      assert.equal(reject.face,'angry')
      assert.equal(glove(reject,opposite(s)).gesture,'open')
      assert.ok(front()>.71)
      assert.ok(draw(8,.317).headYaw*s<-.25)
      const mid=draw(8,.472)
      const flick=frame()
      assert.ok(mid.blink>.93&&Math.abs(front())<.01)
      assert.equal(draw(8,.71).face,'smug')
      assert.ok(front()<-.63)
      draw(8,.472)
      assert.deepEqual(frame(),flick)
      draw(8,1)
      assert.equal(meshes.size,0)
    }
    actor.dispose()
  }
  let count=0,disposed=0
  props.root.traverse(o=>{
    if(o instanceof Mesh){
      count++
      o.geometry.addEventListener('dispose',()=>disposed++)
    }
  })
  props.dispose()
  assert.equal(count,5)
  assert.equal(disposed,count)
})
