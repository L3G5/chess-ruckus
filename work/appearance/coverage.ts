// node --import tsx work/appearance/coverage.ts
import assert from 'node:assert/strict'
import { Matrix4, Mesh, Raycaster, Vector3 } from 'three'
import { Player } from '../../src/art/player'
import type { Cameo } from '../../src/art/cameo'
import { Carved, type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { createPosition,type Piece } from '../chess'
import { restPose } from '../choreography/model'

const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{
  createElement:()=>({getContext:()=>pen}),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}}),
}})
const rays=new Raycaster(),p=new Vector3(),n=new Vector3()
const local=new Matrix4(),relative=new Matrix4(),x=new Vector3()
const sample=[[.00001,-.00001]]
for(const r of [.25,.5,.68,.8,.88,.938])for(let i=0;i<16;i++){
  sample.push([r*Math.cos((i+.13)*Math.PI/8),r*Math.sin((i+.13)*Math.PI/8)])
}
const data=new Map<string,{intrusion:number,points:number,total:number,hidden:number,vertex:number[]}>()
const all=['modern','medieval','court','festival'] as const
const full=!!process.env.FULL
let samples=0,actors=0
function company():Piece[] {
  const cast:Piece[]=[]
  for(const board of ['A','B'] as const)for(const piece of createPosition('bughouse',518,board).board){
    if(!piece)continue
    cast.push(piece)
    if(full&&piece.role==='p')for(const role of ['q','n','r','b'] as const){
      cast.push({...piece,role,promoted:true})
    }
  }
  return cast
}
for(const style of all){
  const seen=new Set()
  for (const piece of company()){
    if(!full&&seen.has(piece.role+piece.color))continue
    seen.add(piece.role+piece.color)
    const actor:Figure=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
    assert.ok(actor)
    actor.setPhoto('stub')
    const mount=()=> (actor as unknown as {photo?:Cameo}).photo
    const m=mount()!
    const role=style+'-'+piece.role
    if(!data.has(role))data.set(role,{intrusion:-1000,points:0,total:0,hidden:0,vertex:[]})
    const entry=data.get(role)!
    actors++
    const meshes:Mesh[]=[]
    for(const look of (style==='court'?[.01,.2,.39,.49,.58,.64,.74,.9]:[.4])){
      actor.pose(restPose(),0,look)
      actor.root.updateMatrixWorld(true)
      meshes.length=0
      actor.head.traverseVisible(obj=>{
        if(obj instanceof Mesh&&obj.parent!==m)meshes.push(obj)
      })
      local.copy(m.matrixWorld).invert()
      for(const mesh of meshes){
        relative.multiplyMatrices(local,mesh.matrixWorld)
        const v=mesh.geometry.attributes.position
        for(let i=0;i<v.count;i++){
          x.fromBufferAttribute(v,i).applyMatrix4(relative)
          const r=x.x*x.x+x.y*x.y
          if(r>.96*.96)continue
          const depth=(x.z-.15*(1-r))*m.scale.x
          if(depth>entry.intrusion){entry.intrusion=depth;entry.vertex=[x.x,x.y].map(v=>+v.toFixed(3))}
          if(depth>0)entry.points++
        }
      }
      n.set(0,0,-1).transformDirection(m.matrixWorld)
      for(const [a,b] of sample){
        rays.set(p.set(a,b,2.1).applyMatrix4(m.matrixWorld),n)
        const front=rays.intersectObject(m.picture,false)[0]?.distance
        assert.ok(front,'front of the cameo')
        if(rays.intersectObjects(meshes,false)[0]?.distance<front)entry.hidden++
        entry.total++
        samples++
      }
    }
    n.set(0,0,1).transformDirection(m.matrixWorld)
    for(const [a,b] of sample){
      rays.set(p.set(a,b,-2).applyMatrix4(m.matrixWorld),n)
      const reverse=rays.intersectObject(m,true)[0]
      assert.ok(reverse&&reverse.object!==m.picture,`${role} closed backing ${a}, ${b}`)
    }
    actor.setPhoto('stub')
    assert.equal(m,mount())
    let map=0,material=0
    m.picture.material.map!.addEventListener('dispose',()=>map++)
    m.picture.material.addEventListener('dispose',()=>material++)
    actor.setPhoto()
    assert.equal(m.parent,null)
    assert.equal(mount(),undefined)
    assert.equal(map,1)
    assert.equal(material,1)
    actor.pose(restPose(),0,.23)
    actor.dispose()
  }
}
for(const [k,v] of data)console.log(k,(v.intrusion*1000).toFixed(1),'thousandths at',v.vertex,v.points+' vertices',v.hidden+'/'+v.total+' rays')
console.log(actors,'actors,',samples,'rays')
assert.equal([...data.values()].filter(d=>d.hidden||d.points).length,0)
