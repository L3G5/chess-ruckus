import assert from 'node:assert/strict'
import test from 'node:test'
import { Matrix4, Mesh, Triangle, Vector3 } from 'three'
import { actionTime, captureName, clockTime, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { setup } from './fixture'
import { cast, first, grab, haul, land, second } from './index'

const take:MoveSpec={role:'b',captured:'p',seed:42,encore:true,distance:Math.SQRT2}
test('The pawn hangs on, asks for help and flips twice before the bishop claims the whole square',()=>{
  assert.equal(captureName(take),'Fishing for compliments')
  assert.equal(captureName({...take,encore:false}),'Anonymous source')
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  for(const distance of [1,2,7].map(squares=>squares*Math.SQRT2))
  for(const style of styles)for(const cameraSide of [-1,1] as const){
    const spec={...take,distance,style,cameraSide}
    const lead=(t:number)=>sampleMove(spec,t),pawn=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(lead(0),restPose())
    assert.deepEqual(lead(1),restPose(1))
    const gap=(p:ReturnType<typeof lead>)=>distance*(1-p.advance)-(p.forward??0)
    assert.ok(Math.abs(gap(lead(grab))-gap(lead(second)))<1e-10)
    assert.ok(gap(lead(grab))>1.8)
    assert.equal(pawn(grab).face,'smile')
    assert.equal(glove(pawn(grab),cameraSide).gesture,'fist')
    assert.equal(lead(haul).face,'shock')
    for(const t of [first,second]){
      assert.equal(pawn(t).scale,1)
      assert.ok(pawn(t).lift>.33)
      assert.equal(glove(pawn(t),opposite(cameraSide)).gesture,'open')
      assert.equal(pawn(t).face,'scared')
    }
    assert.ok(pawn(first).roll*pawn(second).roll<-.09)
    assert.ok(pawn(.66).scale<1&&pawn(.66).scale>0)
    assert.equal(pawn(land).scale,0)
    assert.equal(lead(land).advance,1)
    assert.equal(gap(lead(land)),0)
    const brag=lead(.843)
    assert.equal(brag.face,'smug')
    assert.ok(brag.right.x-brag.left.x>.38)
    for(const t of [cast,grab,haul,first,second,land]){
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.00001)
      assert.equal(sampleMove({...spec,reduced:true},t).pitch,0)
    }
  }
})

// Distance from a sampled knuckle vertex to the closest triangle of
// the particular prop in that hand. All samples use full-size props.
function contact(hand:Mesh,prop:Mesh){
  const h=hand.geometry.attributes.position,p=prop.geometry.attributes.position
  const index=prop.geometry.index!
  const relative=new Matrix4().copy(prop.matrixWorld).invert().multiply(hand.matrixWorld)
  const v=new Vector3(),q=new Vector3(),triangle=new Triangle()
  let best=Infinity
  for(let i=0;i<h.count;i+=3){
    v.fromBufferAttribute(h,i).applyMatrix4(relative)
    if(v.length()>.235)continue
    for(let j=0;j<index.count;j+=3){
      triangle.a.fromBufferAttribute(p,index.getX(j))
      triangle.b.fromBufferAttribute(p,index.getX(j+1))
      triangle.c.fromBufferAttribute(p,index.getX(j+2))
      // Adjacent vertices coincide at each lathed pole.
      if(triangle.getArea()===0)continue
      triangle.closestPointToPoint(v,q)
      best=Math.min(best,q.distanceToSquared(v))
      if(best<.000025)return Math.sqrt(best)
    }
  }
  return Math.sqrt(best)
}

test('Both bishop hands hold the tackle and the pawn catches the tail, including portrait performances',()=>studio(()=>{
  for(const style of styles)for(const side of [-1,1] as const)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo,false)
    try{
      for(const t of [cast,.31,grab,.428,haul,.502,first,.578,second]){
        f.pose(t,t>haul)
        const rig=(name:string)=>f.props.root.getObjectByName(name) as Mesh
        const verify=(hand:Mesh,name:string)=>{
          const item=rig(name)
          assert.ok(item.visible)
          const gap=contact(hand,item)
          assert.ok(gap<.019,[style,side,t,name,gap].join(' '))
        }
        verify(f.lead.handAnchor(side),'Cork')
        if(t<=.502)verify(f.lead.handAnchor(opposite(side)),'Crank')
        if(t>=grab)verify(f.partner.handAnchor(side),'Goldfish')
        assert.ok(rig('Cap').position.y>rig('Float').position.y)
        assert.ok(rig('Float').position.y>rig('Goldfish').position.y+.42)
      }
    }finally{f.dispose()}
  }
}))

test('The rod, line and catch stay together across seeks, cast order and reduced motion',()=>studio(()=>{
  const f=setup('modern',1,43,false,false,false)
  const meshes=()=>{
    const list:Mesh[]=[]
    f.props.root.traverseVisible(o=>{if(o instanceof Mesh)list.push(o)})
    return list
  }
  const state=()=>meshes().map(m=>[...m.matrixWorld.elements,...m.geometry.attributes.position.array])
  try{
    f.pose(haul)
    const before=state()
    const geometry=meshes().map(m=>m.geometry)
    for(const v of before)assert.ok(v.every(Number.isFinite))
    const flexed=meshes().find(m=>m.name==='Fishing rod')!
    const rod=flexed.geometry.attributes.position
    const high=rod.getY(rod.count-1)
    f.pose(cast)
    assert.notEqual(high,rod.getY(rod.count-1))
    f.pose(.85)
    assert.deepEqual(meshes(),[])
    f.pose(haul,true)
    assert.deepEqual(state(),before)
    assert.ok(meshes().every((m,i)=>m.geometry===geometry[i]))
    f.spec.reduced=true
    f.pose(haul)
    assert.deepEqual(meshes(),[])
    f.spec.reduced=false
    f.pose(haul)
    assert.deepEqual(state(),before)
    f.spec.encore=false
    f.pose(haul)
    assert.ok(!meshes().includes(flexed))
  }finally{f.dispose()}
}))
