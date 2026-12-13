import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, mirror } from '../choreography/motion'
import { presentProp } from '../ru-staging/props'
import { StageProps } from '../props'

function exercise(variant:number,inspect:(at:ReturnType<typeof rehearse>,s:number)=>void){
  const props=new StageProps()
  for(const Model of [Carved,Puppet])for(const color of ['w','b'] as const) {
    const actor=new Model({id:color==='w'?'A:d1':'A:d8',role:'q',color})
    for(const seed of [42,43,1221,322]){
      inspect(rehearse(props,actor,{variant,seed,role:'q',distance:Math.SQRT2}),mirror(seed))
    }
    actor.dispose()
  }
  let built=0,disposed=0
  props.root.traverse(o=>{
    if(o instanceof Mesh){
      built++
      o.geometry.addEventListener('dispose',()=>disposed++)
    }
  })
  props.dispose()
  assert.equal(built,variant===0?4:12)
  assert.equal(built,disposed)
  assert.equal(props.root.children.length,0)
}

function rehearse(props:StageProps,actor:Carved|Puppet,spec:MoveSpec) {
  return (mark:number,override:Partial<MoveSpec>={})=>{
    const take={...spec,...override},t=gestureCue(take.seed,mark)
    const sample=sampleMove(take,t)
    const frame=presentProp(take,t,sample,-Math.PI/4)
    const pose=frame?.pose??sample
    assert.equal(pose.advance,sample.advance)
    assert.equal(pose.lift,sample.lift)
    actor.pose(pose,0,.61,frame?.bearing??0,1)
    actor.root.updateMatrixWorld(true)
    props.update(take,t,actor,pose,actor instanceof Carved?'court':'festival')
    props.root.updateMatrixWorld(true)
    const objects:Mesh[]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)objects.push(o)})
    const data=objects.map(o=>o.matrixWorld.toArray())
    const item=(name:string)=>objects.find(o=>o.name===name)!
    return {pose,objects,item,data}
  }
}

test('The happy ending turns only the tragedy mask upside down',()=>{
  exercise(0,(at,s)=>{
    const a=at(.196)
    assert.equal(a.pose.face,'smile')
    assert.equal(Math.sign(a.item('Comedy handle').position.x),s)
    assert.ok(a.item('Comedy').getWorldPosition(new Vector3()).y>
      a.item('Tragedy').getWorldPosition(new Vector3()).y+.19)
    const b=at(.433)
    assert.equal(b.pose.face,'sad')
    assert.ok(b.item('Tragedy handle').position.y>b.item('Comedy handle').position.y+.28)
    const happy=at(.804)
    assert.ok(Math.cos(happy.item('Tragedy').rotation.z)<-.96)
    assert.ok(Math.cos(happy.item('Comedy').rotation.z)>.96)
    assert.equal(happy.pose.face,'smug')
    assert.deepEqual(at(.196).data,a.data)
  })
})

test('Rims meet twice. Popcorn flies only after the second clap.',()=>{
  exercise(4,at=>{
    const gap=(mark:number)=>{
      const {item}=at(mark)
      const l=item('Left bucket'),r=item('Right bucket')
      return r.position.x-l.position.x-2*.146*r.scale.x
    }
    assert.ok(gap(.18)>.2)
    assert.ok(Math.abs(gap(.28))<1e-6)
    assert.ok(gap(.36)>.2)
    assert.ok(Math.abs(gap(.492))<1e-6)
    assert.equal(at(.531).objects.length,2)
    const flight=at(.651)
    assert.equal(flight.objects.length,12)
    assert.equal(flight.pose.face,'shock')
    assert.ok(flight.item('Kernel').position.y>.61)
    assert.equal(at(.866).objects.length,2)
    assert.deepEqual(at(.651).data,flight.data)
    for(const override of [{reduced:true},{special:'drop'},{captured:'r'}] as const)
      assert.deepEqual(at(.651,override).data,[])
    assert.deepEqual(at(1).data,[])
  })
})
