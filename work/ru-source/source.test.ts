import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4, Mesh, Triangle, Vector3} from 'three'
import {actionTime, captureName, clockTime, restPose, sampleMove, sampleVictim, type MoveSpec} from '../choreography'
import {glove, opposite} from '../choreography/motion'
import {bounds, studio, styles} from '../ru-door-knock/model'
import {setup} from './fixture'
import {duck, gap, gone, high, jump, knock, land, low, offer, on} from './index'

const first:MoveSpec={role:'b',captured:'p',seed:43,distance:Math.SQRT2}
test('A source ducks, springs and vanishes before the interviewer addresses a bare tile',()=>{
  assert.equal(captureName(first),'Anonymous source')
  assert.equal(captureName({...first,encore:true}),'Fishing for compliments')
  assert.notEqual(captureName({...first,interlude:true}),captureName(first))
  for(const squares of [1,3,7])for(const cameraSide of [-1,1] as const)for(const style of styles){
    const spec={...first,cameraSide,distance:squares*Math.SQRT2,style}
    const bishop=(t:number)=>sampleMove(spec,t)
    const pawn=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(bishop(0),restPose())
    assert.deepEqual(bishop(1),restPose(1))
    assert.equal(glove(bishop(offer),cameraSide).gesture,'point')
    assert.equal(bishop(offer).face,'smug')
    assert.equal(pawn(duck).face,'scared')
    let size=1
    for(let i=0;i<=300;i++){
      const next=pawn(i/300).scale
      assert.ok(next<=size)
      if(i<=150)assert.equal(next,1)
      size=next
    }
    assert.ok(pawn(duck).stretch<.75)
    assert.ok(pawn(jump).lift>.45)
    assert.equal(pawn(jump).face,'shock')
    for(const hand of [pawn(jump).left,pawn(jump).right])assert.equal(hand.gesture,'open')
    assert.equal(bishop(high).face,'shock')
    assert.equal(pawn(gone).scale,0)
    assert.equal(bishop(knock).face,'oops')
    assert.equal(bishop(land).advance,1)
    for(const t of [offer,duck,low,jump,high,knock]){
      const p=bishop(t)
      assert.ok(Math.abs((1-p.advance)*spec.distance-(p.forward??0)-gap)<1e-6)
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.00001)
      assert.equal(sampleMove({...spec,reduced:true},t).headYaw,0)
    }
  }
})

// Find the closest point on the handle to a knuckle vertex, in grip space.
function contact(hand:Mesh,item:Mesh) {
  const h=hand.geometry.attributes.position, g=item.geometry.attributes.position
  const index=item.geometry.index!
  const intoGrip=new Matrix4().copy(item.matrixWorld).invert().multiply(hand.matrixWorld)
  const v=new Vector3(),q=new Vector3(),triangle=new Triangle()
  let closest=Infinity
  for(let i=0;i<h.count;i+=3){
    v.fromBufferAttribute(h,i).applyMatrix4(intoGrip)
    if(v.y<-.068||v.y>.17||v.x**2+v.z**2>.092**2)continue
    for(let j=0;j<index.count;j+=3){
      triangle.a.fromBufferAttribute(g,index.getX(j))
      triangle.b.fromBufferAttribute(g,index.getX(j+1))
      triangle.c.fromBufferAttribute(g,index.getX(j+2))
      if(!triangle.getArea())continue
      triangle.closestPointToPoint(v,q)
      closest=Math.min(closest,q.distanceToSquared(v))
      if(closest<.000025)return Math.sqrt(closest)
    }
  }
  return Math.sqrt(closest)
}

test('Far hand keeps the grip while the grille follows each dodge late and just touches the floor',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo,false)
    try{
      const heights:number[]=[]
      for(const t of [on,.301,offer,.401,duck,low,jump,high,.627,knock]){
        f.pose(t,t>duck)
        const head=f.props.root.getObjectByName('Silver microphone') as Mesh
        const grip=f.props.root.getObjectByName('Microphone grip') as Mesh
        const margin=contact(f.lead.handAnchor(opposite(side)),grip)
        assert.ok(margin<.012,[style,side,photo,t,margin].join(' '))
        const y=head.getWorldPosition(new Vector3()).y
        heights.push(y)
        if(t===knock){
          const [floor]=bounds(head)
          assert.ok(floor>=-.001&&floor<.005,'floor '+floor)
          assert.ok(head.getWorldPosition(new Vector3()).distanceTo(f.partner.root.position)<.244)
        }
      }
      const [,,asked,,over,under,chase,missed]=heights
      assert.ok(Math.abs(asked-over)<.015)
      assert.ok(under+.24<over)
      assert.ok(chase+.19<missed)
      assert.ok(missed>1.08)
    }finally{f.dispose()}
  }
}))

test('Reverse actor order, replay seeks, reuse and reduced motion leave the prop in the right state',()=>studio(()=>{
  const f=setup('festival',1,44,true,true)
  const visible=()=>{
    const meshes:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)meshes.push(m)})
    return meshes
  }
  const read=()=>visible().map(m=>m.matrixWorld.toArray())
  try{
    f.pose(offer)
    const original=read()
    assert.equal(original.length,3)
    const geometry=visible().map(m=>m.geometry)
    f.pose(knock,true)
    assert.notDeepEqual(read(),original)
    f.pose(land)
    assert.deepEqual(read(),[])
    f.pose(offer,true)
    assert.deepEqual(read(),original)
    assert.ok(visible().every((m,i)=>m.geometry===geometry[i]))
    f.spec.reduced=true
    f.pose(offer)
    assert.deepEqual(read(),[])
    f.spec.reduced=false
    f.pose(offer)
    assert.deepEqual(read(),original)
    f.spec.encore=true
    f.pose(low)
    assert.ok(!visible().some(m=>m.name==='Silver microphone'))
  }finally{f.dispose()}
}))
