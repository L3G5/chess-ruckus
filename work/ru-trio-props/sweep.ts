import { Mesh, Vector3 } from 'three'
import { trios } from '../ru-trios'
import { Cast,styles } from './rehearse'
import { mockCanvas } from '../ru-sketch-props/rehearse'
import { TrioProps } from './index'
mockCanvas()

const group=new Cast()
const props=new TrioProps()
const pivot=Number(process.env.PIVOT||.68)
const samples=Number(process.env.STEPS||36)
const selected=process.argv.slice(2)
const camera=7.8,cos=Math.cos(.348),sin=Math.sin(.348)
const a=new Vector3(),b=new Vector3(),c=new Vector3(),previous=new Map<number,Vector3>()
let frames=0,shows=0
class Peak {
  value=0
  at=''
  constructor(public min=false){
    if(min)this.value=Infinity
  }
  see(next:number,at:string){
    if(this.min?next<this.value:next>this.value){this.value=next;this.at=at}
  }
  num(){
    return this.value.toFixed(4).padStart(7)
  }
}
console.log('scene                   floor   half-x  half-y   head0   head1   head2    step   faces   calls')
for(const scene of trios){
  if(selected.length&&!selected.includes(scene.id))continue
  const floor=new Peak(true),xMax=new Peak(),yMax=new Peak(),aGap=new Peak(true),bGap=new Peak(true),cGap=new Peak(true)
  const step=new Peak(),faces=new Peak(),calls=new Peak()
  let active=false
  for(const style of styles)for(const seed of [42,43]){
    previous.clear()
    for(let i=0;i<=scene.lines.length*samples;i++){
      const t=i/samples
      const trio=group.take(scene,t,style,seed)
      props.update(scene.id,trio.line,trio.t,trio.cast,trio.poses,style)
      props.root.updateMatrixWorld(true)
      a.setFromMatrixPosition(trio.cast[0].head.matrixWorld)
      b.setFromMatrixPosition(trio.cast[1].head.matrixWorld)
      c.setFromMatrixPosition(trio.cast[2].head.matrixWorld)
      const where=[style,seed,t.toFixed(3)].join(' ')
      const seen=new Set<number>()
      let draw=0,triangles=0
      props.root.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const e=o.matrixWorld.elements
        if(!e.every(Number.isFinite))throw Error('Invalid transform '+scene.id+' '+where)
        seen.add(o.id)
        let low=Infinity,wide=0,high=0,dA=Infinity,dB=Infinity,dC=Infinity
        const data=o.geometry.attributes.position.array
        for(let j=0;j<data.length;j+=3){
          const v=data[j],w=data[j+1],u=data[j+2]
          const x=e[0]*v+e[4]*w+e[8]*u+e[12]
          const y=e[1]*v+e[5]*w+e[9]*u+e[13]
          const z=e[2]*v+e[6]*w+e[10]*u+e[14]
          const depth=cos*z+(y-pivot)*sin
          const mag=camera/(camera-depth)
          low=Math.min(low,y)
          wide=Math.max(wide,Math.abs(x)*mag)
          high=Math.max(high,Math.abs(cos*(y-pivot)-sin*z)*mag)
          const ax=x-a.x,ay=y-a.y,az=z-a.z
          const bx=x-b.x,by=y-b.y,bz=z-b.z
          const cx=x-c.x,cy=y-c.y,cz=z-c.z
          dC=Math.min(dC,cx*cx+cy*cy+cz*cz)
          dA=Math.min(dA,ax*ax+ay*ay+az*az)
          dB=Math.min(dB,bx*bx+by*by+bz*bz)
        }
        if(![low,wide,high,dA,dB,dC].every(Number.isFinite))throw Error('Invalid position '+scene.id+' '+where)
        floor.see(low,where);xMax.see(wide,where);yMax.see(high,where)
        aGap.see(Math.sqrt(dA),where);bGap.see(Math.sqrt(dB),where);cGap.see(Math.sqrt(dC),where)
        const center=o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld)
        const p=previous.get(o.id)
        if(p)step.see(p.distanceTo(center),where)
        previous.set(o.id,center)
        draw++
        triangles+=o.geometry.index.count/3
      })
      for(const id of previous.keys())if(!seen.has(id))previous.delete(id)
      faces.see(triangles,where);calls.see(draw,where)
      if(draw){active=true;frames++}
    }
  }
  if(!active)continue
  ++shows
  console.log(scene.id.padEnd(22),...[floor,xMax,yMax,aGap,bGap,cGap,step].map(p=>p.num()),String(faces.value).padStart(7),String(calls.value).padStart(6))
  const checks=[floor.value<-.0001,xMax.value>1.99,yMax.value>1.025,aGap.value<.158,bGap.value<.158,cGap.value<.158,step.value>4.9/samples]
  for(const [i,p] of [floor,xMax,yMax,aGap,bGap,cGap,step].entries())if(checks[i])console.log('  ',['floor','width','height','head0','head1','head2','jump'][i],p.at)
}
props.dispose()
group.dispose()
console.log(shows,'scenes',frames,'frames with objects')
