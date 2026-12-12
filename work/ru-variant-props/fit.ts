/** Approximate side-view silhouette overlap. Empty space between disconnected
 * shapes may count as solid, so review flagged shots in the browser. */
import { Box3, Mesh, Vector3, type Object3D } from 'three'
import { specials } from '../ru-variants'
import { Cast,styles } from './rehearse'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { VariantProps } from './index'
mockCanvas()

const cast=new Cast(), props=new VariantProps(), a=new Vector3(), b=new Vector3(), c=new Vector3()
const samples=Number(process.env.STEPS||10), selected=process.argv.slice(2)
const halo=new Box3(),object=new Box3(),cell=.015
function slice(root:Object3D,box:Box3) {
  const h=Math.ceil((box.max.y-box.min.y)/cell)+1
  const d=Math.ceil((box.max.z-box.min.z)/cell)+1
  const low=new Float32Array(h*d).fill(Infinity),high=new Float32Array(h*d).fill(-Infinity)
  const iy=box.min.y,iz=box.min.z
  root.traverseVisible(o=>{
    if(!(o instanceof Mesh))return
    const pos=o.geometry.attributes.position,index=o.geometry.index
    for(let i=0;i<index.count;i+=3){
      a.fromBufferAttribute(pos,index.array[i]).applyMatrix4(o.matrixWorld)
      b.fromBufferAttribute(pos,index.array[i+1]).applyMatrix4(o.matrixWorld)
      c.fromBufferAttribute(pos,index.array[i+2]).applyMatrix4(o.matrixWorld)
      const minY=Math.max(0, Math.ceil((Math.min(a.y,b.y,c.y)-iy)/cell))
      const maxY=Math.min(h-1,Math.floor((Math.max(a.y,b.y,c.y)-iy)/cell))
      if(minY>maxY)continue
      const minZ=Math.max(0, Math.ceil((Math.min(a.z,b.z,c.z)-iz)/cell))
      const maxZ=Math.min(d-1,Math.floor((Math.max(a.z,b.z,c.z)-iz)/cell))
      if(minZ>maxZ)continue
      b.sub(a);c.sub(a)
      const det=b.y*c.z-c.y*b.z
      if(Math.abs(det)<1e-9)continue
      for(let j=minY;j<=maxY;j++)for(let k=minZ;k<=maxZ;k++){
        const y=iy+j*cell-a.y,z=iz+k*cell-a.z
        const u=(y*c.z-z*c.y)/det,v=(z*b.y-y*b.z)/det
        if(u<0||v<0||u+v>1)continue
        const x=a.x+u*b.x+v*c.x
        const id=j*d+k
        low[id]=Math.min(low[id],x)
        high[id]=Math.max(high[id],x)
      }
    }
  })
  return {low,high}
}
let frames=0,flags=0
for(const scene of specials){
  if(selected.length&& !selected.includes(scene.id))continue
  const worst=[0,0],times=['','']
  for(const style of styles)for(const seed of [42,43]){
    for(let i=0;i<=scene.lines.length*samples;i++){
      const t=i/samples
      const take=cast.take(scene,t,style,seed)
      props.update(scene.id,take.line,take.t,take.cast,take.poses,style)
      props.root.updateMatrixWorld(true)
      if(!props.root.children.some(o=>o.visible))continue
      frames++
      for(const idx of [0,1]){
        const head=take.cast[idx].head
        halo.setFromObject(head,true)
        props.root.traverseVisible(o=>{
          if(!(o instanceof Mesh))return
          // Ignore the whiskers on their wearer and dust touching the very
          // face it should land on. Check both crowns in headwear-check.ts.
          if(idx===0&&scene.id==='house-standard')return
          if(idx===1&&(scene.id==='postcard-pawn'||scene.id==='postcard-knight'))return
          if(scene.id==='house-long'&&o.name==='Road dust')return
          object.setFromObject(o,true)
          if(!object.intersectsBox(halo))return
          object.intersect(halo)
          const prop=slice(o,object),actor=slice(head,object)
          let sum=0
          for(let j=0;j<prop.low.length;j++){
            const dx=Math.min(prop.high[j],actor.high[j])-Math.max(prop.low[j],actor.low[j])
            if(dx>0)sum+=dx
          }
          if(sum>worst[idx]){
            worst[idx]=sum
            times[idx]=[style,seed,t.toFixed(3),o.name||o.parent?.name].join(' ')
          }
        })
      }
    }
  }
  for(const i of [0,1])if(worst[i]>.001){
    flags++
    console.log(scene.id,i,(1000000*worst[i]*cell*cell).toFixed(2),times[i])
  }
}
console.log(frames,'poses,',flags,'possible contacts, grid',cell)
cast.dispose()
props.dispose()
