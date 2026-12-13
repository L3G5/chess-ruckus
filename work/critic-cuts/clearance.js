import {Vector3} from 'three'
import {mirror} from '../choreography/motion.ts'
import {round} from './study.js'

// Sample the two actual open-hand meshes from the side, along the line
// between the pawns. A positive separation means air, a small negative
// value means contact. Exclude carved cuffs when judging the palm itself.
export function gap(st,seed,{lead,partner}){
  const p=st.actors.get(lead.id).model,q=st.actors.get(partner.id).model
  const a=p.handAnchor(mirror(seed)),b=q.handAnchor(-mirror(seed))
  const vec=()=>new Vector3()
  const axis=q.root.position.clone().sub(p.root.position)
  axis.y=0
  axis.normalize()
  const across=vec().set(axis.z,0,-axis.x)
  const center=a.getWorldPosition(vec()).lerp(b.getWorldPosition(vec()),.5)
  const w=65,h=98,px=.005
  function depths(mesh,sign){
    const c=mesh.geometry.attributes.position,index=mesh.geometry.index?.array
    const points=[]
    const d=new Float32Array(w*h)
    d.fill(-1)
    for(let i=0;i<c.count;i++){
      const v=vec().fromBufferAttribute(c,i).applyMatrix4(mesh.matrixWorld).sub(center)
      points.push({x:v.dot(across)/px+32,y:v.y/px+30,z:v.dot(axis)*sign})
    }
    const n=index?index.length:c.count
    for(let i=0;i<n;i+=3){
      const v=points[index?index[i]:i],u=points[index?index[i+1]:i+1],t=points[index?index[i+2]:i+2]
      const ex=u.x-v.x,ey=u.y-v.y,fx=t.x-v.x,fy=t.y-v.y
      const det=ex*fy-ey*fx
      if(!det)continue
      const l=Math.max(0,Math.ceil(Math.min(v.x,u.x,t.x))),r=Math.min(w-1,Math.floor(Math.max(v.x,u.x,t.x)))
      const low=Math.max(0,Math.ceil(Math.min(v.y,u.y,t.y))),high=Math.min(h-1,Math.floor(Math.max(v.y,u.y,t.y)))
      for(let y=low;y<=high;y++)for(let x=l;x<=r;x++){
        const A=((x-v.x)*fy-(y-v.y)*fx)/det,B=((y-v.y)*ex-(x-v.x)*ey)/det
        if(A<0||B<0||A+B>1)continue
        const z=v.z+A*(u.z-v.z)+B*(t.z-v.z)
        d[x+y*w]=Math.max(z,d[x+y*w])
      }
    }
    return d
  }
  const A=depths(a,1),B=depths(b,-1)
  let all=1,palm=1,fingers=1,area=0
  for(let i=0;i<w*h;i++){
    if(A[i]===-1||B[i]===-1)continue
    const dist=-A[i]-B[i]
    all=Math.min(all,dist)
    const y=(Math.floor(i/w)-30)*px
    if(y>=-.034&&y<=.064){
      palm=Math.min(palm,dist)
      if(dist<.003)area+=px*px
    }
    if(y>.064)fingers=Math.min(fingers,dist)
  }
  return {all:round(all),palm:round(palm),fingers:round(fingers),area:round(area,5)}
}
