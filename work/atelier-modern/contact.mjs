// Compare moving hands with both costume shells at identical pose samples.
// Triangle tests and tree partition follow work/ru-tailoring/inspect.mjs.
import { Box3, Mesh, Ray, Triangle, Vector3 } from 'three'
import { Player,appearance } from '../../src/art/player.ts'
import { createPosition } from '../chess/index.ts'
import { restPose, sampleMove, sampleReaction, variantCount } from '../choreography/index.ts'
import { modernTailor } from './index.ts'
import { Clay } from '../../src/art/sculpt.ts'
import { fitting } from '../wardrobe/cut.ts'
import { baseline } from './fitting-room.mjs'
import { writeFileSync } from 'node:fs'
const file=new URL('./drafts/baseline.ts',import.meta.url)
writeFileSync(file,baseline.replaceAll("from '../","from '../../").replaceAll("from './cut'","from '../../wardrobe/cut'"))
const {tailor}=await import(file.href)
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
const steps=Number(process.env.STEPS||24)
const board=createPosition().board
const report={checks:0,old:0,after:0,extra:0,removed:0,rests:0,misses:{}}
const reactions=['slap','dodge','mock','rude','glare','check','alarm','cheer','mate','shuffle','parcel','talk','select']
const check=(a,b,tag,atRest)=>{
  report.checks++
  if(a)report.old++
  if(b)report.after++
  if(a&&!b)report.removed++
  if(!a&&b) {
    report.extra++
    if(process.env.DETAIL)console.error(tag,...point.toArray().map(v=>v.toFixed(3)))
    report.misses[tag]=(report.misses[tag]??0)+1
  }
  if(atRest&&b)report.rests++
}
for(const piece of board){
  if(!piece||process.env.ONLY&&!process.env.ONLY.includes(piece.role))continue
  const {role,id}=piece
  const model=new Player(piece,'modern')
  const person=appearance(piece,'modern'), f=fitting(person)
  const [old,now]=[tailor,modernTailor].map(fn=>{
    const m=new Clay()
    fn(m,f,model.face.skin)
    return new Mesh(m.geometry())
  })
  const poses=[[restPose(),'rest',0]]
  for(let k=1;k<steps;k++){
    const t=k/steps
    for(let variant=0;variant<variantCount(role);variant++)
      poses.push([sampleMove({role,distance:role==='p'?2:Math.sqrt(18),variant,seed:42+variant%2},t),'move'+variant,t])
    for(const reaction of reactions)poses.push([sampleReaction(reaction,role,321,t),reaction,t])
  }
  for(const [pose,label,t] of poses){
    model.pose(pose,0,.54,Math.PI/2)
    model.root.updateMatrixWorld(true)
    const body=model.dress.body
    old.matrixWorld.copy(body.matrixWorld)
    now.matrixWorld.copy(body.matrixWorld)
    for(const i of [2,3,5,6]){
      const bone=body.children[i]
      check(hit(old,bone),hit(now,bone),[id,role,label,i].join('.'),!t)
    }
  }
  model.dispose()
}
console.log(JSON.stringify(report,null,2))
