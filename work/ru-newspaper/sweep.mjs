import { mockCanvas } from '../ru-sketch-props/rehearse.ts'
import { Cast,styles } from '../ru-variant-props/rehearse.ts'
import { VariantProps } from '../ru-variant-props/index.ts'
import { specials } from '../ru-variants/index.ts'
import { measure } from './measure.mjs'
import { Box3, Vector3 } from 'three'
mockCanvas()
const actors=new Cast(),props=new VariantProps(),scene=specials.find(s=>s.id==='postcard-bishop')
const steps=Number(process.env.STEPS||100)
const ca=new Box3(),cb=new Box3(),a=new Vector3(),b=new Vector3(),c=new Vector3()
const cell=.005
// Compare the front and back of both hands at the same points on the
// screen plane. Adjacent hands often share the coarser acting grid.
function depth(m,box){
  const nx=Math.ceil((box.max.x-box.min.x)/cell)+1,ny=Math.ceil((box.max.y-box.min.y)/cell)+1
  const min=new Float32Array(nx*ny).fill(Infinity),max=new Float32Array(nx*ny).fill(-Infinity)
  const data=m.geometry.attributes.position,index=m.geometry.index.array
  for(let i=0;i<index.length;i+=3){
    a.fromBufferAttribute(data,index[i]).applyMatrix4(m.matrixWorld)
    b.fromBufferAttribute(data,index[i+1]).applyMatrix4(m.matrixWorld)
    c.fromBufferAttribute(data,index[i+2]).applyMatrix4(m.matrixWorld)
    const x1=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-box.min.x)/cell)),x2=Math.min(nx-1,Math.floor((Math.max(a.x,b.x,c.x)-box.min.x)/cell))
    const y1=Math.max(0,Math.ceil((Math.min(a.y,b.y,c.y)-box.min.y)/cell)),y2=Math.min(ny-1,Math.floor((Math.max(a.y,b.y,c.y)-box.min.y)/cell))
    if(x1>x2||y1>y2)continue
    b.sub(a);c.sub(a)
    const det=b.x*c.y-b.y*c.x
    if(Math.abs(det)<1e-9)continue
    for(let j=x1;j<=x2;j++)for(let k=y1;k<=y2;k++){
      const x=box.min.x+cell*j-a.x,y=box.min.y+cell*k-a.y
      const u=(x*c.y-y*c.x)/det,v=(b.x*y-b.y*x)/det
      if(u<0||v<0||u+v>1)continue
      const z=a.z+u*b.z+v*c.z
      const id=j*ny+k
      min[id]=Math.min(min[id],z);max[id]=Math.max(max[id],z)
    }
  }
  return {min,max}
}
for(const style of styles)for(const seed of [42,43,44,45,46,47,48,49]){
  const {frame,result}=measure()
  let gap=Infinity,worst
  for(let n=0;n<=steps*6;n++){
    const time=n/steps
    const {line,t,cast,poses}=actors.take(scene,time,style,seed)
    props.update(scene.id,line,t,cast,poses,style)
    frame(time,...cast,props.root)
    if(time<4||time>5)continue
    const grip=cast[0].handAnchor(1),king=cast[1].handAnchor(-1)
    ca.setFromObject(grip,true)
    cb.setFromObject(king,true)
    ca.max.z=cb.max.z=1
    ca.min.z=cb.min.z=-1
    if(!ca.intersectsBox(cb))continue
    ca.intersect(cb)
    const A=depth(grip,ca),B=depth(king,ca)
    let dist=Infinity
    for(let j=0;j<A.max.length;j++)dist=Math.min(dist,Math.max(B.min[j]-A.max[j],A.min[j]-B.max[j]))
    if(dist<gap){gap=dist;worst=time}
  }
  const summary=result()
  if(Object.keys(summary.problems).length||gap<=0)process.exitCode=1
  console.log(style,seed,JSON.stringify({...summary,gap:+gap.toFixed(5),at:worst}))
}
actors.dispose()
props.dispose()
