import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { arc, ease, gestureCue, glove, mirror, phase, ramp } from '../choreography/motion'
import { StageProps } from '../props'
import { presentProp } from '../ru-staging/props'

const take=(seed:number,variant:number,distance:number):MoveSpec=>({seed,variant,distance,role:'k'})

test('The boot gets ahead of its owner. A gust spoils the royal promenade.',()=>{
  for(const seed of [7,10,21,42,43]){
    const s=mirror(seed)
    const at=(variant:number,mark:number)=>sampleMove(take(seed,variant,1),gestureCue(seed,mark))
    assert.equal(moveName(take(seed,5,1)),'Test the floor')
    assert.equal(moveName(take(seed,10,1)),'Personal shield')
    for(const mark of [.135,.256,.365,.476,.557,.658,.791]){
      const u=phase(mark,.116,.789)
      assert.ok(Math.abs(at(5,mark).advance-(.327*arc(u,0,.402)+ramp(u,.402,1)))<.00001)
      assert.ok(Math.abs(at(10,mark).advance-ease(u))<.00001)
    }
    const tap=at(5,.256), recoil=at(5,.365), tug=at(5,.557)
    assert.ok(tap.lookY!<-.6&&recoil.face==='shock')
    assert.ok(glove(recoil,s).y>glove(tap,s).y+.36)
    assert.ok(glove(tug,s).y>glove(at(5,.658),s).y+.29)
    assert.equal(at(10,.213).face,'smug')
    assert.equal(at(10,.507).face,'shock')
    assert.equal(at(10,.791).face,'scared')
    assert.ok(at(10,.791).lookX!*s<-.65)
  }
})

test('Palms hold the cuff and crook. The sole lands three times and the canopy reverses on cue.',()=>{
  const props=new StageProps()
  for(const Model of [Carved,Puppet]){
    const king=new Model({role:'k',color:'w',id:'A:e1'})
    for(const seed of [7,10,21,42,43])for(const bearing of [0,Math.PI/2,Math.PI,Math.PI/4,-Math.PI/4]){
      const distance=Math.abs(bearing)===Math.PI/4?Math.SQRT2:1
      function frame(variant:number,mark:number){
        const spec=take(seed,variant,distance),t=gestureCue(seed,mark)
        const sample=sampleMove(spec,t), presentation=presentProp(spec,t,sample,bearing)!
        const {pose}=presentation
        assert.equal(pose.advance,sample.advance)
        assert.equal(pose.side,sample.side)
        assert.equal(pose.lift,sample.lift)
        king.root.position.y=.048+pose.lift
        king.pose(pose,0,.65,presentation.bearing,1)
        king.root.updateMatrixWorld(true)
        props.update(spec,t,king,pose,king instanceof Carved?'court':'festival',false,0)
        props.root.updateMatrixWorld(true)
        const meshes:Mesh[]=[]
        props.root.traverseVisible(o=>{if(o instanceof Mesh)meshes.push(o)})
        const palm=king.handAnchor(mirror(seed)).getWorldPosition(new Vector3())
        assert.equal(meshes.length,variant===5?1:4)
        const grip=meshes.find(m=>m.name===(variant===5?'Valenok':'Crook'))!
        assert.ok(palm.distanceTo(grip.getWorldPosition(new Vector3()))<(variant===5?.00001:.051))
        const item=meshes.find(m=>m.name===(variant===5?'Valenok':'Silk'))!
        const rim=new Vector3()
        if(variant===10)item.getVertexPosition(7*7,rim)
        return {
          world:item.matrixWorld.toArray(),morph:item.morphTargetInfluences?.slice(),rim:rim.y,
          sole:new Box3().setFromObject(item,true).min.y-.048,
        }
      }
      const tap=frame(5,.256)
      for(const f of [tap,frame(5,.476),frame(5,.658)])assert.ok(f.sole>0&&f.sole<.015)
      assert.ok(frame(5,.365).sole>.14)
      assert.ok(frame(5,.557).sole>.14)
      const open=frame(10,.213)
      assert.ok(open.rim<-.25)
      assert.ok(frame(10,.507).rim>.27)
      assert.deepEqual(frame(10,.213),open)
      assert.deepEqual(frame(5,.256),tap)
      // The knight gives a prop-free lift. The rook brings a roller blind.
      for(const extra of [{special:'drop'},{captured:'n'},{reduced:true}] as const){
        const patch={...take(seed,5,distance),...extra}
        const pose=sampleMove(patch,.5)
        assert.equal(presentProp(patch,.5,pose,bearing),undefined)
        props.update(patch,.5,king,pose,'court')
        assert.equal(props.root.visible,false)
      }
    }
    king.dispose()
  }
  let count=0
  props.root.traverse(o=>{if(o instanceof Mesh)o.geometry.addEventListener('dispose',()=>count++)})
  props.dispose()
  assert.equal(count,5)
})
