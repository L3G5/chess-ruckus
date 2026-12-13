import assert from 'node:assert/strict'
import test from 'node:test'
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { Clay } from '../../src/art/sculpt'
import type { Side } from '../choreography/model'
import { fingers, type HandPose } from './fingers'

const oldCost:Record<HandPose,number>={relaxed:580,open:824,handle:1040,fist:944,rude:932,point:932}
function sculpt(pose:HandPose, side:Side) {
  const m=new Clay()
  fingers(m,'#bd804c',side,pose)
  return m.geometry()
}

test('Every pose has a closed skin with matching left and right surfaces',()=>{
  for(const pose of Object.keys(oldCost) as HandPose[]){
    const left=sculpt(pose,-1), right=sculpt(pose,1)
    const mirrored=left.attributes.position
    const pos=right.attributes.position
    assert.equal(mirrored.count,pos.count)
    for(let i=0;i<pos.count;i++) {
      assert.ok(mirrored.getX(i)===-pos.getX(i))
      assert.equal(mirrored.getY(i),pos.getY(i))
      assert.equal(mirrored.getZ(i),pos.getZ(i))
    }
    for(const geo of [left,right]){
      const {position,normal,color}=geo.attributes
      for(const att of [position,normal,color])assert.ok(att.array.every(Number.isFinite))
      const triangles=geo.index!.array
      assert.ok(triangles.length/3<=oldCost[pose])
      const point=(i:number)=>new Vector3().fromBufferAttribute(position,i)
      const direction=(i:number)=>new Vector3().fromBufferAttribute(normal,i)
      const edges=new Set<number>()
      for(let i=0;i<triangles.length;i+=3){
        const a=triangles[i], b=triangles[i+1], c=triangles[i+2]
        const face=point(b).sub(point(a)).cross(point(c).sub(point(a)))
        assert.ok(face.dot(direction(a).add(direction(b)).add(direction(c)))>0,pose+' inverted triangle')
        for(const [u,v] of [[a,b],[b,c],[c,a]])edges.add(u*position.count+v)
      }
      assert.equal(edges.size,triangles.length)
      for(const edge of edges){
        const v=edge%position.count,u=(edge-v)/position.count
        assert.ok(edges.has(v*position.count+u),pose+' open edge')
      }
      assert.equal(position.count-edges.size/2+triangles.length/3,2)
    }
  }
})

test('The grip wraps the prop and leaves the handle axis clear in both hands',()=>{
  const surface=new MeshBasicMaterial({side:DoubleSide})
  for(const side of [-1,1] as const){
    const hand=new Mesh(sculpt('handle',side),surface)
    const ray=new Raycaster(new Vector3(-.2,.042,.047),new Vector3(1,0,0))
    assert.equal(ray.intersectObject(hand).length,0)
    for(const x of [-.014,.014]){
      for(const dir of [-1,1]){
        ray.set(new Vector3(x,.042,.047),new Vector3(0,0,dir))
        const gap=ray.intersectObject(hand)[0].distance
        assert.ok(gap>.018&&gap<.027)
      }
    }
  }
  surface.dispose()
})
