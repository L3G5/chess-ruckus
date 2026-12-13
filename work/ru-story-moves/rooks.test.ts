import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {mirror,opposite} from '../choreography/motion'
import {inside,outline} from '../ru-angle/contact'
import {stage,styles,studio} from './model'
import {bat,dab,peel,receive,scrub,second,serve,stuck} from './rooks'
import {gap} from './gaps'

test('the dog sign volleys the ball back to the same glove',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,7,true)
    const hand=c.lead.handAnchor(mirror(seed))
    const flight=(t:number)=>{
      c.draw(12,t,seed)
      return gap(c.locate('Rubber ball'),hand)
    }
    try{
      assert.ok(flight(serve)<10)
      assert.ok(flight(.354)>120)
      flight(bat)
      const local=c.center('Rubber ball').applyMatrix4(c.locate('Beware of dog').matrixWorld.clone().invert())
      assert.ok(local.distanceTo(new Vector3(0,.112,.183))<1e-5)
      assert.ok(flight(.556)>160)
      assert.ok(flight(receive)<10)
      assert.ok(flight(.776)>51)
      assert.ok(flight(second)<10)
    }finally{c.dispose()}
  }
}))

test('the stork keeps the knot in its beak while the map turns upside down',()=>studio(()=>{
  for(const style of styles)for(const seed of [42,43]){
    const c=stage(style,63,false)
    const tip=new Vector3(.207,.124,0)
    try{
      for(const t of [.19,.293,.363,.402,.429,.548,.677,.705,.743,.803]){
        c.draw(13,t,seed)
        const parcel=c.locate('Blue bundle')
        assert.ok(tip.distanceTo(tip.clone().applyMatrix4(parcel.matrix))<1e-6)
        const map=c.locate('Street map')
        const north=new Vector3(0,1,0).applyQuaternion(map.quaternion)
        if(t<.33)assert.ok(north.y>.92)
        if(t>.52)assert.ok(north.y<-.92)
      }
    }finally{c.dispose()}
  }
}))

test('a handprint appears only where the wiping palm just touched the tilted door',()=>studio(()=>{
  for(const style of styles)for(const seed of [6,42,43]){
    const c=stage(style,56,true)
    const palm=c.lead.handAnchor(mirror(seed))
    try{
      for(const [i,t] of [dab,scrub,stuck].entries()){
        const mark='Fresh print '+(i+1)
        c.draw(14,t-.017,seed)
        assert.throws(()=>c.locate(mark),/Missing/)
        c.draw(14,t,seed)
        const prop=c.locate(mark)
        const room=prop.parent!.matrixWorld.clone().invert()
        const pt=palm.getWorldPosition(new Vector3()).applyMatrix4(room)
        assert.ok(Math.hypot(pt.x-prop.position.x,pt.y-prop.position.y)<1e-4)
        assert.ok(pt.z-prop.position.z>.07&&pt.z-prop.position.z<.081)
      }
      c.draw(14,peel,seed)
      const glove=palm.getWorldPosition(new Vector3())
      assert.ok(glove.distanceTo(c.center('Green hand'))<.174)
      assert.ok(glove.distanceTo(c.center('Painted door'))>.315)
    }finally{c.dispose()}
  }
}))

test('the caretaker grips the sign, map, brush and door across all four costumes',()=>studio(()=>{
  for(const style of styles)for(const index of [0,63]){
    const c=stage(style,index,true)
    try{
      for(const seed of [42,43])for(const v of [12,13,14])for(const t of [.179,.212,.283,.419,.52,.659,.742,.845]){
        c.draw(v,t,seed,.211)
        const s=mirror(seed)
        const key=[style,index,v,t,seed].join(' ')
        const check=(name:string,side:1|-1)=>{
          const mm=gap(c.locate(name),c.lead.handAnchor(side))
          assert.ok(mm<10,key+' '+name+' '+mm)
        }
        if(v===12)check('Beware of dog',opposite(s))
        if(v===13)check('Street map',s)
        if(v===14){
          check('Rear handle',opposite(s))
          if(t<=.212)check('Wet brush',s)
        }
        assert.ok(inside(c.lead,c.props.root)<.003,key+' prop')
        assert.ok(inside(c.lead,c.lead.root,true)<.003,key+' glove')
        assert.ok(outline(c.props.root).floor>-.001,key+' floor')
      }
    }finally{c.dispose()}
  }
}))
