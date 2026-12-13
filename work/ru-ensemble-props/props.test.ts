import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Matrix4, Mesh, Scene, Vector3 } from 'three'
import { EnsembleProps } from './index'
import { figure, pose } from './rehearse'

function rehearsal(style:'court'|'festival',role:'n'|'q'){
  const scene=new Scene(),props=new EnsembleProps(scene)
  const a=figure(style,role),b=figure(style,'k',false)
  scene.add(a.root,b.root)
  function frame(take:number,t:number,yaw=0,spacing=1.1){
    pose(a,style,take,t,true,true,yaw)
    pose(b,style,take,t,false,true,yaw)
    b.root.position.x+=(spacing-1.1)*Math.cos(yaw)
    b.root.position.z-=(spacing-1.1)*Math.sin(yaw)
    props.update(take,true,42,t,a,b,yaw,style)
    props.root.updateMatrixWorld(true)
    const meshes:Mesh[]=[]
    props.root.traverseVisible(o=>{if(o instanceof Mesh)meshes.push(o)})
    return meshes
  }
  return {props,frame,dispose(){props.dispose();a.dispose();b.dispose()}}
}

test('Ensemble effects share the shutter, whistle, bell, splash and landing marks',()=>{
  const show=rehearsal('court','q')
  try {
    const names=(take:number,t:number)=>show.frame(take,t).map(m=>m.name)
    assert.deepEqual(names(0,.19),['Return ticket'])
    assert.ok(names(0,.69).includes('Farewell'))
    assert.ok(names(1,.25).includes('Cold tap'))
    assert.deepEqual(names(1,.65),['Rubber duck','Cold lather'])
    assert.deepEqual(names(2,.75),['School bell','Clapper','Class register'])
    assert.deepEqual(names(3,.43),['Second exposure','Flashbulb'])
    assert.deepEqual(names(3,.73),['Second exposure','Flashbulb','Left ear','Right ear'])
    assert.deepEqual(names(4,.18),['Enamel pan','Wooden grip','Butter and jam'])
    assert.deepEqual(names(4,.68),['Butter and jam'])
  } finally {show.dispose()}
})

test('Seeking in any order restores the same geometry, angle and size from either side of the board',()=>{
  const show=rehearsal('festival','n')
  try {
    const snapshot=(take:number,t:number,yaw:number)=>{
      const turn=new Matrix4().makeRotationY(-yaw)
      return show.frame(take,t,yaw).flatMap(m=>[m.id,...turn.clone().multiply(m.matrixWorld).elements])
    }
    for(let take=0;take<5;take++)for(const t of [.315,.454,.652,.74,.852]){
      const initial=snapshot(take,t,0)
      snapshot((take+2)%5,.529,1.11)
      snapshot(take,.129,2.05)
      assert.deepEqual(snapshot(take,t,0),initial)
      const rotated=snapshot(take,t,2.39)
      assert.equal(rotated.length,initial.length)
      assert.ok(rotated.every((v,i)=>Math.abs(v-initial[i])<1e-9))
    }
  }finally{show.dispose()}
})

test('The same blin clears an intervening rank on a long throw and flattens on the crown',()=>{
  const show=rehearsal('court','q')
  try {
    const read=(t:number)=>{
      const cake=show.frame(4,t,0,7).find(m=>m.name==='Butter and jam')!
      return {center:cake.getWorldPosition(new Vector3()),size:new Box3().setFromObject(cake,true).getSize(new Vector3())}
    }
    const start=read(.31),apex=read(.495),splat=read(.682),rest=read(.76)
    assert.ok(start.center.x<0 && splat.center.x>6)
    assert.ok(apex.center.y>1.99 && apex.center.x>2 && apex.center.x<4)
    assert.ok(start.center.y<rest.center.y && rest.center.y<apex.center.y)
    assert.ok(splat.size.x>rest.size.x)
  }finally{show.dispose()}
})

test('Cached props use at most four draws. Empty or invalid cues hide them and disposal releases all meshes once',()=>{
  const show=rehearsal('court','n')
  try {
    for(let take=0;take<5;take++){
      for(let i=0;i<=25;i++)assert.ok(show.frame(take,i/25).length<=4)
      for(const t of [0,1,-1,1.5])assert.equal(show.frame(take,t).length,0)
    }
    for(const take of [-1,.5,5,NaN])assert.equal(show.frame(take,.6).length,0)
    show.frame(4,.6)
    show.props.clear()
    assert.equal(show.props.root.visible,false)
    let total=0,freed=0
    show.props.root.traverse(o=>{
      if(!(o instanceof Mesh))return
      total++
      o.geometry.addEventListener('dispose',()=>freed++)
    })
    assert.ok(total>=10)
    show.props.dispose()
    show.props.dispose()
    assert.equal(total,freed)
    assert.equal(show.props.root.parent,null)
  }finally{show.dispose()}
})
