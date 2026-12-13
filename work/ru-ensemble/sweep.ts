/** Conservatively measure every visible mesh on each actual rig. All actors face the
 * same heading for an ensemble, so a shared disc in heading space is valid even if
 * the board rotates. In particular, the horse's nose projects toward the audience. */
import { Mesh } from 'three'
import { Carved } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { player } from '../ru-acting/cast'
import { ensemblePose, ensembleTakes, type EnsembleKind } from './index'

const fake = { beginPath(){}, arc(){}, fill(){}, fillText(){}, fillRect(){} }
Object.assign(globalThis, { document: {
  createElement: () => ({ getContext: () => fake }),
  createElementNS: () => ({ addEventListener(){}, removeEventListener(){} })
} })
const styles = ['court','festival','medieval','modern'] as const
const roles = ['k','p','n','b','r','q'] as const
const kinds: EnsembleKind[] = ['check','alarm','mate','cheer']
const nums = (s: string) => s.split(',').map(Number)
const seeds = nums(process.env.SEEDS || '0,3')
const steps = Number(process.env.STEPS || 20)
// Model heads differ by .032 radians per square along the gaze direction.
// Group both limits into one envelope for adjacent ranks.
const looks = nums(process.env.LOOK || '.176,.48,.72,.90,1.044')
const gap=Number(process.env.GAP??.032)/2
const photos = Boolean(process.env.PHOTOS)
const filter = process.argv.slice(2)
const takes = ensembleTakes.map((s, take) => ({take,id:s.id})).filter(s=>!filter.length||filter.includes(s.id))
const facing = process.env.STYLES?.split(',')
const cast = process.env.ROLES
const limit = .5
// The Festival horse projects towards the viewer even at rest. Bound
// width in every direction with the support function, not twice the
// longest muzzle. For any two points, one of the sampled directions
// makes an angle <= PI / N with their difference vector. Divide by the
// corresponding cosine for an upper bound at arbitrary board angles.
const N=48
const X=Array.from({length:N},(_,i)=>Math.cos(2*Math.PI*i/N))
const Z=Array.from({length:N},(_,i)=>Math.sin(2*Math.PI*i/N))
class Footprint {
  readonly maxima=new Float64Array(N).fill(core)
  readonly actors:string[]=[]
  add(x:number,z:number,mark:()=>string) {
    for(let k=0;k<N;k++) {
      const v=X[k]*x+Z[k]*z
      if(v>this.maxima[k]) {
        this.maxima[k]=v
        this.actors[k]=mark()
      }
    }
  }
  diameter(){
    let d=0,where=''
    for(let k=0;k<N/2;k++){
      const v=(this.maxima[k]+this.maxima[k+N/2])/Math.cos(Math.PI/N)
      if(v>d){d=v;where=this.actors[k]+' <> '+this.actors[k+N/2]}
    }
    return {d,where}
  }
}
// Intersect mesh edges with horizontal planes. The extrema in each slab
// must be at original vertices or at these edge cuts. An inner cylinder
// replaces the body core and only enlarges the resulting envelope.
const size=.032, core=.403
class Silhouette {
  bands=new Map<number,Footprint>()
  add(k:number,x:number,z:number,stamp:()=>string){
    let b=this.bands.get(k)
    if(!b)this.bands.set(k,b=new Footprint())
    b.add(x,z,stamp)
  }
  cuts(m:Mesh,stamp:()=>string) {
    const e=m.matrixWorld.elements,v=m.geometry.attributes.position.array
    if(vertices.length<v.length)vertices=new Float64Array(v.length)
    for(let j=0;j<v.length;j+=3) {
      const u=v[j],w=v[j+1],h=v[j+2]
      const x=vertices[j]=e[0]*u+e[4]*w+e[8]*h+e[12]
      const y=vertices[j+1]=(e[1]*u+e[5]*w+e[9]*h+e[13])/size
      const z=vertices[j+2]=e[2]*u+e[6]*w+e[10]*h+e[14]
      if(x*x+z*z>core*core)this.add(Math.floor(y),x,z,stamp)
    }
    const indices=m.geometry.index?.array
    const total=indices?.length??v.length/3
    for(let i=0;i<total;i++){
      const j=i%3===2?i-2:i+1
      let a=(indices?indices[i]:i)*3,b=(indices?indices[j]:j)*3
      if(vertices[a+1]>vertices[b+1])[a,b]=[b,a]
      const x=vertices[a],z=vertices[a+2],x1=vertices[b],z1=vertices[b+2]
      if(x*x+z*z<core*core&&x1*x1+z1*z1<core*core)continue
      const y=vertices[a+1],y1=vertices[b+1]
      if(y1===y)continue
      for(let k=Math.ceil(y);k<=y1;k++){
        const t=(k-y)/(y1-y)
        const u=x+t*(x1-x),w=z+t*(z1-z)
        if(u*u+w*w<=core*core)continue
        this.add(k-1,u,w,stamp)
        this.add(k,u,w,stamp)
      }
    }
  }
  diameter(){
    const widths=Array.from(this.bands.values(),b=>b.diameter())
    return widths.sort((a,b)=>b.d-a.d)[0]??{d:2*core,where:'inside body'}
  }
}
let vertices=new Float64Array()
let frames=0, failures=0
for (const style of styles) {
  if (facing&&!facing.includes(style)) continue
  const footprints=new Map<string,Silhouette>()
  for (const role of roles) {
    if (cast&&!cast.includes(role)) continue
    let maxRad=0,minY=Infinity,wide='',low=''
    for (const white of [true,false]) {
      const piece=player(role,white,role==='p')
      const actor=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
      if (photos) actor.setPhoto('test')
      for (const {id,take} of takes) for (const kind of kinds) for (const seed of seeds) {
        for (let j=0;j<=steps;j++) {
          const t=j/steps
          const p=ensemblePose(kind,role,seed,t,take,style)
          actor.root.position.set(0,p.lift,0)
          const a=Math.min(1,t*6,(1-t)*6)
          for (const center of looks) for(const look of (style==='festival'&&gap?[center-gap,center+gap]:[center])) {
            let footprint:Silhouette|undefined
            if(style==='festival'){
              const key=[take,j,kind==='mate'||kind==='cheer',center].join('/')
              if(!footprints.has(key))footprints.set(key,new Silhouette)
              footprint=footprints.get(key)
            }
            actor.pose(p,0,look,0,a*a*(3-2*a))
            actor.root.updateMatrixWorld(true)
            frames++
            let index=0
            actor.root.traverseVisible(m=>{
              if (!(m instanceof Mesh))return
              index++
              const e=m.matrixWorld.elements,v=m.geometry.attributes.position.array
              const mark=()=>[id,kind,role,piece.color,seed,t.toFixed(3),look,'#'+index].join(' ')
              let d=0,y=Infinity
              for(let i=0;i<v.length;i+=3) {
                const u=v[i],w=v[i+1],h=v[i+2]
                const x=e[0]*u+e[4]*w+e[8]*h+e[12]
                const z=e[2]*u+e[6]*w+e[10]*h+e[14]
                const rr=x*x+z*z
                d=Math.max(d,rr)
                y=Math.min(y,e[1]*u+e[5]*w+e[9]*h+e[13])
              }
              if(footprint&&d>core*core)footprint.cuts(m,mark)
              if(!Number.isFinite(d+y))throw Error([style,role,id,kind,seed,j,look].join(' '))
              if(d>maxRad){maxRad=d;wide=mark()}
              if(y<minY){minY=y;low=mark()}
            })
          }
        }
      }
      actor.dispose()
    }
    maxRad=Math.sqrt(maxRad)
    if((style!=='festival'&&maxRad>limit)||minY<-.00001)failures++
    console.log(style.padEnd(8),role,maxRad.toFixed(5),wide.padEnd(39),minY.toFixed(6),minY<-.00001?low:'')
  }
  if(footprints.size) {
    const rest=new Map<string,number>()
    const samples=Array.from(footprints.entries(),([key,s])=>{
      const [,j,,look]=key.split('/')
      const {d,where}=s.diameter()
      if(+j===0)rest.set(look,Math.max(rest.get(look)??0,d))
      const t=Number(j)/steps, progress=Math.min(t,1-t)
      return {d,where,progress,look}
    })
    // The stock crown and muzzle can already overhang at rest. Reduce
    // that allowance to zero as the muzzle retracts. No extra overlap
    // during entry or exit, and no overhang at all during the scene.
    const bounds=samples.filter(s=>s.progress>=.07).sort((a,b)=>b.d-a.d)
    const violations=samples.filter(s=>{
      const u=Math.min(1,s.progress/.07)
      const restExcess=Math.max(0,rest.get(s.look)!-1)
      return s.d>1+restExcess*(1-u*u*(3-2*u))+1e-8
    })
    const lastOverhang=Math.max(0,...samples.map(s=>s.d>1?s.progress:0))
    failures+=violations.length
    console.log('Festival rest',Object.fromEntries(rest))
    console.log('Active width',bounds[0]?.d,'last possible overhang',lastOverhang,'violations',violations.length)
    for(const {d,where} of violations.slice(0,12))console.log(d.toFixed(6),where)
  }
}
console.log(frames,'frames,',failures,'outside bounds')
if(failures)process.exitCode=1
