/** Board-space probes. The crossing pass compares vertex neighborhoods.
 * Project each glove into the rule frame to measure grip and release. */
import {inside,outline,overlap} from '../ru-angle/contact'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup, clearance } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { catchAt } from './marks'
import { mkdirSync, writeFileSync } from 'node:fs'

const crowded=!process.env.OPEN
const marks=Array.from({length:89},(_,i)=>(i+1)/100)
marks.push(.278,.388,.475,.516,.555,.573,.604,.625,.656,.706,.748,.795)
for(const tick of [410,550,640])for(let i=3;i<70;i+=5)marks.push((tick+i)/1000)
if(process.env.FOCUS){
  const times=process.env.FOCUS.split(' ').map(Number)
  marks.splice(0,marks.length,...times)
}
mkdirSync('work/ru-folding-rule/.cache',{recursive:true})
type Style=(typeof styles)[number]

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean){
  const {pose,rook,knight,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded)

  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    const lead=outline(rook.root,rook,side),partner=outline(knight.root,knight,opposite(side)),prop=outline(props.root)
    count('floor',-Math.min(lead.floor,partner.floor,prop.floor),t)
    count('prop top',prop.ceiling,t)
    count('prop low',-prop.floor,t)
    const rule=props.root.getObjectByName('Folding rule')!
    if(rule.visible){
      for(const [actor,hand,target] of [[rook,side,rule],[knight,opposite(side),rule.getObjectByName('Short leaf')!]] as const){
        const guest=actor===knight
        if(guest?t>=catchAt&&t<=.573:t>=.17&&t<=.748){
          const {min,slip}=clearance(actor.handAnchor(hand),target,guest)
          count(guest?'tip grip':'handle grip',min,t)
          count(guest?'tip slip':'handle slip',slip,t)
        }
      }
    }
    if(photo){
      for(const face of [rook,knight]){
        for(const [tag,actor] of [['own',face.root],['other',face===rook?knight.root:rook.root],['rule',props.root]] as const){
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
      if(b==='rule'&&(a==='r near'||(a==='n near'&&t>.301&&t<.616)))continue
      let k=overlap(partA,partB)
      if(k>2&&a[0]===b[0]&&a[1]===' '){
        // The knight shrinks to a pinprick as he staggers away.
        // Resolve a possible self-contact at the size of the actor.
        const mover=a.startsWith('r ')
        const actor=mover?rook:knight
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
  writeFileSync('work/ru-folding-rule/.cache/mesh-'+prefix+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.002||
     maxima['tip grip']>.004||maxima['handle grip']>.004||maxima['tip slip']>.001||maxima['handle slip']>.001)process.exitCode=1
 }
})
