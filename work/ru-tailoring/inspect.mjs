// Surface test adapted from work/ru-sleeves/contact.mjs. Compare both coats
// on the same joints at the same frame, without a browser or texture writes.
import assert from 'node:assert/strict'
import { Box3, Mesh, Ray, Triangle, Vector3 } from 'three'
import { Player,appearance } from '../../src/art/player.ts'
import { createPosition } from '../chess/index.ts'
import { sampleMove,variantCount } from '../choreography/index.ts'
import { wardrobe as before } from './.cache/reference/work/wardrobe/index.ts'
import { wardrobe as after } from './.cache/final/work/wardrobe/index.ts'
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{
  createElement:()=>({getContext:()=>pen}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
}})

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
const steps=Number(process.env.STEPS||20)
const board=createPosition().board
const totals={rehearsed:0,added:0,removed:0,ringChecks:0,oldOrder:0,newOrder:0}
const issues={}
function order(mesh,upper){
  const pos=mesh.geometry.attributes.position
  let failures=0
  for(let j=0;j<11;j++)for(let i=1;i<(upper?15:13);i++){
    if(pos.getY(i*11+j)<=pos.getY((i-1)*11+j))failures++
  }
  return failures
}
for(const era of ['modern','medieval'])for(const [sq,piece] of board.entries()){
  if(!piece)continue
  const model=new Player(piece,era)
  const person=appearance(piece,era)
  const pairs=[before(person,model.face.skin),after(person,model.face.skin)]
  const [old,newer]=pairs.map(w=>w.body.children)
  assert.equal(old.length,newer.length)
  for(let i=0;i<old.length;i++){
    assert.equal(old[i].geometry.index.count,newer[i].geometry.index.count)
    if(i===3||i===6)assert.equal(old[i].geometry,newer[i].geometry)
    const g=newer[i].geometry
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
  for(const i of [1,2]){
    totals.ringChecks++
    totals.oldOrder+=order(old[i],i===1)
    totals.newOrder+=order(newer[i],i===1)
  }
  for(const photo of [false,true]){
    model.setPhoto(photo?'local':undefined)
    const obstacles=[]
    for(const [i,kind] of ['skull','hat','portrait'].entries()){
      model.head.children[i]?.traverseVisible(o=>{
        if(o instanceof Mesh)obstacles.push([o,kind])
      })
    }
    const {role}=piece
    for(let variant=0;variant<variantCount(role);variant++){
      const seed=42+variant%2
      const spec={role,distance:role==='p'?2:Math.sqrt(18),variant,seed}
      for(let k=1;k<steps;k++){
        const t=k/steps,pose=sampleMove(spec,t)
        totals.rehearsed++
        model.pose(pose,0,.54,Math.PI/2)
        if(!photo&&role==='p'&&k%2===0)model.head.rotation.x=-.819+pose.headPitch*.78
        model.root.updateMatrixWorld(true)
        const parts=model.dress.body.children
        for(const i of [1,2,4,5]){
          const sleeve=parts[i]
          old[i].matrixWorld.copy(sleeve.matrixWorld)
          newer[i].matrixWorld.copy(sleeve.matrixWorld)
          const other=parts[i<3?6:3]
          for(const [target,kind] of [...obstacles,[other,'hand']]){
            const was=hit(target,old[i]),now=hit(target,newer[i])
            if(was===now)continue
            const result=was?'removed':'added'
            totals[result]++
            const key=[result,kind,i,era,role+variant,photo].join(' ')
            if(!issues[key])issues[key]=[0,piece.id,t]
            issues[key][0]++
          }
        }
      }
    }
  }
  model.dispose()
}
console.log(totals)
console.log(issues)
assert.equal(totals.newOrder,0)
assert.equal(totals.added,0)
