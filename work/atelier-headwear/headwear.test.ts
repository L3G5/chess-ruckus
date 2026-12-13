import assert from 'node:assert/strict'
import { test } from 'node:test'
import { type BufferGeometry, Matrix4, type Mesh, Ray, Triangle, Vector3 } from 'three'
import { appearance } from '../../src/art/player'
import { createPosition } from '../chess'
import { portrait } from '../portraits'
import { garment } from '../ru-materials/finish'
import { fitting } from '../wardrobe/cut'
import { audit } from './audit'
import { headwear } from './index'

test('The jewels meet their settings and the earpieces meet the cast',()=>{
  const result=audit()
  for(const era of ['medieval','modern'])for(const role of 'prnbqk'){
    const key=era+'-'+role
    // The modern tiara, monitor and earring are three separate assemblies.
    const expected=key==='modern-q'?3:key==='modern-p'?0:1
    assert.equal((result[key] as {clusters:number}).clusters,expected,key)
  }
  const expected={count:36,missed:{left:0,right:0}}
  assert.deepEqual(result.ear,expected)
  assert.deepEqual(result.mask,expected)
  assert.ok((result.modern as {roster:number}).roster<=37072)
  assert.ok((result.medieval as {roster:number}).roster<=78768)
})

// Index the shell in XZ so every skull and hair vertex can be checked
// against the actual height of the triangles above it, including the brim.
function surface(g:BufferGeometry){
  const grid=new Map<number,Triangle[]>()
  const bucket=(n:number)=>Math.floor(n*100)
  const v=g.attributes.position
  for(let i=0;i<g.index!.count;i+=3){
    const vertex=(j:number)=>new Vector3().fromBufferAttribute(v,g.index!.getX(i+j))
    const t=new Triangle(vertex(0),vertex(1),vertex(2))
    const xs=[t.a,t.b,t.c].map(p=>bucket(p.x)),zs=[t.a,t.b,t.c].map(p=>bucket(p.z))
    for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let z=Math.min(...zs);z<=Math.max(...zs);z++){
      const key=x+100*z
      if(!grid.has(key))grid.set(key,[])
      grid.get(key)!.push(t)
    }
  }
  const ray=new Ray(new Vector3(),new Vector3(0,-1,0)),hit=new Vector3()
  return (p:Vector3)=>{
    ray.origin.set(p.x,.6,p.z)
    let top=-Infinity
    for(const t of grid.get(bucket(p.x)+100*bucket(p.z))??[]){
      if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))top=Math.max(top,hit.y)
    }
    return top
  }
}

test('Hair stays below closed hats and inside the rim on tilted portraits',()=>{
  const cast=[createPosition('bughouse'),createPosition('bughouse',518,'B')].flatMap(b=>b.board)
  const pt=new Vector3()
  for(const era of ['medieval','modern'] as const)for(const role of ['p','n','r','q','k','b'] as const){
    if(era==='modern'&&role==='p')continue
    const f=fitting(appearance({role,color:'w',id:'A:a2'},era))
    const crown=()=>garment(f,'atelier:'+era+role,'hat',m=>headwear(m,f))
    const g=crown().geometry
    assert.equal(g,crown().geometry)
    assert.equal(g.groups.length,0)
    for(const attribute of Object.values(g.attributes))assert.ok(attribute.array.every(Number.isFinite))
    const height=surface(g)
    for(const piece of cast){
      if(!piece||piece.role!==role&&!(piece.role==='p'&&role!=='k'))continue
      const head=portrait(appearance({...piece,role,promoted:piece.role!==role},era))
      for(const photo of [false,true]){
        head.mask(photo)
        const skull=head.root.children[0] as Mesh
        skull.updateMatrix()
        const xform=photo?new Matrix4().makeRotationX(-.19).scale(new Vector3(1,1,.953)).invert():new Matrix4()
        xform.multiply(skull.matrix)
        const vertex=skull.geometry.attributes.position
        const key=era+' '+role+' '+photo+' '+piece.id
        for(let i=0;i<vertex.count;i++){
          pt.fromBufferAttribute(vertex,i).applyMatrix4(xform)
          if(role==='q'||role==='b'&&era==='medieval'){
            // The crowns and mitres have open tops. Test the band itself.
            if(pt.y<.082||pt.y>.12)continue
            const factor=role==='q'?Math.hypot(pt.x/.164,(pt.z+.005)/.184):Math.hypot(pt.x/.17,pt.z/.184)
            assert.ok(factor<.99,key)
          } else {
            if(pt.y<.094)continue
            if(role==='b'&&(pt.z<-.047||pt.z>.027))continue
            assert.ok(height(pt)>pt.y+.002,key)
          }
        }
      }
      head.dispose?.()
    }
  }
})
