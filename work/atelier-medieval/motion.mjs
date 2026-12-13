// Triangle contact probe adapted from work/ru-tailoring/inspect.mjs.
import assert from 'node:assert/strict'
import { Box3, Ray, Triangle, Vector3 } from 'three'
import { studio } from './studio.mjs'
const trees=new WeakMap()
function triangles(geometry){
  let tree=trees.get(geometry)
  if(tree)return tree
  const count=geometry.index?.count??geometry.attributes.position.count
  const point=i=>new Vector3().fromBufferAttribute(geometry.attributes.position,geometry.index?.array[i]??i)
  const tris=[]
  for(let k=0;k<count;k+=3){
    const tri=new Triangle(point(k),point(k+1),point(k+2))
    const box=new Box3().setFromPoints([tri.a,tri.b,tri.c])
    const center=box.getCenter(new Vector3())
    tris.push({tri,box,center})
  }
  function split(list){
    const box=new Box3()
    for(const tri of list)box.union(tri.box)
    if(list.length<12)return {box,list}
    const {x,y,z}=box.getSize(new Vector3())
    const axis=x>=y&&x>=z?'x':y>=z?'y':'z'
    list.sort((a,b)=>a.center[axis]-b.center[axis])
    return {box,first:split(list.slice(0,list.length>>1)),second:split(list.slice(list.length>>1))}
  }
  tree=split(tris)
  trees.set(geometry,tree)
  return tree
}
const ray=new Ray(),point=new Vector3()
function segment(p,q,tri){
  ray.origin.copy(p)
  ray.direction.subVectors(q,p)
  const value=ray.intersectTriangle(tri.a,tri.b,tri.c,false,point)
  return !!value && value.distanceToSquared(p)<=ray.direction.lengthSq()
}
const pierce=(a,b)=>segment(a.a,a.b,b)||segment(a.b,a.c,b)||segment(a.c,a.a,b)
function checkTri(tree,tri,box){
  if(!tree.box.intersectsBox(box))return false
  if(!tree.list)return checkTri(tree.first,tri,box)||checkTri(tree.second,tri,box)
  for(const b of tree.list){
    if(!b.box.intersectsBox(box))continue
    if(pierce(tri,b.tri)||pierce(b.tri,tri))return true
  }
  return false
}
const envelope=new Box3(),posed=new Triangle()
function checkNode(tree,arm,pose){
  if(!tree.box.intersectsBox(envelope.copy(arm.box).applyMatrix4(pose)))return false
  if(!arm.list)return checkNode(tree,arm.first,pose)||checkNode(tree,arm.second,pose)
  for(const {tri} of arm.list){
    posed.a.copy(tri.a).applyMatrix4(pose)
    posed.b.copy(tri.b).applyMatrix4(pose)
    posed.c.copy(tri.c).applyMatrix4(pose)
    envelope.makeEmpty().expandByPoint(posed.a).expandByPoint(posed.b).expandByPoint(posed.c)
    if(checkTri(tree,posed,envelope))return true
  }
  return false
}
function hit(head,arm){
  const pose=head.matrixWorld.clone().invert().multiply(arm.matrixWorld)
  return checkNode(triangles(head.geometry),triangles(arm.geometry),pose)
}

const server=await studio('trial')
try{
  const load=id=>server.ssrLoadModule('/work/'+id+'/index.ts')
  const {wardrobe}=await load('wardrobe')
  const {sampleMove,sampleReaction,variantCount,restPose}=await load('choreography')
  const steps=Number(process.env.STEPS||48)
  const totals={poses:0}
  const changes={}
  const opening=process.argv.includes('opening')
  const reactions=['cheer','slap','parcel','mock','rude','mate','alarm','check','talk','dodge','select','shuffle','glare']
  const cast=[]
  if(opening) {
    const {appearance}=await server.ssrLoadModule('/src/art/player.ts')
    const {createPosition}=await load('chess')
    for(const piece of createPosition().board)if(piece)cast.push(appearance(piece,'medieval'))
  } else for(const role of 'prnbqk')for(const feminine of [true,false])for(const color of ['b','w']) {
    cast.push({piece:{role,color,id:'A:a2'},era:'medieval',feminine,seed:color==='w'?312:301})
  }
  for(const person of cast) {
    const {piece:{role,color},feminine}=person
    globalThis.reference=true
    const a=wardrobe(person,'#985f42')
    globalThis.reference=false
    const b=wardrobe(person,'#985f42')
    const id=opening?role+person.piece.id:role+color+Number(feminine)
    const check=(pose,action,t)=>{
      totals.poses++
      for(const suit of [a,b]){
        suit.gesture(pose)
        suit.body.updateMatrixWorld()
      }
      for(const k of [2,3,5,6]) {
        const target=k===2||k===5?'forearm':'hand'
        assert.deepEqual(a.body.children[k].matrixWorld.elements,b.body.children[k].matrixWorld.elements)
        const [old,now]=[a,b].map(w=>hit(w.body.children[0],w.body.children[k]))
        const result=old===now?(old?'both':'none'):now?'added':'removed'
        const key=target+'-'+result
        totals[key]=(totals[key]??0)+1
        if(result==='added'){
          const key=id+'-'+target+'-'+action
          if(!changes[key])changes[key]=[]
          changes[key].push([k,t.toFixed(3),...point.toArray().map(x=>+x.toFixed(4))])
        }
      }
    }
    check(restPose(),'rest',0)
    for(let i=1;i<steps;i++){
      const t=i/steps
      for(let variant=0;variant<variantCount(role);variant++)check(sampleMove(
        {role,distance:role==='p'?2:Math.sqrt(18),seed:42+variant%2,variant},t),'move'+variant,t)
      for(const action of reactions)check(sampleReaction(action,role,opening?321:42,t),action,t)
    }
  }
  console.log(JSON.stringify({steps,totals,changes},null,2))
}finally{await server.close()}
