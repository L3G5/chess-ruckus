// Non-coplanar surface crossings on the authored meshes, including cutaways.
import { Box3, Mesh, Ray, Triangle, Vector3 } from 'three'
import { Player } from '../../src/art/player.ts'
import { Carved } from '../../src/art/carved.ts'
import { Puppet } from '../../src/art/puppet.ts'
import { createPosition } from '../chess/index.ts'
import { sampleMove } from '../choreography/index.ts'
import { glove, mirror } from '../choreography/motion.ts'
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
const seeds=(process.env.SEEDS||'42,43,44,52').split(',').map(Number)
const tilts=(process.env.TILTS||'.348,.75,1.117').split(',').map(Number)
const steps=Number(process.env.STEPS||48)
const board=createPosition().board
const styles=(process.env.STYLES||'modern,medieval,court,festival').split(',')
for(const style of styles)for(const id of (process.env.CLIPS||'b1,p9,b3').split(',')){
  const role=id[0],variant=+id[1]
  for(const photo of [false,true])for(const tilt of tilts){
    const total={},first={}
    let count=0
    for(const index of role==='p'?[10,11,49,51]:[2,5,58,61]){
      const piece=board[index]
      const actor=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
      if(photo)actor.setPhoto('asset')
      const hats=[]
      const collect=(root,label)=>root?.traverseVisible(m=>{if(m instanceof Mesh)hats.push([m,label])})
      if(actor instanceof Player){
        collect(actor.head.children[1],'hat')
        collect(actor.head.children[0].children[0],'head')
        collect(actor.head.children[2],'photo')
      }else{
        collect(actor.head.children[0],'finial')
        if(photo)collect((actor instanceof Carved?actor.mask:actor.head).children.at(-1),'photo')
      }
      for(const seed of seeds){
        const sign=mirror(seed),hand=actor.handAnchor(sign),opposing=actor.handAnchor(-sign)
        const cuff=actor instanceof Player?hand.parent.children[sign===1?5:2]:actor.arms[sign===1?1:0].lower
        for(let i=1;i<steps;i++){
          count++
          const t=i/steps
          const pose=sampleMove({role,distance:role==='p'?2:Math.sqrt(18),variant,seed},t)
          actor.pose(pose,0,tilt*.63,Math.PI/2,1)
          actor.root.updateMatrixWorld()
          for(const [mesh,kind] of [...hats,[opposing,'other']]){
            if(!mesh.visible)continue
            for(const [target,name] of [[hand,'hand'],[cuff,'cuff']]){
              if(!target.visible||!hit(mesh,target))continue
              const atRest=kind==='other'&&role==='b'&&glove(pose,sign).gesture==='fist'
              const key=atRest?'folded':kind+'-'+name
              first[key]??=[piece.id,seed,t.toFixed(3)].join('/')
              total[key]=(total[key]??0)+1
            }
          }
        }
      }
      actor.dispose()
    }
    if(Object.keys(total).some(key=>key!=='folded'))process.exitCode=1
    console.log(style,id,photo?'print':'face',tilt,count,JSON.stringify(total),JSON.stringify(first))
  }
}
