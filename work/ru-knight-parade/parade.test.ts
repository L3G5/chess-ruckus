import { strict as assert } from 'node:assert'
import test from 'node:test'
import { Matrix4, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, mirror } from '../choreography/motion'
import { quietDuration } from '../choreography/routines'
import { StageProps } from '../props'
import { presentProp } from '../ru-staging/props'
import { rollTimes } from './acting'

function scene(actor:Carved|Puppet,props:StageProps,spec:MoveSpec){
  return (mark:number,opts:Partial<MoveSpec>={})=>{
    const take={...spec,...opts}
    const t=gestureCue(take.seed,mark)
    const original=sampleMove(take,t)
    const view=presentProp(take,t,original,-2.67)
    const pose=view?.pose??original
    for(const key of ['advance','side','lift'] as const)assert.equal(pose[key],original[key])
    actor.root.position.y=pose.lift
    actor.pose(pose,0,.569,view?.bearing,1)
    actor.root.updateMatrixWorld(true)
    props.update(take,t,actor,pose,actor instanceof Carved?'court':'festival')
    props.root.updateMatrixWorld(true)
    const meshes:Mesh[]=[]
    props.root.traverseVisible(item=>{if(item instanceof Mesh)meshes.push(item)})
    const matrices=meshes.map(mesh=>mesh.matrixWorld.toArray())
    const find=(name:string)=>meshes.find(mesh=>mesh.name===name)!
    return {pose,find,matrices}
  }
}

function perform(variant:number,review:(at:ReturnType<typeof scene>,s:number)=>void){
  const props=new StageProps()
  for(const Model of [Carved,Puppet])for(const color of ['w','b'] as const){
    const actor=new Model({role:'n',color,id:color==='w'?'A:g1':'A:g8'})
    for(const seed of [42,43,322,1221]){
      const spec:MoveSpec={role:'n',variant,seed,distance:Math.sqrt(5)}
      assert.equal(moveName(spec),variant===1?'Wrong lead':'Parade salute')
      assert.equal(quietDuration(spec),variant===1?794:767)
      const at=scene(actor,props,spec)
      const snap=at(.451).matrices
      assert.equal(snap.length,6)
      review(at,mirror(seed))
      assert.deepEqual(at(.451).matrices,snap)
      // A delivery, a capture with no prop of its own and reduced motion all clear the stage.
      for(const opt of [{special:'drop'},{captured:'q'},{reduced:true}] as const){
        assert.deepEqual(at(.451,opt).matrices,[])
      }
      assert.deepEqual(at(1).matrices,[])
    }
    actor.dispose()
  }
  let disposed=0
  props.root.traverse(item=>{
    if(item instanceof Mesh)item.geometry.addEventListener('dispose',()=>disposed++)
  })
  props.dispose()
  assert.equal(disposed,6)
  assert.equal(props.root.children.length,0)
}

test('The skis spring apart after the lower binding releases',()=>{
  perform(1,(at,s)=>{
    const first=at(.302)
    const lead=first.find('Runner '+s),other=first.find('Runner '+-s)
    const nose=(item:Mesh)=>new Vector3(0,.18,1.029).applyMatrix4(item.matrix).x
    const gap=()=>s*(nose(lead)-nose(other))
    assert.ok(gap()>.2)
    const cross=at(.451)
    assert.ok(gap()<-.86)
    assert.ok(cross.pose.lookY!<-.85)
    const y=lead.position.y
    at(.517)
    assert.ok(lead.position.y<y-.063)
    const split=at(.602)
    assert.ok(gap()>1.73)
    assert.ok(split.pose.lookY!>.77)
    assert.ok(lead.rotation.x<-.3)
  })
})

test('Four alternating blows land on the skin before the drum returns the salute',()=>{
  perform(8,(at,s)=>{
    for(const [i,mark] of rollTimes.entries()){
      const hit=at(mark),k=i%2?-s:s
      const drum=hit.find('Drum')
      const tip=(side:number)=>{
        const mallet=hit.find('Mallet '+side)
        const frame=new Matrix4().copy(drum.matrixWorld).invert().multiply(mallet.matrixWorld)
        return new Vector3(0,.432,0).applyMatrix4(frame)
      }
      const ball=tip(k)
      assert.ok(Math.abs(ball.y-.2255)<.0001)
      assert.ok(Math.hypot(ball.x,ball.z)<.181)
      assert.ok(tip(-k).y>.415)
    }
    const salute=at(.6)
    assert.ok(salute.find('Drum').rotation.x<-1.5)
    assert.equal(salute.pose.face,'oops')
    assert.ok(at(.684).find('Drum').rotation.x>0)
  })
})
