/** Board-space probes. The crossing pass compares vertex neighborhoods.
 * Project each glove into the stamp frame to measure grip and release. */
import {inside,outline,overlap} from '../ru-angle/contact'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup, palm, relativeHeight } from './studio'
import { studio, styles } from '../ru-door-knock/model'
import { peel, press } from './marks'
import { mkdirSync, writeFileSync } from 'node:fs'

const crowded=!process.env.OPEN
const marks=Array.from({length:89},(_,i)=>(i+1)/100)
marks.push(.368,.459,.50,.537,.605,.624,.664,.684,.735,.795)
for(let i=400;i<=680;i+=7)marks.push(i/1000)
if(process.env.FOCUS){
  const times=process.env.FOCUS.split(' ').map(Number)
  marks.splice(0,marks.length,...times)
}
mkdirSync('work/ru-timecard/.cache',{recursive:true})
type Style=(typeof styles)[number]

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean){
  const {pose,rook,pawn,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded)

  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    const lead=outline(rook.root,rook,side),partner=outline(pawn.root,pawn,opposite(side)),prop=outline(props.root,undefined,side,60,'stamp')
    count('floor',-Math.min(lead.floor,partner.floor,prop.floor),t)
    count('prop top',prop.ceiling,t)
    count('prop low',-prop.floor,t)
    const seal=props.root.getObjectByName('Clocking stamp')
    if(seal?.visible && t>.178&&t<.69){
      count('grip',palm(rook,side,seal),t)
      const h=relativeHeight(pawn.head,seal)
      if(t>=press&&t<=peel)count('contact error',Math.abs(h),t)
      if(t<press||t>peel)count('top piercing',h,t)
    }
    if(photo){
      for(const face of [rook,pawn]){
        for(const [tag,actor] of [['own',face.root],['other',face===rook?pawn.root:rook.root],['stamp',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=face.piece.role+' cameo '+tag
            count(label,depth,t)
            ;(hits[label]??=[]).push(+t.toFixed(2))
          }
        }
      }
    }
    const pair=[...lead.parts,...partner.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.slice(0,2)===b.slice(0,2)&&(a.endsWith('body')||b.endsWith('body')))continue
      if(b==='stamp'&&(a==='r near'||a==='p head'&&t>.427))continue
      let k=overlap(partA,partB)
      if(k>2&&a[0]===b[0]&&a[1]===' '){
        // The pawn shrinks to a pinprick as he staggers away.
        // Resolve a possible self-contact at the size of the actor.
        const mover=a.startsWith('r ')
        const actor=mover?rook:pawn
        const size=actor.root.children[0].matrixWorld.getMaxScaleOnAxis()
        if(size<.5){
          const fine=outline(actor.root,actor,mover?side:opposite(side),60/size)
          k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
        }
      }
      if(k>2){
        count(a+'/'+b,k,t)
        ;(hits[a+'/'+b]??=[]).push(t)
      }
    }
  }
  dispose()
  return {style,side,seed,photo,far,crowded,max,hits}
}

studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&style!==process.env.STYLE)continue
  const checks:ReturnType<typeof inspect>[]=[]
  const seeds=process.env.DENSE?[41,42,43,44]:[41]
  for(const side of [-1,1] as const)for(const photo of [false,true])for(const far of [false,true])for(const seed of seeds){
    checks.push(inspect(style,side,seed,photo,far))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  const prefix=(crowded?'':'open-')
  writeFileSync('work/ru-timecard/.cache/mesh-'+prefix+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.002||
     maxima['grip']>.046||maxima['contact error']>.01||maxima['top piercing']>.01)process.exitCode=1
 }
})
