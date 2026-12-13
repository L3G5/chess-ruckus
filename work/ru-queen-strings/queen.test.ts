import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { gestureCue, glove, mirror, opposite } from '../choreography/motion'
import { StageProps } from '../props'
import { presentProp } from '../ru-staging/props'

test('The hand crosses the strings on three hops. The scarf pulls before the free hand catches it.',()=>{
  for(const seed of [42,43,322,1221]){
    const s=mirror(seed), spec={role:'q',seed,distance:Math.SQRT2} as const
    const at=(variant:number,mark:number)=>sampleMove({...spec,variant},gestureCue(seed,mark))
    assert.equal(moveName({...spec,variant:11}),'Arpeggio')
    assert.equal(moveName({...spec,variant:1}),'From the balcony')
    let previous=0
    for(const mark of [.228,.453,.677]){
      const high=at(11,mark)
      assert.ok(high.lift>previous)
      previous=high.lift
      assert.ok(glove(at(11,mark-.048),s).y-glove(at(11,mark+.048),s).y>.155)
      assert.equal(glove(high,opposite(s)).grasp,1)
    }
    assert.equal(at(11,.735).face,'shock')
    assert.ok(s*at(11,.727).roll<-.16&&s*at(11,.789).roll>.16)
    const open=at(1,.432),tip=at(1,.623),grab=at(1,.749)
    assert.ok(open.lookY!>.8&&s*open.roll>.12)
    assert.equal(glove(at(1,.563),opposite(s)).gesture,'open')
    assert.ok(tip.blink>.8&&s*tip.roll<-.16)
    assert.equal(grab.face,'oops')
    assert.equal(grab.left.gesture,'fist')
    assert.equal(grab.right.gesture,'fist')
    assert.ok(grab.lookY!<-.7)
  }
})

test('The balalaika holds its angle. Both fists close on one scarf corner and the folds rewind exactly.',()=>{
  const props=new StageProps()
  for(const Model of [Carved,Puppet]){
    const model=new Model({role:'q',color:'w',id:'A:d1'})
    for(const seed of [42,43])for(const bearing of [0,Math.PI/2,3*Math.PI/4,-Math.PI/4]){
      const distance=Math.abs(bearing)===Math.PI/4||bearing===3*Math.PI/4?Math.SQRT2:1
      const spec:MoveSpec={role:'q',distance,seed}
      const draw=(variant:number,mark:number)=>{
        const take={...spec,variant}, t=gestureCue(seed,mark)
        const pose=sampleMove(take,t), view=presentProp(take,t,pose,bearing)!
        assert.equal(view.pose.advance,pose.advance)
        assert.equal(view.pose.side,pose.side)
        assert.equal(view.pose.lift,pose.lift)
        model.root.position.y=pose.lift
        model.pose(view.pose,0,.59,view.bearing,1)
        model.root.updateMatrixWorld(true)
        props.update(take,t,model,view.pose,model instanceof Carved?'court':'festival')
        props.root.updateMatrixWorld(true)
        const parts:Mesh[]=[]
        props.root.traverseVisible(obj=>{if(obj instanceof Mesh)parts.push(obj)})
        assert.equal(parts.length,1)
        const mesh=parts[0]
        assert.ok(new Box3().setFromObject(mesh,true).min.y>0)
        return mesh
      }
      const axis=(t:number)=>new Vector3(1,0,0).transformDirection(draw(11,t).matrixWorld)
      const neck=axis(.677)
      for(const t of [.727,.789,.842])assert.ok(axis(t).distanceTo(neck)<1e-6)
      const scarf=draw(1,.432), first=scarf.geometry.attributes.position.array.slice()
      assert.equal(draw(1,.75),scarf)
      assert.notDeepEqual(scarf.geometry.attributes.position.array,first)
      const corner=scarf.getWorldPosition(new Vector3())
      for(const s of [-1,1] as const)assert.ok(model.handAnchor(s).getWorldPosition(new Vector3()).distanceTo(corner)<.124)
      assert.deepEqual(draw(1,.432).geometry.attributes.position.array,first)
      for(const patch of [{reduced:true},{special:'drop' as const},{captured:'r' as const}]){
        assert.equal(presentProp({...spec,variant:1,...patch},.5,sampleMove(spec,.5),bearing),undefined)
      }
    }
    model.dispose()
  }
  let disposed=0
  props.root.traverse(o=>{if(o instanceof Mesh)o.geometry.addEventListener('dispose',()=>disposed++)})
  props.dispose()
  assert.equal(disposed,2)
})
