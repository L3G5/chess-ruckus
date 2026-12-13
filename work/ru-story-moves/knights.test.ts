import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {inside,outline} from '../ru-angle/contact'
import {Rehearsal,moments} from '../ru-serial-acting/rehearse'
import {gestureTime} from '../choreography/motion'
import {scoreMove} from '../foley/score'
import {stage,styles,studio} from './model'

test('a rotating rope passes below the hooves then over the head and runs backwards to the same coordinates',()=>studio(()=>{
  for(const style of styles)for(const index of [1,62]){
    const cast=stage(style,index,true)
    const at=(mark:number)=>{
      const pose=cast.draw(14,mark)
      const b=cast.locate('Skipping rope')
      const xyz=b.geometry.attributes.position
      const mid=new Vector3()
      for(let i=0;i<8;i++)mid.add(new Vector3().fromBufferAttribute(xyz,(xyz.count-8)/2+i).applyMatrix4(b.matrixWorld))
      mid.multiplyScalar(1/8)
      return {y:mid.y-pose.lift,snapshot:Array.from(xyz.array)}
    }
    const first=at(.426)
    assert.ok(first.y<-.136,style+' '+first.y)
    const second=at(.635)
    assert.ok(second.y>1.02,style+' '+second.y)
    assert.deepEqual(at(.426),first,style)
    cast.draw(12,.43)
    assert.deepEqual(at(.635),second,style)
    cast.dispose()
  }
}))

test('the scales read zero near the top and the ice cream changes hands',()=>studio(()=>{
  for(const style of styles){
    const cast=stage(style,6,false)
    for(const seed of [41,42,43,6]){
      const needle=(t:number)=>{
        cast.draw(12,t,seed)
        return cast.locate('Weight pointer').rotation.z
      }
      assert.ok(needle(.2)<-2.6)
      assert.ok(Math.abs(needle(.487))<.2)
      assert.ok(needle(.805)<-3.51)
      const x=(t:number)=>{
        cast.draw(13,t,seed)
        return cast.center('Escaping ice cream').x
      }
      assert.ok(x(.204)*x(.777)<0,style+' '+seed)
      cast.draw(13,.494,seed)
      assert.ok(cast.center('Escaping ice cream').y>cast.center('Winning stick').y+.753)
    }
    cast.dispose()
  }
}))

test('turning toward a portrait clears the print throughout each jump and each spoken return',()=>studio(()=>{
  const marks=[.061,.079,.14,.211,.273,.348,.426,.506,.53,.575,.642,.711,.747,.772,.801,.838,.875,.892,.934]
  const caller=new Rehearsal()
  for(const style of styles){
    for(const index of [1,62]){
      const c=stage(style,index,true)
      for(const variant of [12,13,14])for(const mark of marks){
        const key=[style,index,variant,mark].join(' ')
        c.draw(variant,mark,index===1?42:43,.211)
        assert.ok(inside(c.lead,c.props.root)<.005,key+' object')
        assert.ok(inside(c.lead,c.lead.root,true)<.005,key+' arm')
        assert.ok(outline(c.props.root).floor>=-.001,key+' floor')
      }
      c.dispose()
    }
    for(const id of ['ice','elastic','scales'] as const)for(const part of moments('n')){
      const {actor}=caller.frame(id,part,.1,style,43)
      actor.setPhoto('fixture')
      for(const mark of marks){
        const key=[style,id,part,mark].join(' ')
        caller.frame(id,part,mark,style,43,.22)
        assert.ok(inside(actor,caller.props.root)<.005,key+' object')
        assert.ok(inside(actor,actor.root,true)<.005,key+' arm')
        assert.ok(outline(caller.props.root).floor>=-.001,key+' floor')
      }
    }
  }
  caller.dispose()
}))

test('the sound follows the actual twirl, falling needle and catch at any viewing speed',()=>{
  for(const [variant,name,beat] of [[12,'dialRun',.206],[13,'iceCrack',.288],[14,'cordTwist',.748]] as const)
    for(const seed of [0,2,42,43,2981,1234567])for(const ms of [425,1097,1840]){
      const spec={role:'n' as const,variant,distance:Math.sqrt(5),seed}
      const notes=scoreMove(spec,ms).hits
      const hit=notes.find(h=>h.sound===name&&Math.abs(gestureTime(seed,h.at*1000/ms)-beat)<.00001)
      assert.ok(hit&&hit.attack&&hit.attack>0,name)
      assert.ok(!scoreMove({...spec,reduced:true},160).hits.some(h=>h.sound===name))
    }
})
