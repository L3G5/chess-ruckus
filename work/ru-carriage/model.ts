import {Mesh,Vector3, type Object3D} from 'three'
import {Puppet} from '../../src/art/puppet'
import {Carved,type Figure} from '../../src/art/carved'
import {Player} from '../../src/art/player'
import {createPosition} from '../chess'
import {sampleMove,sampleVictim,type Pose,type MoveSpec} from '../choreography'

export const styles=['court','festival','medieval','modern'] as const
export const board=createPosition().board
type Style=(typeof styles)[number]
export function studio<T>(run:()=>T):T {
 const saved=Object.getOwnPropertyDescriptor(globalThis,'document')
 const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
 Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen}),createElementNS:()=>({addEventListener(){},removeEventListener(){}})}})
 try{return run()}finally{
   if(saved)Object.defineProperty(globalThis,'document',saved)
   else Reflect.deleteProperty(globalThis,'document')
 }
}

export function actor(style:Style,index:number,close=false):Figure{
 const piece=board[index]!
 return style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style,close)
}

export function models(style:Style,seed=43,side:-1|1=-1,crowded=false,tilt=.348,flip=false,photo=false) {
 const driver=actor(style,(flip?56:0)+(seed%2===1?1:6))
 const rider=actor(style,(flip?0:56)+3)
 const spec:MoveSpec={role:'n',captured:'q',distance:Math.sqrt(5),seed,cameraSide:side,style,crowded}
 if(photo) {
   spec.photo=true
   driver.setPhoto('local-fixture')
   rider.setPhoto('local-fixture')
 }
 const pose=(actor:Figure,p:Pose,back:boolean,t:number)=>{
  actor.pose(p,side*Math.PI/2,.63*tilt,(back?1:-1)*side*Math.PI/2,Math.min(1,Math.min(t,1-t)*6))
  const k=(back?-1:1)
  actor.root.position.set(k*p.side,p.lift,k*(p.forward||0)-(back?0:spec.distance*(1-p.advance)))
  actor.root.updateMatrixWorld(true)
 }
 function draw(t:number) {
   const a=sampleMove(spec,t),b=sampleVictim(spec,t)
   pose(driver,a,false,t)
   pose(rider,b,true,t)
   return [a,b]
 }
 return {driver,rider,spec,draw,dispose:()=>{driver.dispose();rider.dispose()}}
}

// Compare the silhouettes along the approach axis. Each cell stores the
// nearest surface of each mesh. Only cells shared in x and y count.
const size=219, height=462
const step=.007
const back=new Float32Array(size*height),front=new Float32Array(size*height)
const backID=new Int16Array(size*height),frontID=new Int16Array(size*height)
const xy=new Vector3()
let points=new Float32Array(1<<20)
function raster(mesh:Mesh,id:number,flipped:boolean) {
  const source=mesh.geometry.attributes.position
  const index=mesh.geometry.index
  const depth=flipped?back:front, tag=flipped?backID:frontID, sign=flipped?-1:1
  if(points.length<source.count*3)points=new Float32Array(source.count*3)
  for(let i=0;i<source.count;i++) {
    xy.fromBufferAttribute(source,i).applyMatrix4(mesh.matrixWorld)
    points[i*3]=xy.x/step+size/2
    points[i*3+1]=xy.y/step
    points[i*3+2]=xy.z*sign
  }
  const n=index?index.count:source.count
  for(let i=0;i<n;i+=3){
   const a=3*(index?index.getX(i):i),b=3*(index?index.getX(i+1):i+1),c=3*(index?index.getX(i+2):i+2)
   const x=points[a],y=points[a+1],z=points[a+2]
   const dx1=points[b]-x,dy1=points[b+1]-y,dx2=points[c]-x,dy2=points[c+1]-y
   const inv=1/(dx1*dy2-dx2*dy1)
   if(!Number.isFinite(inv))continue
   const loX=Math.max(0,Math.ceil(Math.min(x,points[b],points[c]))),hiX=Math.min(size-1,Math.max(x,points[b],points[c]))
   const loY=Math.max(0,Math.ceil(Math.min(y,points[b+1],points[c+1]))),hiY=Math.min(height-1,Math.max(y,points[b+1],points[c+1]))
   for(let j=loY;j<=hiY;j++)for(let k=loX;k<=hiX;k++){
    const u=((k-x)*dy2-(j-y)*dx2)*inv
    const v=((j-y)*dx1-(k-x)*dy1)*inv
    if(u<0||v<0||u+v>1)continue
    const d=z+u*(points[b+2]-z)+v*(points[c+2]-z)
    const ix=j*size+k
    if(d>depth[ix]){tag[ix]=id;depth[ix]=d}
   }
  }
}
export function bounds(root:Object3D,axis=1) {
 let lo=Infinity,hi=-Infinity
 root.traverseVisible(child=>{
   if(!(child instanceof Mesh))return
   const m=child.matrixWorld.elements
   const a=child.geometry.attributes.position.array
   for(let i=0;i<a.length;i+=3){
     const v=m[axis]*a[i]+m[axis+4]*a[i+1]+m[axis+8]*a[i+2]+m[axis+12]
     if(v<lo)lo=v
     if(v>hi)hi=v
   }
 })
 return [lo,hi]
}
export function gap(a:Object3D,b:Object3D,except?:Mesh) {
 front.fill(-Infinity)
 back.fill(-Infinity)
 let n=0,m=0
 a.traverseVisible(child=>{if(child instanceof Mesh&&child!==except)raster(child,n++,false)})
 b.traverseVisible(child=>{if(child instanceof Mesh)raster(child,m++,true)})
 let dist=Infinity,k=-1
 for(let i=0;i<front.length;i++){
   const d=-front[i]-back[i]
   if(d<dist){dist=d;k=i}
 }
 return {dist,x:((k%size)-size/2)*step,y:Math.floor(k/size)*step,first:frontID[k],second:backID[k]}
}
