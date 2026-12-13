import { inside, outline, overlap } from '../ru-angle/contact'
import { opposite } from '../choreography/motion'
import { setup, contact } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'
import type { Side } from '../choreography'

const folder='work/ru-payroll/.cache'
const open=!!process.env.OPEN
mkdirSync(folder,{recursive:true})
const marks=process.env.TIMES?.split(' ').map(Number)??Array.from({length:94},(_,i)=>(i+1)/100)
if(!process.env.TIMES){
  marks.push(.232,.361,.456,.536,.605,.648,.752,.795,.843)
  for(let i=413;i<864;i+=5)marks.push(i/1000)
}
type Style=(typeof styles)[number]
function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean) {
  const fixture=setup(style,side,seed,photo,far,!open)
  const {pose,lead,partner,props,crowd,dispose}=fixture
  const neighbours=new Set([...outline(crowd).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const hits:Record<string,number[]>={}
  const count=(key:string,k:number,t:number,hit=false)=>{
    if(hit)(hits[key]??=[]).push(t)
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  for(const t of marks){
    pose(t)
    const a=outline(lead.root,lead,side),b=outline(partner.root,partner,opposite(side))
    const slip=outline(props.root,undefined,side,60,'slip')
    count('floor lead',-a.floor,t,a.floor<-.001)
    count('floor guest',-b.floor,t,b.floor<-.001)
    count('floor slip',-slip.floor,t,slip.floor<-.001)
    if(t>=.536&&t<=.843)count('grip',contact(fixture),t)
    if(photo){
      for(const face of [lead,partner]){
        for(const [tag,actor] of [['own',face.root],['other',face===lead?partner.root:lead.root],['slip',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002)count((face===lead?'lead':'guest')+' cameo '+tag,depth,t,true)
        }
      }
    }
    const parts=[...[...a.parts].map(([k,v])=>['lead'+k.slice(1),v] as const),
      ...[...b.parts].map(([k,v])=>['guest'+k.slice(1),v] as const),...slip.parts]
    parts.push(['crowd',neighbours])
    for(let i=0;i<parts.length-1;i++)for(let j=i+1;j<parts.length;j++){
      const [a,partA]=parts[i],[b,partB]=parts[j]
      if(a.split(' ')[0]===b.split(' ')[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if(a==='lead near'&&b==='slip')continue
      let k=overlap(partA,partB)
      if(k>2&&a.startsWith('guest')&&b.startsWith('guest')&&t>.65){
        const unit=60/partner.root.children[0].matrixWorld.getMaxScaleOnAxis()
        const fine=outline(partner.root,partner,opposite(side),unit)
        k=overlap(fine.parts.get('p'+a.slice(5))!,fine.parts.get('p'+b.slice(5))!)
      }
      if(k>2)count(a+'/'+b,k,t,true)
    }
  }
  dispose()
  return {style,side,seed,photo,far,max,hits}
}
studio(()=>{
  for(const style of styles){
    if(process.env.STYLE&&style!==process.env.STYLE)continue
    const checks:ReturnType<typeof inspect>[]=[]
    for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)
      for(const photo of [false,true])for(const far of [false,true])
        for(const seed of process.env.DENSE?[40,41,42,43,44,45,46,47]:[41])checks.push(inspect(style,side,seed,photo,far))
    const maxima:Record<string,number>={}
    for(const c of checks)for(const [k,v] of Object.entries(c.max))maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
    console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
    writeFileSync(folder+(open?'/open-':'/mesh-')+style+'.json',JSON.stringify(checks))
    if(maxima.grip>.01||checks.some(c=>Object.keys(c.hits).length))process.exitCode=1
  }
})
