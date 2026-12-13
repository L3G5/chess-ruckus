import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Mesh, Vector3 } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { moveName, sampleMove, type MoveSpec } from '../choreography'
import { arc, ease, gestureCue, glove, mirror, opposite, phase, ramp } from '../choreography/motion'
import { restPose } from '../choreography/model'
import { StageProps } from '../props'
import { presentProp } from '../ru-staging/props'
import { falseModesty, hearNoEvil } from './acting'

const seeds=[7,10,21,42,43]
const take=(seed:number,variant:number):MoveSpec=>({seed,variant,distance:Math.SQRT2,role:'b'})

test('Only one ear listens. The bishop objects before extending his own monument.',()=>{
  for(const seed of seeds){
    const s=mirror(seed)
    const at=(variant:number,mark:number)=>sampleMove(take(seed,variant),gestureCue(seed,mark))
    assert.equal(moveName(take(seed,8)),'Hear no evil')
    assert.equal(moveName(take(seed,11)),'False modesty')
    for(const mark of [.189,.309,.529,.653,.741,.782]){
      const u=phase(mark,.116,.789)
      const listen=restPose(),admire=restPose()
      hearNoEvil(listen,s,mark,u)
      falseModesty(admire,s,mark,u)
      assert.equal(listen.lift,.157*arc(u,.555,1))
      assert.equal(admire.lift,.241*arc(u,0,.605))
      assert.equal(listen.side,0)
      assert.equal(admire.side,0)
      assert.ok(Math.abs(at(8,mark).advance-(.232*ramp(u,0,.255)+.768*ramp(u,.566,1)))<.00001)
      assert.ok(Math.abs(at(11,mark).advance-ease(u**1.7))<.00001)
    }
    const hush=at(8,.223),listen=at(8,.529),slap=at(8,.741)
    assert.ok(hush.blink>.95&&listen.blink===0&&slap.blink>.95)
    assert.ok(glove(listen,s).y+.27<glove(listen,opposite(s)).y)
    assert.ok(glove(slap,s).y>glove(listen,s).y+.27)
    assert.ok(listen.lookX!*s>.75&&listen.face==='smug')
    assert.equal(at(11,.309).face,'shock')
    assert.equal(at(11,.653).face,'smug')
    assert.ok(glove(at(11,.309),opposite(s)).y>glove(at(11,.782),opposite(s)).y+.16)
  }
})

test('Both mittens cover the fists. The plinth extends twice. Seeking restores both props.',()=>{
  const props=new StageProps()
  const v=new Vector3(),palm=new Vector3()
  for(const Model of [Carved,Puppet]){
    const actor=new Model({role:'b',color:'w',id:'A:f1'})
    for(const seed of seeds)for(const bearing of [Math.PI/2,Math.PI/4,-Math.PI/4,3*Math.PI/4,-3*Math.PI/4]){
      const draw=(variant:number,mark:number)=>{
        const spec=take(seed,variant), t=gestureCue(seed,mark)
        const sample=sampleMove(spec,t),view=presentProp(spec,t,sample,bearing)!
        const {pose}=view
        for(const k of ['advance','side','lift'] as const)assert.equal(sample[k],pose[k])
        actor.root.position.y=pose.lift
        actor.pose(pose,0,.55,view.bearing,1)
        actor.root.updateMatrixWorld(true)
        props.update(spec,t,actor,pose,actor instanceof Carved?'court':'festival',false,0)
        props.root.updateMatrixWorld(true)
        const matrices:Record<string,number[]>={}
        props.root.traverseVisible(o=>{
          if(!(o instanceof Mesh))return
          assert.ok(new Box3().setFromObject(o,true).min.y>0)
          matrices[o.name]=o.matrixWorld.toArray()
          if(o.name.endsWith('mitten')||o.name==='Pedestal'){
            const side=o.name==='Pedestal'?mirror(seed):o.name.startsWith('Left')?-1:1
            actor.handAnchor(side).getWorldPosition(palm)
            assert.ok(o.getWorldPosition(v).distanceTo(palm)<.068)
          }
        })
        return matrices
      }
      const mitts=draw(8,.189),ear=draw(8,.529)
      assert.deepEqual(Object.keys(mitts),['Left mitten','Right mitten'])
      assert.ok(ear.Ear)
      assert.deepEqual(draw(8,.741).Ear,undefined)
      const small=draw(11,.309),half=draw(11,.507),full=draw(11,.653)
      assert.deepEqual(Object.keys(small),['Pedestal','Gilded bishop'])
      assert.ok(half['First storey']&&!half['Second storey'])
      assert.ok(full['First storey']&&full['Second storey'])
      assert.deepEqual(draw(8,.529),ear)
      assert.deepEqual(draw(11,.309),small)
      for(const extra of [{special:'drop'},{captured:'n'},{reduced:true}] as const){
        const spec={...take(seed,11),...extra},pose=sampleMove(spec,.5)
        assert.equal(presentProp(spec,.5,pose,bearing),undefined)
        props.update(spec,.5,actor,pose,'court')
        assert.equal(props.root.visible,false)
      }
    }
    actor.dispose()
  }
  let released=0
  props.root.traverse(o=>{if(o instanceof Mesh)o.geometry.addEventListener('dispose',()=>released++)})
  props.dispose()
  assert.equal(released,7)
  assert.equal(props.root.children.length,0)
})
