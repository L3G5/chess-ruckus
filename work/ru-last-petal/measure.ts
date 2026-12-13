import { mkdirSync, writeFileSync } from 'node:fs'
import { setup } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { inside, outline, overlap } from '../ru-angle/contact'
import { opposite } from '../choreography/motion'
import type { Side } from '../choreography'

const focus=process.env.FOCUS?.split(' ').map(Number)
const marks=focus??[...new Set([...Array.from({length:93},(_,i)=>(i+1)/100),.185,.432,.522,.596,.682,.71,.864])].sort()
mkdirSync('work/ru-last-petal/.cache',{recursive:true})
type Style=(typeof styles)[number]

function inspect(style:Style,side:Side,seed:number,photo:boolean,diagonal:boolean,crowded:boolean){
  const {pose,queen,pawn,props,crowd:group,dispose}=setup(style,side,seed,photo,diagonal,crowded)
  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const hits:Record<string,number[]>={}
  const record=(key:string,k:number,t:number)=>{
    if(k>(max[key]?.[0]??-Infinity))max[key]=[+k.toFixed(4),t]
    ;(hits[key]??=[]).push(t)
  }
  for(const t of marks){
    pose(t)
    const a=outline(queen.root,queen,side),b=outline(pawn.root,pawn,opposite(side))
    const pairs=[...a.parts,...b.parts] as [string,Set<number>][]
    const tag=(name:string)=>{
      const m=props.root.getObjectByName(name)
      if(!m?.visible)return
      const prop=outline(m,undefined,-1,60,name)
      pairs.push(...prop.parts)
      if(prop.floor<-.001)record(name+' floor',-prop.floor,t)
    }
    tag('Three roses')
    tag('Whole petal')
    pairs.push(['crowd',crowd])
    if(a.floor<-.001)record('q floor',-a.floor,t)
    if(b.floor<-.001)record('p floor',-b.floor,t)
    if(photo)for(const face of [queen,pawn]){
      const other=face===queen?pawn:queen
      for(const [tag,actor] of [['own',face.root],['prop',props.root],['other',other.root]] as const){
        const depth=inside(face,actor,tag==='own')
        if(depth>.002)record(face.piece.role+' photo/'+tag,depth,t)
      }
    }
    for(let i=0;i<pairs.length-1;i++)for(let j=i+1;j<pairs.length;j++){
      const [a,A]=pairs[i],[b,B]=pairs[j]
      if(a[0]===b[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if(a==='q near'&&b==='Three roses'||a==='Three roses'&&b==='Whole petal')continue
      let k=overlap(A,B)
      if(k>2&&a.startsWith('p ')&&b.startsWith('p ')&&t>.62){
        const unit=60/pawn.root.children[0].matrixWorld.getMaxScaleOnAxis()
        const fine=outline(pawn.root,pawn,opposite(side),unit)
        k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
      }
      if(k>2)record(a+'/'+b,k,t)
    }
  }
  dispose()
  return {style,side,seed,photo,diagonal,crowded,max,hits}
}
studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&style!==process.env.STYLE)continue
  const checks:ReturnType<typeof inspect>[]=[]
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of [false,true])for(const diagonal of process.env.QUICK?[true]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,diagonal,!process.env.OPEN))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    if(process.env.LOG)console.log(style,c.photo?'photo':'plain',k,v,c.hits[k].join(' '))
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-last-petal/.cache/mesh-'+style+'.json',JSON.stringify(checks))
 }
})
