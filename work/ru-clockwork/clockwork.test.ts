import assert from 'node:assert/strict'
import test from 'node:test'
import {Mesh,Vector3,type Object3D} from 'three'
import type {Figure} from '../../src/art/carved'
import {
  actionTime,captureName,clockTime,restPose,sampleMove,sampleVictim,type MoveSpec,
} from '../choreography'
import {glove,opposite} from '../choreography/motion'
import {inside} from '../ru-angle/contact'
import {studio,styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {catchKey,click,conclusion,ding,dong,gone,pinDepth,land,lock,off,crankRadius} from './index'

const take:MoveSpec={role:'p',captured:'b',distance:Math.SQRT2,seed:43,encore:true}
const sides=[-1,1] as const
const positions=[catchKey,.269,click,.396,lock,ding,off,.594,dong,land,conclusion]

test('Two clicks flatten the preacher. The listener inherits his raised finger.',()=>{
  assert.equal(captureName(take),'Wind-up sermon')
  assert.notEqual(captureName({...take,encore:false}),captureName(take))
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const style of styles)for(const cameraSide of sides)for(const seed of [42,44]){
    const spec={...take,seed,style,cameraSide}
    const pawn=(t:number)=>sampleMove(spec,t)
    const bishop=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(pawn(0),restPose())
    assert.deepEqual(pawn(1),restPose(1))
    assert.equal(glove(bishop(catchKey),opposite(cameraSide)).gesture,'point')
    assert.ok(bishop(catchKey).stretch>bishop(click).stretch)
    assert.ok(bishop(click).stretch>bishop(lock).stretch)
    assert.equal(bishop(off).lift,0)
    assert.ok(bishop(.621).lift>.94)
    assert.ok(Math.abs(bishop(.696).yaw-bishop(off).yaw)>Math.PI*2)
    assert.equal(bishop(gone).scale,0)
    assert.equal(pawn(dong).blink,1)
    assert.equal(pawn(land).advance,1)
    assert.equal(pawn(land).lift,0)
    assert.equal(glove(pawn(conclusion),cameraSide).gesture,'point')
    assert.equal(pawn(conclusion).face,seed===42?'shock':'smug')
    let advance=0,size=1
    for(let i=0;i<=500;i++){
      const t=i/500,a=pawn(t),b=bishop(t)
      assert.ok(a.advance>=advance&&b.scale<=size)
      if(a.advance>=.25&&a.advance<=.75)assert.ok(a.lift>.19)
      if(t<=.5)assert.equal(b.scale,1)
      if(t>=.8)assert.equal(b.scale,0)
      advance=a.advance
      size=b.scale
    }
    for(const t of positions){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<1e-6)
      const plain=sampleMove({...spec,reduced:true},t)
      assert.deepEqual(plain,restPose(plain.advance))
    }
  }
})

const point=(obj:Object3D,x=0,y=0,z=0)=>new Vector3(x,y,z).applyMatrix4(obj.matrixWorld)
const part=(root:Object3D,name:string)=>{
  const found=root.getObjectByName(name)
  assert.ok(found,name)
  return found
}

test('The same fist drives the outer pin through both half-turns and leaves it before release',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,side===1)
    try{
      let center:Vector3|undefined
      for(let i=213;i<=475;i+=2){
        f.pose(i/1000,i%4===1)
        const key=part(f.props.root,'Turnkey')
        const axle=part(f.props.root,'Spindle')
        const hub=point(key)
        center??=hub
        assert.ok(hub.distanceTo(center)<1e-6)
        assert.ok(point(axle,0,1).distanceTo(hub)<1e-6)
        const fist=point(f.lead.handAnchor(side))
        const pin=point(key,0,crankRadius,pinDepth)
        assert.ok(pin.distanceTo(fist)<1e-5,[style,side,i,pin.distanceTo(fist)].join(' '))
        if(i===213||i===463)assert.ok(fist.y>center.y+.275)
        if(i===327)assert.ok(fist.y<center.y-.225)
        if(i===269)assert.ok(fist.z<center.z-.25)
        if(i===405)assert.ok(fist.z>center.z+.205)
      }
      f.pose(ding)
      const release=point(part(f.props.root,'Turnkey'),0,crankRadius,pinDepth)
      assert.ok(release.distanceTo(point(f.lead.handAnchor(side)))>.246)
    }finally{f.dispose()}
  }
}))

// Distance from the hammer ball to the rolled lip, measured in the
// tilting cup's local frame. Allow for the radii of the ball and rim.
function gap(hammer:Object3D,cup:Object3D){
  const v=point(hammer,0,.185).applyMatrix4(cup.matrixWorld.clone().invert())
  return Math.hypot(Math.hypot(v.x,v.z)-.167,v.y-.009)-.052-.013
}

// The short peg under the alarm should still seat in a hat after a nod.
function seated(bridge:Object3D,actor:Figure){
  const inv=bridge.matrixWorld.clone().invert()
  const v=new Vector3()
  let distance=Infinity
  actor.head.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    const map=inv.clone().multiply(m.matrixWorld)
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(map)
      const dy=Math.max(0,-v.y-.141,v.y+.006)
      distance=Math.min(distance,Math.hypot(v.x,dy,v.z))
    }
  })
  return distance<.046
}

test('Ding and dong strike opposite rims on different hats, with one arc in between',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const far of [false,true]){
    const f=setup(style,side,far?41:44,far,far)
    try{
      f.pose(catchKey)
      const hat=part(f.props.root,'Clock chimes')
      const peg=part(f.props.root,'Mitre socket')
      const bass=part(hat,'Bass bell'),treble=part(hat,'Treble bell')
      const hammer=part(hat,'Alarm hammer')
      assert.ok(gap(hammer,bass)>.02&&gap(hammer,treble)>.02)
      for(const t of [catchKey,click,lock,ding]){
        f.pose(t)
        assert.ok(point(hat).distanceTo(point(peg))<1e-5)
        assert.ok(seated(hat,f.partner),style+' mitre '+t)
      }
      assert.ok(Math.abs(gap(hammer,treble))<.001&&gap(hammer,bass)>.075)
      let old=point(hat),high=old.y,down=false
      for(let i=515;i<=675;i++){
        f.pose(i/1000,true)
        const p=point(hat)
        assert.ok(p.distanceTo(old)<.04)
        if(p.y<old.y)down=true
        if(down)assert.ok(p.y<=old.y)
        high=Math.max(p.y,high)
        old=p
      }
      assert.ok(high>1.51&&high<1.9)
      assert.ok(Math.abs(gap(hammer,bass))<.001&&gap(hammer,treble)>.075)
      for(const t of [dong,.712,gone,land,conclusion]){
        f.pose(t)
        assert.ok(hat.visible&&part(f.props.root,'Clock chimes')===hat)
        assert.ok(seated(hat,f.lead),style+' cap '+t)
      }
    }finally{f.dispose()}
  }
}))

test('A portrait on either performer clears hats, the other actor, hands and the crank',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const owner of ['partner','lead'] as const){
    const f=setup(style,side,side===-1?44:43,false,side===1)
    const portrait=f[owner]
    f.spec.photo=true
    portrait.setPhoto('fixture')
    try{
      for(const t of [.113,...positions,.741,.771,.88]){
        f.pose(t)
        if(!portrait.root.visible)continue
        for(const o of [f.lead.root,f.partner.root,f.props.root,f.crowd]){
          const overlap=inside(portrait,o,o===portrait.root)
          assert.ok(overlap<.002,[style,owner,t,overlap].join(' '))
        }
      }
    }finally{f.dispose()}
  }
}))

test('Rewind restores the same prop meshes and transforms after a different take or an exit',()=>studio(()=>{
  const f=setup('festival',1,43,false,false,false)
  const visible=()=>{
    const items:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)items.push(m)})
    return items
  }
  const matrices=()=>visible().map(m=>m.matrixWorld.toArray())
  try{
    f.pose(lock)
    const original=matrices(),meshes=visible()
    assert.equal(meshes.length,6)
    f.pose(conclusion,true)
    assert.equal(visible().length,4)
    f.pose(.971)
    assert.deepEqual(visible(),[])
    f.pose(lock,true)
    assert.deepEqual(matrices(),original)
    f.spec.encore=false
    f.pose(.448)
    assert.ok(!visible().some(m=>meshes.includes(m)))
    f.spec.encore=true
    f.spec.reduced=true
    f.pose(lock)
    assert.deepEqual(visible(),[])
    f.spec.reduced=false
    f.pose(.598,true)
    assert.notDeepEqual(matrices(),original)
    f.pose(lock)
    assert.deepEqual(matrices(),original)
    assert.ok(visible().every((m,i)=>meshes[i]===m))
  }finally{f.dispose()}
}))
