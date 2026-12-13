import assert from 'node:assert/strict'
import test from 'node:test'
import { Matrix4, Mesh, Ray, Triangle, Vector3 } from 'three'
import { actionTime, captureName, clockTime, restPose, sampleMove, sampleVictim, type MoveSpec } from '../choreography'
import { glove, mirror, opposite } from '../choreography/motion'
import { studio, styles } from '../ru-door-knock/model'
import { setup } from './fixture'
import { first, land, refill, sample, second, squeeze, swoon } from './index'

const take:MoveSpec={role:'q',captured:'n',seed:43,encore:true,distance:2}
const sides=[-1,1] as const

test('The knight protests after one sample, swoons on the second and runs straight into the last flower',()=>{
  assert.equal(captureName(take),'Eau de stable')
  assert.equal(captureName({...take,encore:false}),'Royal escort')
  assert.notEqual(captureName({...take,interlude:true}),captureName(take))
  assert.equal(captureName({...take,cheeky:true}),'Court manners')
  for(const style of styles)for(const cameraSide of sides)for(const crowded of [false,true])
  for(const distance of [1,Math.SQRT2,2,7,Math.SQRT2*7]){
    const spec={...take,cameraSide,style,crowded,distance}
    const queen=(t:number)=>sampleMove(spec,t),knight=(t:number)=>sampleVictim(spec,t)
    assert.deepEqual(queen(0),restPose())
    assert.deepEqual(queen(1),restPose(1))
    assert.equal(knight(.24).face,'smile')
    assert.equal(knight(refill).face,'oops')
    for(const side of sides){
      assert.equal(glove(knight(refill),side).gesture,'open')
      assert.equal(glove(queen(squeeze),side).gesture,'fist')
    }
    assert.ok(knight(swoon).blink>.85&&knight(swoon).pitch<-.21)
    assert.equal(knight(first).face,'scared')
    assert.equal(knight(second).face,'shock')
    assert.ok(knight(first).lift>.18&&knight(second).lift>.17)
    assert.ok(knight(second).yaw*cameraSide<-2.6)
    assert.equal(queen(.606).face,'oops')
    const gap=(t:number)=>distance*(1-queen(t).advance)-(queen(t).forward??0)
    assert.ok(gap(sample)>1.2)
    assert.equal(gap(sample),gap(swoon))
    assert.ok(gap(land-.002)>0)
    assert.equal(gap(land),0)
    assert.equal(queen(land).lift,0)
    let size=1
    for(let i=0;i<=80;i++){
      const k=knight(i/100)
      if(i<=50)assert.equal(k.scale,1)
      assert.ok(k.scale>=0&&k.scale<=size)
      size=k.scale
    }
    assert.equal(size,0)
    assert.equal(knight(.751).scale,0)
    for(const t of [sample,refill,squeeze,swoon,first,second,land])
      assert.ok(Math.abs(actionTime(clockTime(t,true),true)-t)<.00001)
  }
})

// Measure the physical glove against the grip triangles, including the
// ends of the three-dimensional gold loop and the compressing rubber.
function touches(hand:Mesh,item:Mesh,handle:boolean){
  const h=hand.geometry.attributes.position,g=item.geometry
  const p=g.attributes.position,id=g.index!
  const relative=new Matrix4().copy(hand.matrixWorld).invert().multiply(item.matrixWorld)
  const tri=new Triangle(),v=new Vector3(),q=new Vector3()
  if(item.scale.x<.8){
    // A grip growing out of the fist can be completely enclosed.
    const core=handle?new Vector3(0,.008,-.198):new Vector3()
    const ray=new Ray(core.applyMatrix4(relative),new Vector3(3,5,-1).normalize())
    const ix=hand.geometry.index!
    let hits=0
    for(let i=0;i<ix.count;i+=3){
      tri.a.fromBufferAttribute(h,ix.getX(i))
      tri.b.fromBufferAttribute(h,ix.getX(i+1))
      tri.c.fromBufferAttribute(h,ix.getX(i+2))
      if(ray.intersectTriangle(tri.a,tri.b,tri.c,false,q))hits++
    }
    if(hits%2)return true
  }
  for(let j=0;j<id.count;j+=3){
    const k=id.getX(j)
    if(handle?p.getZ(k)>-.15||p.getY(k)<-.065:p.getY(k)>.071)continue
    tri.a.fromBufferAttribute(p,k).applyMatrix4(relative)
    tri.b.fromBufferAttribute(p,id.getX(j+1)).applyMatrix4(relative)
    tri.c.fromBufferAttribute(p,id.getX(j+2)).applyMatrix4(relative)
    if(tri.getArea()===0)continue
    for(let i=0;i<h.count;i+=2){
      v.fromBufferAttribute(h,i)
      tri.closestPointToPoint(v,q)
      if(v.distanceToSquared(q)<.012**2)return true
    }
  }
  return false
}

test('Each glove holds its grip as the hose flexes and the spray starts at the brass lip',()=>studio(()=>{
  for(const style of styles)for(const side of sides)for(const photo of [false,true]){
    const f=setup(style,side,photo?42:43,photo,photo?1:3*Math.SQRT2,true,photo)
    const prop=(key:string)=>f.props.root.getObjectByName(key) as Mesh
    try{
      for(const t of [.125,.143,.157,.177,.199,.217,sample,refill,squeeze,swoon,.61,.647,.679,.689]){
        f.pose(t,t>refill)
        const bottle=prop('Bottle'),bulb=prop('Bulb'),hose=prop('Hose')
        assert.ok(touches(f.lead.handAnchor(opposite(side)),bottle,true),[style,side,photo,t,'loop'].join(' '))
        assert.ok(touches(f.lead.handAnchor(side),bulb,false),[style,side,photo,t,'bulb'].join(' '))
        const positions=hose.geometry.attributes.position
        const center=(start:number)=>{
          const point=new Vector3(),v=new Vector3()
          for(let i=0;i<8;i++)point.add(v.fromBufferAttribute(positions,start+i))
          return point.divideScalar(8).applyMatrix4(hose.matrixWorld)
        }
        assert.ok(center(0).distanceTo(new Vector3(0,.272,0).applyMatrix4(bulb.matrixWorld))<1e-6)
        assert.ok(center(positions.count-9).distanceTo(new Vector3(0,.135,-.116).applyMatrix4(bottle.matrixWorld))<1e-6)
        if(t===refill)assert.equal(bulb.scale.y,1)
        if(t===squeeze)assert.ok(bulb.scale.y<.55)
        if(t===sample||t===squeeze||t===swoon){
          const tip=prop('Nozzle'),jet=prop('Spritz')
          assert.ok(jet.visible)
          const lip=new Vector3(0,0,.17).applyMatrix4(tip.matrixWorld)
          assert.ok(lip.distanceTo(new Vector3().setFromMatrixPosition(jet.matrixWorld))<1e-9)
          const along=(mesh:Mesh)=>new Vector3(0,0,1).transformDirection(mesh.matrixWorld)
          assert.ok(along(jet).dot(along(tip))>.999999)
        }
      }
      f.pose(second)
      const flower=prop('Last daisy')
      const head=f.partner.head.getWorldPosition(new Vector3())
      assert.ok(flower.visible&&flower.getWorldPosition(new Vector3()).z>head.z+.38)
    }finally{f.dispose()}
  }
}))

test('Replaying either cast order reuses the same hose and never borrows a prop from the other takes',()=>studio(()=>{
  const f=setup('modern',1,43,false,3,false)
  const meshes=()=>{
    const list:Mesh[]=[]
    f.props.root.traverseVisible(m=>{if(m instanceof Mesh)list.push(m)})
    return list
  }
  const state=()=>meshes().map(m=>[...m.matrixWorld.elements,...(m.name==='Hose'?m.geometry.attributes.position.array:[])])
  try{
    f.pose(swoon)
    const before=state(),hose=meshes().find(m=>m.name==='Hose')!
    assert.ok(hose&&before.flat().every(Number.isFinite))
    f.pose(.35)
    f.pose(.785)
    assert.deepEqual(meshes(),[])
    f.pose(swoon,true)
    assert.deepEqual(state(),before)
    assert.ok(meshes().includes(hose))
    for(const change of [{encore:false},{interlude:true},{reduced:true}]){
      Object.assign(f.spec,take,change)
      f.pose(swoon)
      assert.ok(!meshes().includes(hose))
      if('reduced' in change)assert.deepEqual(meshes(),[])
      Object.assign(f.spec,{interlude:false,reduced:false})
    }
    delete f.spec.cameraSide
    for(const seed of [38,42,43]){
      f.spec.seed=seed
      f.pose(squeeze)
      const grip=meshes().find(m=>m.name==='Bulb')!
      assert.ok(touches(f.lead.handAnchor(mirror(seed)),grip,false))
    }
  }finally{f.dispose()}
}))
