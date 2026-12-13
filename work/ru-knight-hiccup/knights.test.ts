import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'
import { presentKnight } from './staging'

function rehearse(variant:number,run:(at:(mark:number)=>void,props:StageProps,s:-1|1)=>void){
  const props=new StageProps()
  for(const Model of [Carved,Puppet])for(const color of ['b','w'] as const){
    const model=new Model({id:color==='w'?'A:g1':'A:g8',role:'n',color})
    for(const seed of [42,43,322,7]){
      const spec:MoveSpec={role:'n',variant,seed,distance:Math.sqrt(5)}
      const at=(mark:number)=>{
        const time=gestureCue(seed,mark)
        const sample=sampleMove(spec,time)
        const frame=presentKnight(spec,time,sample,-2.678)!
        for(const key of ['advance','lift','side'] as const)assert.equal(frame.pose[key],sample[key])
        model.pose(frame.pose,0,.566,frame.bearing,1)
        model.root.updateMatrixWorld(true)
        props.update(spec,time,model,frame.pose,model instanceof Carved?'court':'festival')
        props.root.updateMatrixWorld(true)
        return frame.pose
      }
      run(at,props,mirror(seed))
      at(1)
      assert.equal(props.root.visible,false)
    }
    model.dispose()
  }
  let built=0,released=0
  props.root.traverse(o=>{
    if(o instanceof Mesh){
      built++
      o.geometry.addEventListener('dispose',()=>released++)
    }
  })
  props.dispose()
  assert.equal(released,built)
  assert.equal(props.root.children.length,0)
}

function paper(model:Mesh){
  const position=model.geometry.attributes.position
  const a=new Vector3(),b=new Vector3(),v=new Vector3()
  let length=0
  for(let i=0;i<position.count;i+=12){
    b.set(0,0,0)
    for(let j=0;j<12;j++)b.add(v.fromBufferAttribute(position,i+j))
    b.multiplyScalar(1/12)
    if(i)length+=a.distanceTo(b)
    a.copy(b)
  }
  return {length,reach:a.x,form:position.array.slice()}
}

test('The longer curl escapes while the first stays clamped and both retain their length',()=>{
  rehearse(6,(at,props,s)=>{
    at(.312)
    const red=props.root.getObjectByName('Red curl') as Mesh
    const blue=props.root.getObjectByName('Blue curl') as Mesh
    const first=paper(red)
    assert.ok(first.reach>.65)
    assert.equal(Math.sign(red.scale.x),s)
    at(.455)
    const pin=paper(red),waiting=paper(blue)
    assert.ok(pin.reach<.15 && waiting.reach<.15)
    assert.ok(Math.abs(pin.length-first.length)<1e-6)
    at(.631)
    const second=paper(blue)
    assert.equal(Math.sign(blue.scale.x),opposite(s))
    assert.ok(second.reach>first.reach+.21)
    assert.ok(Math.abs(waiting.length-second.length)<1e-6)
    assert.deepEqual(paper(red).form,pin.form)
    at(.312)
    assert.deepEqual(paper(red),first)
    at(.631)
    assert.deepEqual(paper(blue),second)
  })
})

test('The marshal keeps the shaft in hand while the arrow turns and the bird calls',()=>{
  rehearse(9,(at,props,s)=>{
    at(.302)
    const shaft=props.root.getObjectByName('Staff')!
    const vane=props.root.getObjectByName('Weathercock')!
    const beak=props.root.getObjectByName('Beak')!
    const before=vane.matrixWorld.toArray(),closed=beak.rotation.z
    assert.equal(Math.sign(shaft.position.x),s)
    assert.ok(Math.cos(vane.rotation.y)*s<-.99)
    at(.588)
    assert.equal(Math.sign(shaft.position.x),s)
    assert.ok(Math.cos(vane.rotation.y)*s>.99)
    assert.ok(beak.rotation.z<closed-.5)
    at(.302)
    assert.deepEqual(vane.matrixWorld.toArray(),before)
  })
})

test('The open palm stays over the red outlet through the second hiccup',()=>{
  for(const seed of [42,43,322,7,10,1221]){
    const s=mirror(seed)
    for(const variant of [6,9]){
      const spec:MoveSpec={role:'n',variant,seed,distance:Math.sqrt(5)}
      const at=(mark:number)=>sampleMove(spec,gestureCue(seed,mark))
      if(variant===6){
        for(const mark of [.455,.559,.631,.688]){
          const h=glove(at(mark),s)
          assert.equal(h.gesture,'open')
          assert.ok(h.humanOffset&&Math.hypot(h.humanOffset.y,h.humanOffset.z)<.2)
        }
      }else{
        assert.equal(glove(at(.302),opposite(s)).gesture,'point')
        assert.ok(at(.302).roll*at(.693).roll<0)
      }
      for(const patch of [{role:'b'},{captured:'r'},{special:'drop'},{reduced:true}] as const){
        assert.equal(presentKnight({...spec,...patch},.5,at(.5),0),undefined)
      }
    }
  }
})
