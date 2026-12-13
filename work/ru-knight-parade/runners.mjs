import {Group,Matrix4,Vector3} from 'three'
import { PropFrame } from '../props/frame.ts'
import { skiPair } from './props.ts'
// The sole is the first strip in the runner. Sample each of its 18
// spans at three depths and transform it into the other runner's frame.
const frame=new PropFrame()

frame.s=1
const root=new Group()
const animate=skiPair(root)
const skis=['Runner 1','Runner -1'].map(n=>root.getObjectByName(n))
const runner=skis[0].geometry.attributes.position
const sections=Array.from({length:19},(_,i)=>new Vector3().fromBufferAttribute(runner,2*i))
const result={}
const v=new Vector3(),p=new Vector3(),q=new Vector3(),M=new Matrix4()
for(let i=241;i<682;i++){
  frame.t=i/1000
  animate(frame,null)
  if(!skis[0].visible)continue
  root.updateMatrixWorld(true)
  for(let k=0;k<2;k++){
    const ski=skis[k],other=skis[1-k]
    M.copy(other.matrix).invert().multiply(ski.matrix)
    const low=(key,n)=>{
      if(n<(result[key]?.[0]??1))result[key]=[n,i,k]
    }
    for(let j=1;j<sections.length;j++)for(let r=0;r<=10;r++){
      const h=sections[j-1].clone().lerp(sections[j],r/10)
      for(let x=-6;x<=6;x++)for(const y of [0,.02,.042]){
        v.set(x*h.x/6,h.y+y,h.z)
        p.copy(v).applyMatrix4(ski.matrix)
        low('plinth',Math.max(Math.sqrt(p.x*p.x+p.z*p.z)-.349,-p.y))
        q.copy(v).applyMatrix4(M)
        if(q.z<=sections[0].z||q.z>sections[18].z)continue
        const s=sections.findIndex(a=>a.z>=q.z)
        const a=sections[s-1],b=sections[s]
        const f=(q.z-a.z)/(b.z-a.z)
        const width=a.x+f*(b.x-a.x),base=a.y+f*(b.y-a.y)
        low('runners',Math.max(Math.abs(q.x)-width,base-q.y,q.y-base-.042))
      }
    }
  }
}
for(const [key,[distance,mark,side]] of Object.entries(result)){
  console.log(key,distance,mark/1000,side)
  if(distance<=0)throw Error('Intersecting surface '+key)
}
root.traverse(m=>{if(m.isMesh)m.geometry.dispose()})
