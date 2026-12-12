/** Approximate side-view silhouette overlap. Empty space between disconnected
 * shapes may count as solid, so review flagged shots in the browser. */
import { Box3, Mesh, Vector3, type Object3D } from 'three'
import { serials } from '../ru-serials'
import { Rehearsal,mockCanvas,styles,moments } from './rehearse'
mockCanvas()
const stage=new Rehearsal(),a=new Vector3(),b=new Vector3(),c=new Vector3()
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

for(const {id,role} of serials){
  if(selected.length&&!selected.includes(id))continue
  if(['disguise','barber','stork','tooth'].includes(id))continue
  const worst=new Map<string,{sum:number,at:string}>()
  for(const style of styles)for(const seed of [42,43])for(const tilt of [.348,1.123])for(const moment of moments(role)){
    for(let i=1;i<samples;i++){
      const t=i/samples
      const {actor}=stage.frame(id,moment,t,style,seed,tilt)
      const head=actor.head
      halo.setFromObject(head,true)
      stage.props.root.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        object.setFromObject(o,true)
        if(!object.intersectsBox(halo))return
        object.intersect(halo)
        const prop=slice(o,object),actor=slice(head,object)
        let sum=0
        for(let j=0;j<prop.low.length;j++){
          const dx=Math.min(prop.high[j],actor.high[j])-Math.max(prop.low[j],actor.low[j])
          if(dx>0)sum+=dx
        }
        const key=style+' '+(o.parent?.name??'')
        if(sum>(worst.get(key)?.sum??.0001)){
          worst.set(key,{sum,at:[moment,seed,t.toFixed(3),tilt].join(' ')})
        }
      })
    }
  }
  for(const [key,p] of worst)console.log(id,(1000000*p.sum*cell*cell).toFixed(2),p.at,key)
}
stage.dispose()
