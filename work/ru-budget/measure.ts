/** Board-space probes for the two performers and the surrounding cast. */
import { Mesh, Vector3, type Object3D } from 'three'
import { inside, overlap } from '../ru-angle/contact'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup } from './fixture'
import { reply } from './reply'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const marks=Array.from({length:95},(_,i)=>(i+1)/100)
marks.push(.163,.207,.251,.343,.382,.455,.481,.551,.596,.667,.795,.868,.939)
for(let i=108;i<941;i+=5)if(!marks.includes(i/1000))marks.push(i/1000)
for(let i=374;i<618;i+=3)if(!marks.includes(i/1000))marks.push(i/1000)
marks.sort((a,b)=>a-b)
if(process.env.FOCUS)marks.splice(0,marks.length,
  .091,.112,.123,.14,.163,.18,.207,.231,.24,.251,.261,.283,.302,.323,.343,.359,.37,.376,.382,
  .389,.396,.409,.418,.436,.455,.476,.481,.497,.512,.526,.535,.544,.551,.563,.576,.589,.596,.607,.615,
  .627,.646,.66,.667,.68,.692,.71,.722,.739,.748,.757,.768,.778,.795,.807,.821,.833,.848,.868,.879,.897,.912,.939)
if(process.env.FOCUS){
  for(const t of [.1,.118,.12,.15,.153,.183,.203,.243,.25,.328,.33,.333,.373,.408,.417,.423,.425,.429,
    .436,.49,.503,.521,.524,.527,.578,.581,.618,.63,.632,.783,.86,.95]){
    if(!marks.includes(t))marks.push(t)
  }
  marks.sort((a,b)=>a-b)
}
if(process.env.MARKS)marks.splice(0,marks.length,...process.env.MARKS.trim().split(/\s+/).map(Number))
mkdirSync('work/ru-budget/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1,name='lead',unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':m.name||m.parent?.name||'crowd'
    if(actor){
      if(m===actor.handAnchor(hand))label='near'
      if(m===actor.handAnchor(opposite(hand)))label='far'
      for(let q=m.parent;q;q=q.parent)if(q===actor.head)label='head'
      label=name+' '+label
    }
    if(!parts.has(label))parts.set(label,new Set())
    const bins=parts.get(label)!
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
      const x=Math.round(point.x*unit),y=Math.round(point.y*unit),z=Math.round(point.z*unit)
      bins.add(x+y*1024+z*1048576)
      floor=Math.min(floor,point.y)
      ceiling=Math.max(ceiling,point.y)
    }
  })
  return {floor,ceiling,parts}
}

const promoted=process.env.PROMOTED?(['diagonal','black'] as const).map(key=>{
  const {record}=reply(key)
  return record.positions[0].board[record.m.to]!
}):undefined
function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded:boolean){
  const {pose,lead,partner,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded,!!process.env.FILE,!!process.env.DIAGONAL,promoted?.[seed%2])
  if(photo&&process.env.SINGLE){
    const spare=process.env.SINGLE==='lead'?partner:lead
    spare.setPhoto(undefined)
  }
  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    const a=outline(lead.root,lead,side,'lead'),b=outline(partner.root,partner,opposite(side),'guest')
    const prop=outline(props.root)
    count('floor',-Math.min(a.floor,b.floor,prop.floor),t)
    if(photo){
      for(const face of [lead,partner]){
        for(const [tag,actor] of [['own',face.root],['prop',props.root],['other',face===lead?partner.root:lead.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=(face===lead?'lead':'guest')+' cameo '+tag
            count(label,depth,t)
            ;(hits[label]??=[]).push(+t.toFixed(2))
          }
        }
      }
    }
    // Skip intentional contacts and seams within a single assembly.
    const pair=[...a.parts,...b.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.split(' ')[0]===b.split(' ')[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if(prop.parts.has(a)&&prop.parts.has(b)&&a!=='Penny'&&b!=='Penny')continue
      if(a==='lead near'&&b==='Penny')continue
      if(a==='guest near'&&b==='Ivory')continue
      if(a==='guest near'&&b==='Lid')continue
      if(a.split(' ')[0]===b.split(' ')[0]&&(!a.endsWith('head')&&!b.endsWith('head')))continue
      let k=overlap(partA,partB)
      if(k>2&&a.startsWith('guest')&&b!=='crowd'&&t>=.654){
        // At the exit two gloves fit in one bin. Resample at full scale.
        const unit=60/partner.root.children[0].matrixWorld.getMaxScaleOnAxis()
        const fine=outline(partner.root,partner,opposite(side),'guest',unit)
        const other=b.startsWith('guest')?fine:outline(props.root,undefined,-1,'',unit)
        k=overlap(fine.parts.get(a)!,other.parts.get(b)!)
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
  const photos=process.env.SINGLE?[true]:[false,true]
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of photos)for(const far of process.env.QUICK?[false]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,far,!process.env.OPEN))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  if(!process.env.DRY)writeFileSync('work/ru-budget/.cache/mesh-'+(process.env.OPEN?'open-':'')+(process.env.FILE?'file-':process.env.DIAGONAL?'diagonal-':'')+(process.env.SINGLE?process.env.SINGLE+'-':'')+(promoted?'promoted-':'')+(process.env.FOCUS?'focus-':'')+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.001)
    process.exitCode=1
 }
})
