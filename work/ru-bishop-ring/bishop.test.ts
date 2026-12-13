import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, mirror } from '../choreography/motion'
import { presentProp } from '../ru-staging/props'
import { StageProps } from '../props'

function rehearse(props:StageProps,actor:Carved|Puppet,spec:MoveSpec) {
  return (mark:number,override:Partial<MoveSpec>={})=>{
    const take={...spec,...override},t=gestureCue(take.seed,mark)
    const sample=sampleMove(take,t)
    const frame=presentProp(take,t,sample,-Math.PI/4)
    const pose=frame?.pose??sample
    assert.equal(pose.advance,sample.advance)
    assert.equal(pose.side,sample.side)
    assert.equal(pose.lift,sample.lift)
    actor.root.position.y=.25+pose.lift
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

function exercise(variant:number,inspect:(at:ReturnType<typeof rehearse>,s:number)=>void){
  const props=new StageProps()
  for(const Model of [Carved,Puppet])for(const color of ['w','b'] as const) {
    const actor=new Model({id:color==='w'?'A:f1':'A:f8',role:'b',color})
    for(const seed of [42,43,1221,322]){
      const spec:MoveSpec={variant,seed,role:'b',distance:Math.sqrt(18)}
      const at=rehearse(props,actor,spec)
      inspect(at,mirror(seed))
      for(const override of [{reduced:true},{special:'drop'},{captured:'n'}] as const)
        assert.deepEqual(at(.651,override).data,[])
      assert.deepEqual(at(1).data,[])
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
  assert.equal(built,3)
  assert.equal(built,disposed)
  assert.equal(props.root.children.length,0)
}

test('The bell seals against the board twice, then snaps upright',()=>{
  exercise(2,(at,s)=>{
    const floor=(mark:number)=>new Box3().setFromObject(at(mark).item('Bell'),true).min.y-.25
    const opened=at(.19)
    const bell=opened.item('Bell')
    assert.equal(Math.sign(bell.getWorldPosition(new Vector3()).x),s)
    assert.ok(floor(.19)>.54)
    assert.ok(floor(.51)>.0009&&floor(.55)<.0011)
    assert.ok(floor(.61)>.14)
    assert.ok(floor(.70)>.0009&&floor(.74)<.0011)
    assert.ok(floor(.80)>.54)
    assert.equal(at(.8).pose.face,'shock')
    assert.deepEqual(at(.19).data,opened.data)
  })
})

test('The bishop gives the halo a last shine, drops it and spins it twice',()=>{
  exercise(3,(at,s)=>{
    const buff=at(.22)
    assert.ok(buff.item('Cloth'))
    assert.ok(!buff.item('Gleam'))
    const raised=buff.item('Halo').position.y
    assert.ok(at(.42).item('Gleam'))
    const caught=at(.58)
    const hoop=caught.item('Halo')
    assert.equal(caught.pose.face,'shock')
    assert.equal(caught.objects.length,1)
    assert.ok(hoop.position.y<raised-.16)
    assert.equal(Math.sign(hoop.position.x),s)
    const first=at(.548).item('Halo').rotation.y
    const last=at(.891).item('Halo').rotation.y
    assert.ok(Math.abs(last-first+4*Math.PI*s)<1e-5)
    assert.equal(at(.8).pose.face,'smug')
    assert.deepEqual(at(.22).data,buff.data)
  })
})
