import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, glove, mirror } from '../choreography/motion'
import { StageProps } from '../props'

function rehearsal(variant:number,run:(sample:ReturnType<typeof take>,side:1|-1)=>void) {
  const props=new StageProps()
  for(const Model of [Carved,Puppet]){
    const actor=new Model({role:'r',id:'A:h8',color:'b'})
    for(const seed of [42,43,322,1221]){
      run(take(props,actor,{role:'r',distance:3,seed,variant}),mirror(seed))
    }
    actor.dispose()
  }
  props.dispose()
}

function take(props:StageProps,actor:Carved|Puppet,spec:MoveSpec) {
  return (mark:number,extra:Partial<MoveSpec>={})=>{
    const clip={...spec,...extra}, t=gestureCue(spec.seed,mark)
    const pose=sampleMove(clip,t)
    actor.root.position.y=.25+pose.lift
    actor.pose(pose,0,.29,Math.PI/2,1)
    actor.root.updateMatrixWorld(true)
    props.update(clip,t,actor,pose,actor instanceof Carved?'court':'festival')
    props.root.updateMatrixWorld(true)
    const items:{name:string,box:Box3,matrix:number[]}[]=[]
    props.root.traverseVisible(m=>{
      if(m instanceof Mesh)items.push({
        name:m.name,box:new Box3().setFromObject(m,true),matrix:m.matrixWorld.toArray(),
      })
    })
    return {pose,items,head:actor.head.getWorldPosition(new Vector3())}
  }
}

test('The lift obeys the inspector one beat before gravity catches up',()=>{
  rehearsal(0,(at,s)=>{
    const high=at(.32), gap=at(.59)
    assert.equal(glove(high.pose,s).gesture,'point')
    assert.ok(glove(high.pose,s).y>.23 && glove(gap.pose,s).y<0)
    assert.ok(Math.abs(high.pose.lift-gap.pose.lift)<.002)
    const deck=(frame:typeof high)=>frame.items.find(item=>item.name==='Load table')!.box
    assert.ok(Math.abs(deck(high).max.y-high.pose.lift-.25)<.015)
    assert.ok(deck(gap).max.y<gap.pose.lift+.25-.2)
    assert.ok(gap.items.filter(item=>item.name==='Sliding deck').every(item=>
      item.box.min.x>.3||item.box.max.x<-.3))
    assert.equal(at(.744).pose.face,'shock')
    assert.deepEqual(at(.79).items,[])
    assert.deepEqual(at(.32),high)
  })
})

test('The final brick leaves the leading fist and settles on the battlements',()=>{
  rehearsal(2,(at,s)=>{
    assert.equal(at(.162).items.length,2)
    assert.equal(at(.341).items.length,3)
    const catchup=at(.566), airborne=at(.7), settled=at(.859)
    assert.equal(catchup.items.length,4)
    const brick=(frame:typeof catchup)=>frame.items.find(item=>item.name==='Brick 4')!.box
    const x=(frame:typeof catchup)=>brick(frame).getCenter(new Vector3()).x
    assert.ok(s*x(catchup)>.31)
    assert.ok(brick(airborne).min.y>airborne.head.y+.315)
    assert.ok(Math.abs(x(settled))<.17)
    assert.ok(brick(settled).min.y>settled.head.y+.12)
    assert.ok(at(.79).pose.blink>.97)
    assert.deepEqual(at(.566),catchup)
    for(const patch of [{special:'drop'},{captured:'r'},{reduced:true}] as const)
      assert.deepEqual(at(.566,patch).items,[])
  })
})
