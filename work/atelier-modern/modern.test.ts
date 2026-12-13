import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { garment } from '../ru-materials/finish'
import { fitting } from '../wardrobe/cut'
import { modernTailor } from './index'

const roles=['p','r','n','b','q','k'] as const
const counts={p:8,r:2,n:2,b:2,q:1,k:1}
const skin='#ba7949'

test('Modern outfits fit the plinth and batch into a shared mesh for either build',()=>{
  for(const feminine of [true,false]){
    let total=0
    for(const color of ['w','b'] as const)for(const role of roles){
      const f=fitting({piece:{role,color,id:'A:b2'},feminine,seed:42,era:'modern'})
      const key='fit test '+color+role+Number(feminine)
      const suit=()=>garment(f,key,'torso',m=>modernTailor(m,f,skin))
      const mesh=suit(),g=mesh.geometry
      assert.equal(g,suit().geometry)
      assert.equal(g.groups.length,0)
      for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
      const {position,weave}=g.attributes
      assert.equal(weave.itemSize,2)
      assert.equal(weave.count,position.count)
      const finish=Array.from({length:weave.count},(_,i)=>weave.getX(i))
      assert.ok(finish.includes(0)&&finish.includes(1))
      const bounds=new Box3().setFromObject(mesh,true)
      assert.ok(bounds.min.y>.14&&bounds.min.y<.15)
      assert.ok(bounds.max.z<.225&&bounds.min.z>-.17)
      assert.ok(bounds.max.x<f.reach+.021&&bounds.min.x> -f.reach-.021)
      total+=g.index!.count*counts[role]/3
    }
    assert.ok(total<=57480,'opening torso triangle count '+total)
  }
})

test('Both shoulder seams fit within .04 square of their arm pivots',()=>{
  for(const feminine of [true,false])for(const role of roles){
    const f=fitting({piece:{role,color:'b',id:'A:d1'},era:'modern',seed:3,feminine})
    const torso=garment(f,'fit test b'+role+Number(feminine),'torso',m=>modernTailor(m,f,skin))
    for(const side of [-1,1]){
      const anchor=new Vector3(side*f.reach,f.shoulder,0)
      const closest=new Vector3(),v=new Vector3()
      let min=Infinity
      const pos=torso.geometry.getAttribute('position')
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i)
        const d=v.distanceTo(anchor)
        if(d<min){min=d;closest.copy(v)}
      }
      assert.ok(min<.04,role+' shoulder gap at '+closest.toArray())
    }
  }
})
