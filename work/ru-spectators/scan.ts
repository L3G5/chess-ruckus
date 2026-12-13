import { Mesh } from 'three'
import { type Stage } from '../../src/art/stage'
import { restPose, type Role } from '../choreography/model'
import { sampleIdle } from '../choreography/reactions'
import { createPosition } from '../chess/fen'
import { player } from '../ru-acting/cast'
import { spectatorPose } from './index'

const roles = ['p','n','b','r','q','k'] as const
const count=48
const directions=Array.from({length:count},(_,i)=>{
  const a=i*Math.PI*2/count
  return [Math.sin(a),Math.cos(a)]
})
const thickness=.05
const core=.325*.325
const makeBand=()=>new Float64Array(count).fill(Math.sqrt(core))
let vertices=new Float64Array()

class Envelope {
  max=new Float64Array(count).fill(.29)
  bands=new Map<number,Float64Array>()
  reach=0
  floor=1
  gap=0
  minLean=1
  maxLean=0
  minDuck=1
  maxDuck=0

  add(x:number,z:number) {
    const r=x*x+z*z
    this.reach=Math.max(this.reach,r)
    if(r<=.29*.29)return
    for(let k=0;k<count;k++){
      const d=directions[k]
      this.max[k]=Math.max(this.max[k],x*d[0]+z*d[1])
    }
  }

  sample(slice:number,x:number,z:number) {
    let a=this.bands.get(slice)
    if(!a)this.bands.set(slice,a=makeBand())
    for(let i=0;i<count;i++)a[i]=Math.max(a[i],directions[i][0]*x+directions[i][1]*z)
  }

  /** Horizontal cuts through each mesh edge bound the parts of a triangle
   * inside each slab. Combine the extrema with the actual vertex positions. */
  cuts(mesh:Mesh) {
    const idx=mesh.geometry.index?.array
    const length=idx?.length??mesh.geometry.attributes.position.count
    for(let j=0;j<length;j++){
      const k=j%3===2?j-2:j+1
      let a=(idx?idx[j]:j)*3,b=(idx?idx[k]:k)*3
      if(vertices[a+1]>vertices[b+1])[a,b]=[b,a]
      const x=vertices[a],y=vertices[a+1],z=vertices[a+2]
      const X=vertices[b],Y=vertices[b+1],Z=vertices[b+2]
      if(y===Y||x*x+z*z<=core&&X*X+Z*Z<=core)continue
      for(let h=Math.ceil(y);h<=Y;h++){
        const w=(h-y)/(Y-y),u=x+w*(X-x),v=z+w*(Z-z)
        this.sample(h-1,u,v)
        this.sample(h,u,v)
      }
    }
  }

  compare(rest:Envelope) {
    const widths=Array(count).fill(0)
    for(const [h,a] of this.bands){
      const b=rest.bands.get(h)??makeBand()
      for(let i=0;i<count;i++){
        const sum=a[i]+b[(i+count/2)%count]
        widths[i]=Math.max(widths[i],sum/Math.cos(Math.PI/count))
      }
    }
    return {
      width:Math.max(...widths),
      angles:widths.flatMap((v,i)=>v>=1?[i*360/count]:[])
    }
  }

  report(near:Envelope) {
    const across=Array.from(this.max,(m,i)=>(m+near.max[(i+count/2)%count])/Math.cos(Math.PI/count))
    return {
      radius:Math.sqrt(this.reach),
      floor:this.floor,
      gap:this.gap,
      minLean:this.minLean,
      maxLean:this.maxLean,
      minDuck:this.minDuck,
      maxDuck:this.maxDuck,
      width:Math.max(...across),
      riskAngles:across.flatMap((w,i)=>w>=1?[360*i/count]:[])
    }
  }
}

/** Bound horizontal overlap of a single spectator against a stationary
 * neighbor. The full silhouette is deliberately conservative, including
 * every height, both colors, different look-up angles and both directions. */
export function scan(stage:Stage,photo?:string,full=false) {
  stage.sync({board:Array(64).fill(null)},new Map())
  const idle=new Map<Role,Envelope>()
  const active=new Map<Role,Envelope>()
  let poses=0
  const times=full?[-.1,-1.7,-5.2,-10,-18,-27,0,.08,.12,.15,.165,.19,.22,.25,.31,.35,.418,.5,.59,.62,.68,.73,.753,.779,.802,.84,.88]:
    [0,.12,.15,.19,.22,.25,.31,.35,.418,.59,.62,.68,.753,.802,.84]
  const style=stage.style
  const cast=['A','B'].flatMap(id=>createPosition('bughouse',518,id).board.filter(p=>p!==null))
  const sights=full?[[.60,.22],[.60,.38],[.72,.54],[.84,.62],[.96,.765]]:
    [[.425,.16],[.51,.32],[.65,.46],[.84,.712]]
  for(const role of roles) {
    const result=new Envelope()
    const rest=new Envelope()
    active.set(role,result)
    idle.set(role,rest)
    const people=full?cast.filter(p=>p.role===role):[player(role,true),player(role,false)]
    for(const piece of people) {
      const {model}=stage.put(piece,27,new Map())
      for(const url of (photo?[undefined,photo]:[undefined])){
        model.setPhoto(url)
        for(const side of [-1,1] as const)for(const [elevation,look] of sights){
          let top=0,start=0
          for(const t of times){
            const data=t>0?result:rest
            const p=t>0?spectatorPose(role,style,t,side,model.seed,model.restYaw)
              :t<0?sampleIdle(role,model.seed,-t):restPose()
            model.pose(p,0,look)
            model.root.position.set(0,p.lift,0)
            model.root.updateMatrixWorld(true)
            const cos=Math.cos(elevation),sin=Math.sin(elevation)
            let vMax=-Infinity,floor=Infinity
            model.root.traverseVisible(obj=>{
              if(!(obj instanceof Mesh))return
              const a=obj.geometry.attributes.position.array
              if(vertices.length<a.length)vertices=new Float64Array(a.length)
              const m=obj.matrixWorld.elements
              let outer=false
              for(let i=0;i<a.length;i+=3){
                const u=a[i],v=a[i+1],w=a[i+2]
                const x=m[0]*u+m[4]*v+m[8]*w+m[12]
                const y=m[1]*u+m[5]*v+m[9]*w+m[13]
                const z=m[2]*u+m[6]*v+m[10]*w+m[14]
                const h=cos*y-sin*z
                vMax=Math.max(vMax,h)
                floor=Math.min(floor,y)
                data.add(x,z)
                if(style==='festival'){
                  vertices[i]=x
                  vertices[i+1]=y/thickness
                  vertices[i+2]=z
                  if(x*x+z*z>core){
                    outer=true
                    data.sample(Math.floor(y/thickness),x,z)
                  }
                }
              }
              if(outer)data.cuts(obj)
            })
            data.floor=Math.min(data.floor,floor)
            data.gap=Math.max(data.gap,floor)
            if(!t){
              top=vMax
              start=model.head.matrixWorld.elements[12]
            }
            if(t>=.25&&t<=.62) {
              const x=side*(model.head.matrixWorld.elements[12]-start)
              result.minLean=Math.min(result.minLean,x)
              result.maxLean=Math.max(result.maxLean,x)
              result.minDuck=Math.min(result.minDuck,top-vMax)
              result.maxDuck=Math.max(result.maxDuck,top-vMax)
            }
            poses++
          }
        }
      }
    }
  }
  const rest=new Envelope()
  for(const item of idle.values()){
    rest.reach=Math.max(rest.reach,item.reach)
    for(let i=0;i<count;i++)rest.max[i]=Math.max(rest.max[i],item.max[i])
  }
  const data=Object.fromEntries([...active].map(([role,it])=>[role,it.report(rest)]))
  const pairs:Record<string,string>={}
  if(style==='festival')for(const [actor,a] of active)for(const [other,b] of idle) {
    const {width,angles}=a.compare(b)
    if(width>=1)pairs[actor+'/'+other]=width.toFixed(4)+' at '+angles.join(' ')
  }
  return {style,poses,restRadius:Math.sqrt(rest.reach),restWidth:rest.report(rest).width,data,pairs}
}
