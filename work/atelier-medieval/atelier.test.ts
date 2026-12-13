import { test } from 'node:test'
import assert from 'node:assert/strict'
import { type BufferGeometry, Mesh, Vector3 } from 'three'
import { garment } from '../ru-materials/finish'
import { fitting } from '../wardrobe/cut'
import { medievalTailor } from './index'

const roles=['p','r','n','b','q','k'] as const
const copies={p:8,r:2,n:2,b:2,q:1,k:1}

// Join positions across differently painted panels. A connected clothing
// shell can have a free edge below the plinth and inside the neck opening,
// but no other openings between the fabric, edging and shoulder pieces.
function seamCheck(g:BufferGeometry,shoulder:number) {
  const {position}=g.attributes
  const indices=g.index!.array
  const points:Vector3[]=[], ids=new Map<string,number>()
  const vertex=Array.from({length:position.count},(_,i)=>{
    const p=new Vector3().fromBufferAttribute(position,i)
    const key=p.toArray().map(n=>Math.round(n*1e5)).join('/')
    const id=ids.get(key)
    if(id!==undefined)return id
    ids.set(key,points.length)
    return points.push(p)-1
  })
  const neighbours=points.map(()=>new Set<number>())
  const edges=points.map(()=>new Map<number,number>())
  for(let i=0;i<indices.length;i+=3) {
    for(let j=0;j<3;j++){
      const a=vertex[indices[i+j]],b=vertex[indices[i+(j+1)%3]]
      neighbours[a].add(b)
      neighbours[b].add(a)
      edges[a].set(b,(edges[a].get(b)??0)+1)
    }
  }
  const seen=new Set<number>()
  let shell:number[]=[]
  for(let i=0;i<points.length;i++){
    if(seen.has(i))continue
    const connected=[i]
    seen.add(i)
    for(const v of connected)for(const other of neighbours[v]){
      if(!seen.has(other)){
        connected.push(other)
        seen.add(other)
      }
    }
    if(connected.length>shell.length)shell=connected
  }
  assert.ok(shell.length>350)
  let top=0,bottom=0
  for(const i of shell)for(const [other,n] of edges[i]){
    assert.equal(n,1)
    if(edges[other].has(i))continue
    const ends=[points[i],points[other]]
    if(ends.every(p=>p.y<.15))bottom++
    else if(ends.every(p=>p.y>shoulder+.08 && Math.hypot(p.x,p.z)<.097))top++
    else assert.fail('Open seam at '+ends.map(p=>p.toArray().join(',')).join(' to '))
  }
  assert.ok(top>=24&&bottom>=24)
}

test('Medieval cloth and metal join from the plinth to the neckline on every build',()=>{
  for(const color of ['w','b'] as const)for(const feminine of [false,true]) {
    let triangles=0
    for(const role of roles){
      const f=fitting({piece:{role,id:'A:a2',color},era:'medieval',seed:5,feminine})
      const make=()=>garment(f,'seams:'+role+color+feminine,'torso',m=>medievalTailor(m,f,'#a17743'))
      const mesh=make()
      assert.ok(mesh instanceof Mesh)
      const g=mesh.geometry
      assert.equal(g,make().geometry)
      assert.equal(g.groups.length,0)
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
      seamCheck(g,f.shoulder)
      triangles+=g.index!.count/3*copies[role]
    }
    assert.ok(triangles<=8*2092+2*2488+2*3116+2*2080+3280+3192)
  }
})
