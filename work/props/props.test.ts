import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Mesh } from 'three'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { sampleMove, sampleVictim, variantCount, type MoveSpec, type Role } from '../choreography/index'
import { StageProps } from './index'

function draw(props:StageProps,actor:Figure,spec:MoveSpec,t:number,victim=false) {
  const pose=(victim?sampleVictim:sampleMove)(spec,t)
  actor.root.position.set(victim?2:-2,.25+pose.lift,1)
  actor.pose(pose,.15,.33,.5,1)
  actor.root.updateMatrixWorld(true)
  props.update(spec,t,actor,pose,actor instanceof Carved?'court':'festival',victim)
  props.root.updateMatrixWorld(true)
  const positions:number[]=[]
  props.root.traverseVisible(obj=>{
    if(obj instanceof Mesh) positions.push(...obj.matrixWorld.elements)
  })
  assert.ok(positions.every(Number.isFinite))
  return positions
}

test('each role has distinct prop beats and prop-free moves, sampled deterministically',()=>{
  const props=new StageProps()
  const roles:Role[]=['p','r','n','b','q','k']
  for(const Model of [Carved,Puppet])for(const role of roles){
    const actor=new Model({role,color:'w',id:'A:g1'})
    const arrangements=new Set<string>()
    const count=variantCount(role)
    for(let variant=0;variant<count;variant++){
      const spec={role,variant,seed:42,distance:2}
      const middle=draw(props,actor,spec,.391)
      if(!middle.length) continue
      arrangements.add(JSON.stringify(middle))
      draw(props,actor,spec,.774)
      assert.deepEqual(draw(props,actor,spec,.391),middle)
      assert.deepEqual(draw(props,actor,spec,1),[])
      assert.deepEqual(draw(props,actor,{...spec,reduced:true},.391),[])
      assert.deepEqual(draw(props,actor,{...spec,special:'drop'},.391),[])
      // A capture must never retain objects from the previous quiet move.
      const fresh=new StageProps()
      const taking:MoveSpec={...spec,captured:'r'}
      assert.deepEqual(draw(props,actor,taking,.391),draw(fresh,actor,taking,.391))
      fresh.dispose()
    }
    assert.ok(arrangements.size>=2 && arrangements.size<count)
    actor.dispose()
  }
  props.dispose()
})

test('the two clinking goblets can draw in either order, clear and dispose together',()=>{
  const spec:MoveSpec={role:'n',captured:'n',seed:43,distance:Math.sqrt(5)}
  const mover=new Carved({role:'n',color:'w',id:'A:b1'})
  const victim=new Carved({role:'n',color:'b',id:'A:b8'})
  const props=new StageProps()
  const first=draw(props,mover,spec,.468)
  const both=draw(props,victim,spec,.468,true)
  assert.ok(first.length>0)
  assert.equal(both.length,first.length*2)
  props.clear()
  assert.equal(props.root.visible,false)
  draw(props,victim,spec,.468,true)
  assert.deepEqual(draw(props,mover,spec,.468),both)
  let total=0, disposed=0
  props.root.traverse(obj=>{
    if(!(obj instanceof Mesh))return
    total++
    obj.geometry.addEventListener('dispose',()=>disposed++)
  })
  props.dispose()
  assert.equal(props.root.children.length,0)
  assert.equal(total,disposed)
  mover.dispose()
  victim.dispose()
})

test('the manager and the strutting pawn show their own props clear of the board',()=>{
  const props=new StageProps(), bounds=new Box3()
  for(const Model of [Carved,Puppet]) {
    const actor=new Model({role:'p',color:'b',id:'A:e7'})
    for(const seed of [42,43]) {
      const pawn:MoveSpec={role:'p',seed,distance:1}
      for(const variant of [0,6])assert.deepEqual(draw(props,actor,{...pawn,variant},.3),[])
      for(const variant of [3,10]) {
        const spec={...pawn,variant}
        for(let i=1;i<40;i++){
          const meshes=draw(props,actor,spec,i/40)
          if(i>=10&&i<=26)assert.equal(meshes.length,2*16)
          props.root.traverseVisible(obj=>{
            if(obj instanceof Mesh)assert.ok(bounds.setFromObject(obj,true).min.y>.25)
          })
        }
      }
    }
    actor.dispose()
  }
  props.dispose()
})

test('the queen keeps the roses while one petal follows the pawn in the first take',()=>{
  const props=new StageProps()
  const queen=new Carved({role:'q',color:'w',id:'A:d1'})
  const pawn=new Carved({role:'p',color:'b',id:'A:d7'})
  const spec:MoveSpec={role:'q',captured:'p',seed:43,distance:2}
  const sample=(t:number)=>{
    props.clear()
    draw(props,pawn,spec,t,true)
    return draw(props,queen,spec,t)
  }
  const offer=sample(.26),drop=sample(.64),keep=sample(.79)
  assert.equal(offer.length,16)
  assert.equal(drop.length,2*16)
  assert.equal(keep.length,16)
  assert.deepEqual(sample(.64),drop)
  assert.deepEqual(draw(props,queen,{...spec,encore:true},.64),[])
  props.dispose()
  queen.dispose()
  pawn.dispose()
})

test('encore props follow both anchors in either order and survive a rewind and a cast change',()=>{
  const cues:Record<string,number>={
    kr:.522,bp:.474,pp:.565,pn:.362,pb:.414,pr:.515,pq:.502,np:.252,nb:.48,bn:.344,br:.587,rb:.604,
    rr:.731,rq:.413,qn:.501,qb:.369,kn:.661,kq:.489,
  }
  const original:Record<string,number>={pq:.49,kb:.49,kr:.49,bq:.478,rn:.52,rq:.49,qb:.4,nb:.337,bb:.474,br:.423,qq:.466,rr:.5,pn:.454,nn:.468,bp:.335,rp:.465,qp:.602,kq:.489,nr:.47,np:.44,pb:.448}
  const props=new StageProps()
  for(const Model of [Puppet,Carved])for(const [encore,cases] of [[true,cues],[false,original]] as const) {
    for(const [pair,t] of Object.entries(cases)) {
      const role=pair[0] as Role, captured=pair[1] as Role
      const a=new Model({role,color:'w',id:'A:c1'})
      const b=new Model({role:captured,color:'b',id:'A:f8'})
      const render=(spec:MoveSpec,time:number,reverse=false)=>{
        props.clear()
        draw(props,reverse?b:a,spec,time,reverse)
        return draw(props,reverse?a:b,spec,time,!reverse)
      }
      for(const seed of [42,43]) {
        const spec={role,captured,distance:2,seed,encore}
        const first=render(spec,t)
        assert.ok(first.length>0,pair)
        assert.deepEqual(render(spec,.975),[])
        assert.deepEqual(render(spec,t,true),first,pair)
        assert.deepEqual(render({...spec,reduced:true},t),[])
        assert.deepEqual(render({...spec,special:'promotion'},t,true),pair==='pb'||pair==='pn'||pair==='pq'?render({...spec,encore:false},t):[])
        if(!encore)assert.deepEqual(render({...spec,encore:undefined},t),first)
        if(encore&&!original[pair])assert.deepEqual(render({...spec,encore:false},t),[])
      }
      a.dispose()
      b.dispose()
    }
  }
  let built=0,disposed=0
  props.root.traverse(obj=>{
    if(!(obj instanceof Mesh))return
    built++
    obj.geometry.addEventListener('dispose',()=>disposed++)
  })
  props.dispose()
  assert.ok(built>0)
  assert.equal(disposed,built)
})

test('a shared prop waits for both actors even on its first frame',()=>{
  const props=new StageProps()
  const mover=new Carved({role:'r',color:'w',id:'A:h1'})
  const queen=new Carved({role:'q',color:'b',id:'A:d8'})
  const spec:MoveSpec={role:'r',captured:'q',encore:true,distance:3,seed:43}
  assert.deepEqual(draw(props,queen,spec,.41,true),[])
  assert.ok(draw(props,mover,spec,.41).length)
  props.clear()
  assert.deepEqual(draw(props,mover,spec,.36),[])
  assert.ok(draw(props,queen,spec,.36,true).length)
  props.dispose()
  mover.dispose()
  queen.dispose()
})

test('a private bow cannot borrow props from an alternate knight and queen capture',()=>{
  const props=new StageProps()
  for(const [role,captured] of [['n','q'],['q','n']] as const){
    const mover=new Carved({role,color:'w',id:'A:b1'})
    const victim=new Carved({role:captured,color:'b',id:'A:d2'})
    const spec:MoveSpec={role,captured,encore:true,distance:Math.sqrt(5),seed:43}
    draw(props,mover,spec,.411)
    const both=draw(props,victim,spec,.411,true)
    assert.ok(both.length>0)
    const bow={...spec,cheeky:true}
    assert.deepEqual(draw(props,mover,bow,.411),[])
    assert.deepEqual(draw(props,victim,bow,.411,true),[])
    assert.equal(props.root.visible,false)
    draw(props,mover,spec,.411)
    assert.deepEqual(draw(props,victim,spec,.411,true),both)
    mover.dispose()
    victim.dispose()
  }
  props.dispose()
})
