import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Mesh,Vector3} from 'three'
import type {Figure} from '../../src/art/carved'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {glove} from '../choreography/motion'
import {bounds,studio,styles} from '../ru-door-knock/model'
import {inside} from '../ru-angle/contact'
import {setup} from './fixture'
import {across,flat,gone,land,rebound,refusal,short,snap,thump,tiptoe,tiny} from './index'

const take:MoveSpec={role:'p',captured:'r',distance:Math.SQRT2,seed:42,encore:true}

test('The gatekeeper rejects the first inch, yields on the second and gives up the square',()=>{
  assert.equal(captureName(take),'You must be this tall')
  assert.notEqual(captureName({...take,encore:false}),captureName(take))
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const style of styles)for(const cameraSide of [-1,1] as const)for(const seed of [41,42,2709]){
    const spec={...take,style,cameraSide,seed}
    const pawn=(t:number)=>sampleMove(spec,t)
    const rook=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(pawn(0),restPose())
    assert.deepEqual(pawn(1),restPose(1))
    assert.equal(rook(short).face,'smug')
    assert.equal(rook(refusal).face,'angry')
    assert.ok(rook(refusal).stretch>rook(tiptoe).stretch+.2)
    assert.ok(pawn(tiptoe).lift>pawn(refusal).lift)
    assert.ok(pawn(thump).lift>pawn(rebound).lift)
    assert.ok(pawn(flat).lift>pawn(thump).lift+.07)
    assert.equal(rook(flat).face,'shock')
    assert.equal(rook(flat).blink,0)
    assert.ok(rook(flat).stretch<.61&&rook(flat).scale>.76)
    assert.equal(rook(gone).scale,0)
    assert.equal(pawn(land).advance,1)
    assert.equal(pawn(land).lift,0)
    assert.equal(glove(pawn(tiny),cameraSide).gesture,'open')
    assert.ok(glove(pawn(tiny),cameraSide).y<-.15)
    assert.equal(pawn(tiny).face,'oops')
    let last=0,size=1
    for(let i=0;i<=400;i++){
      const t=i/400,a=pawn(t),b=rook(t)
      assert.ok(a.advance>=last&&b.scale<=size)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>.135)
      last=a.advance
      size=b.scale
    }
    for(const t of [tiptoe,refusal,thump,rebound,flat,snap,land]){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-5)
      const reduced=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(reduced,restPose(reduced.advance))
    }
  }
  assert.notEqual(sampleMove(take,flat).lift,sampleMove({...take,seed:43},flat).lift)
})

// Project the actual hair, hat and frame inside the flat underside of a pad.
// A world-space bounding box alone cannot tell a miss from a contact.
function clearance(actor:Figure,pad:Mesh){
  const inverse=pad.matrixWorld.clone().invert()
  const matrix=new Matrix4(),v=new Vector3()
  let height=-Infinity
  actor.head.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    matrix.multiplyMatrices(inverse,m.matrixWorld)
    const a=m.geometry.attributes.position
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(matrix)
      if(v.x*v.x+v.z*v.z<.227**2)height=Math.max(height,v.y)
    }
  })
  return -height
}

test('Both pads stay horizontal on the crowns while the striped beam reverses twice',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true])for(const far of [false,true]){
    const f=setup(style,side,far?42:43,photo,far)
    const part=(name:string)=>f.props.root.getObjectByName(name) as Mesh
    const label=[style,side,photo,far].join(' ')
    try{
      f.pose(across)
      const bar=part('Measuring bar')
      assert.ok(bar.visible&&bar.rotation.x===0,label)
      // With the two actors on the Z axis the far side has the opposite X sign.
      const x=bar.getWorldPosition(new Vector3()).x
      const human=style==='modern'||style==='medieval'
      assert.ok(Math.abs(x+(human?.065*side:0))<.00001,label+' side')
      const pads=[part('Pawn pad'),part('Rook pad')]
      for(const [i,pad] of pads.entries())assert.ok(clearance(i?f.partner:f.lead,pad)>.1,label)
      for(const t of [short,.338,tiptoe,refusal,.497,thump,rebound,flat]){
        f.pose(t,t>.45)
        assert.ok(bar.visible)
        if(t===short||t===refusal)assert.ok(bar.rotation.x<-.1,label+' low end')
        if(t===thump||t===flat)assert.ok(bar.rotation.x>(t===thump?.3:.46),label+' high end')
        for(const [i,pad] of pads.entries()){
          const actor=i?f.partner:f.lead
          const gap=clearance(actor,pad)
          assert.ok(gap>=-1e-6&&gap<.014,[label,t,pad.name,gap].join(' '))
          const end=new Vector3(0,0,(i?1:-1)*Math.SQRT1_2).applyMatrix4(bar.matrixWorld)
          const hinge=new Vector3(0,.251,0).applyMatrix4(pad.matrixWorld)
          assert.ok(end.distanceTo(hinge)<.00001,label+' hinge')
          assert.ok(Math.abs(bounds(pad)[0]-bounds(actor.head)[1])<.00001,label+' top')
        }
        const lift=part('Jack')
        if(f.lead.root.position.y>.03){
          const [lo,hi]=bounds(lift)
          const arm=part('Jack arm')
          const end=(side:number)=>new Vector3(0,0,side*.202).applyMatrix4(arm.matrixWorld)
          assert.ok(Math.abs(end(1).distanceTo(end(-1))-.404)<.00001)
          assert.ok(Math.abs(Math.abs(end(1).y-end(-1).y)-.773*hi)<.00001)
          assert.ok(lift.visible&&Math.abs(lo)<.00001&&Math.abs(hi-f.lead.root.position.y)<.00001)
        }else assert.equal(lift.visible,false)
      }
      f.pose(.624)
      assert.ok(clearance(f.partner,pads[1])>.25)
      f.pose(snap)
      f.props.root.traverseVisible(m=>assert.ok(!(m instanceof Mesh)))
    }finally{f.dispose()}
  }
}))

test('The same gauge survives a rewind, role order, portrait changes and neighboring takes',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const){
    const f=setup(style,side,41,false,side===1)
    function visible(){
      const list:Mesh[]=[]
      f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
      return list
    }
    const matrices=()=>visible().map(m=>m.matrixWorld.toArray())
    try{
      f.pose(flat)
      const bar=visible().find(m=>m.name==='Measuring bar')!
      const original=matrices()
      assert.ok(original.length>5)
      f.pose(.97)
      assert.deepEqual(visible(),[])
      f.pose(flat,true)
      assert.deepEqual(matrices(),original)
      for(const patch of [{encore:false},{interlude:true},{reduced:true},{special:'promotion' as const}]){
        Object.assign(f.spec,patch)
        f.pose(flat)
        assert.ok(!visible().includes(bar))
        Object.assign(f.spec,{encore:true,interlude:false,reduced:false,special:undefined})
        f.pose(flat)
        assert.deepEqual(matrices(),original)
        assert.ok(visible().includes(bar))
      }
      for(const actor of [f.lead,f.partner]){
        actor.setPhoto('portrait')
        f.spec.photo=true
        for(const t of [across,tiptoe,thump,flat,.631,.723,.75,tiny]){
          f.pose(t)
          if(!actor.root.visible)continue
          for(const target of [f.props.root,f.lead.root,f.partner.root,f.crowd]){
            const depth=inside(actor,target,target===actor.root)
            assert.ok(depth<.002,[style,side,t,actor.piece.role,depth].join(' '))
          }
        }
        actor.setPhoto()
        f.spec.photo=false
        f.pose(flat,true)
        assert.deepEqual(matrices(),original)
      }
    }finally{f.dispose()}
  }
}))
