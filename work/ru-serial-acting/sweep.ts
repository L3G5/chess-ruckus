import { Mesh,Object3D,Vector3 } from 'three'
import { serials } from '../ru-serials'
import { Rehearsal,mockCanvas,moments,styles } from './rehearse'

mockCanvas()
const stage=new Rehearsal()
const samples=Number(process.env.STEPS??32)
const tilts=(process.env.TILTS||'.348,1.19').split(',').map(Number)
const center=Number(process.env.PIVOT??.77),d=7.8
const full=!!process.env.FULL
const selected=process.argv.slice(2)
const previous=new Map<number,Vector3>()
const tip=new Vector3()
let frames=0
class Peak{
  value:number
  at=''
  constructor(public min=false){this.value=min?Infinity:-Infinity}
  check(value:number,at:string){
    if(this.min?value<this.value:value>this.value){this.value=value;this.at=at}
  }
  num(){return this.value.toFixed(4).padStart(7)}
}
console.log('name     floor    radius  x-proj  y-proj   min-y   max-y    dx     faces calls')
for(const scene of serials){
  const {id,role}=scene
  if(selected.length&&!selected.includes(id))continue
  const floor=new Peak(true),radius=new Peak(),top=new Peak(),low=new Peak(true),high=new Peak()
  const dx=new Peak(),xMax=new Peak(),faces=new Peak(),calls=new Peak()
  for(const moment of moments(role))for(const style of styles)for(const seed of [42,43])for(const tilt of tilts){
    const sine=Math.sin(tilt),cos=Math.cos(tilt)
    previous.clear()
    for(let i=0;i<=samples;i++){
      const t=i/samples, {actor}=stage.frame(id,moment,t,style,seed,tilt)
      const where=[moment,style,seed,t.toFixed(4),tilt].join(' ')
      const seen=new Set<number>()
      let draws=0,triangles=0
      const visit=(o:Object3D)=>{
        if(!(o instanceof Mesh))return
        const e=o.matrixWorld.elements
        if(!e.every(Number.isFinite))throw Error(id+' transform '+where)
        const data=o.geometry.attributes.position.array
        let y0=Infinity,y1=-Infinity,r2=0,halfX=0,halfY=0
        for(let j=0;j<data.length;j+=3){
          const a=data[j],b=data[j+1],c=data[j+2]
          const x=e[0]*a+e[4]*b+e[8]*c+e[12]
          const y=e[1]*a+e[5]*b+e[9]*c+e[13]
          const z=e[2]*a+e[6]*b+e[10]*c+e[14]
          y0=Math.min(y0,y);y1=Math.max(y1,y)
          r2=Math.max(r2,x*x+z*z)
          const mag=d/(d-z*cos-(y-center)*sine)
          halfX=Math.max(halfX,Math.abs(x)*mag)
          halfY=Math.max(halfY,Math.abs((y-center)*cos-z*sine)*mag)
        }
        if(!Number.isFinite(y0+y1+r2+halfX+halfY))throw Error(id+' vertex '+where)
        if(business){
          floor.check(y0,where)
          draws++;triangles+=o.geometry.index.count/3
          tip.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld)
          const old=previous.get(o.id)
          if(old)dx.check(tip.distanceTo(old),where)
          previous.set(o.id,tip.clone())
          seen.add(o.id)
        }
        radius.check(Math.sqrt(r2),where)
        if(tilt===tilts[0]){
          xMax.check(halfX,where)
          top.check(halfY,where)
          low.check(y0,where)
          high.check(y1,where)
        }
      }
      let business=true
      stage.props.root.traverseVisible(visit)
      if(full){business=false;actor.root.traverseVisible(visit)}
      for(const key of previous.keys())if(!seen.has(key))previous.delete(key)
      if(draws)frames++
      calls.check(draws,where)
      faces.check(triangles,where)
    }
  }
  console.log(id.padEnd(8),...[floor,radius,xMax,top,low,high,dx].map(p=>p.num()),String(faces.value).padStart(6),String(calls.value).padStart(4))
  for(const [j,peak] of [floor,radius,xMax,top,low,high,dx].entries()){
    const flag=[peak.value<-.0001,peak.value>.625,peak.value>.774,peak.value>.974,peak.value<-.006,peak.value>1.651,peak.value>6/samples]
    if(flag[j])console.log('  '+['low prop','radius','width','height','below','high','speed'][j],peak.at)
  }
}
console.log(frames,'visible prop frames')
stage.dispose()
