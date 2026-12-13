/** Board-space probes for the two performers and the surrounding cast. */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const portraits=!!process.env.PORTRAITS
const marks=Array.from({length:94},(_,i)=>(i+1)/100)
marks.push(.048,.062,.079,.112,.162,.215,.225,.235,.245,.258,.312,.326,.344,.378,.414,.425,.435,.445,.455,.465,.475,.485,.495,.503,.515,.525,.535,.545,.555,.565,.575,.585,.595,.605,.615,.625,.635,.644,.655,.675,.695,.715,.735,.795)
marks.push(.317,.347,.389,.439,.493,.501,.739,.864)
marks.push(.125,.143,.679,.689)
if(process.env.MARKS)marks.splice(0,marks.length,...process.env.MARKS.split(' ').map(Number))
mkdirSync('work/ru-perfume/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1,name='lead',unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh)||['Spritz','Puff','Daisy','Last daisy'].includes(m.name))return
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

function overlap(a:Set<number>,b:Set<number>):number{
  if(a.size>b.size)return overlap(b,a)
  let count=0
  for(const v of a)if(b.has(v))count++
  return count
}

// Project every visible vertex into the frame of each portrait.
function inside(face:Figure,actor:Object3D,skipHead=false){
  const portrait=Reflect.get(face,'photo') as Group|undefined
  if(!face.root.visible||!portrait)return 0
  const back=portrait.matrixWorld.clone().invert()
  let worst=0
  actor.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    if(skipHead){
      for(let q=m.parent;q;q=q.parent)if(q===face.head)return
      const shell=face.root.children[0]
      if(face.handAnchor(1).parent===shell&&shell.children.indexOf(m)<2)return
    }
    const transform=back.clone().multiply(m.matrixWorld)
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(transform)
      const r2=point.x*point.x+point.y*point.y
      if(r2>1.05**2||point.z<-.67||point.z>.15)continue
      const r=Math.sqrt(r2)
      const front=Math.max(.15*(1-r2),.019)
      const rear=r>.93?-.1:r>.65?-.109-.3*(.93-r):r>.48?-.197-.54*(.65-r):-.61
      worst=Math.max(worst,Math.min(1.05-r,front-point.z,point.z-rear)*portrait.scale.x)
    }
  })
  return worst
}

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded:boolean,distance:number){
  const {pose,lead,partner,props,crowd:group,dispose}=setup(style,side,seed,photo,distance,crowded,far)
  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    if(portraits){
      for(const face of [lead,partner]){
        const depth=inside(face,props.root)
        if(depth<=.002)continue
        const label=(face===lead?'lead':'guest')+' cameo prop'
        count(label,depth,t)
        ;(hits[label]??=[]).push(t)
      }
      continue
    }
    const a=outline(lead.root,lead,side,'lead'),b=outline(partner.root,partner,opposite(side),'guest')
    const prop=outline(props.root)
    count('floor',-Math.min(a.floor,b.floor,prop.floor),t)
    if(photo){
      for(const face of [lead,partner]){
        for(const [tag,actor] of [['own',face.root],['prop',props.root],['other',face===lead?partner.root:lead.root]] as const){
          if(process.env.TRACE&&tag==='prop'&&face===partner)actor.traverseVisible(m=>{
            if(m instanceof Mesh){
              const d=inside(face,m)
              if(d>.002)count(m.name+' cameo',d,t)
            }
          })
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=(face===lead?'lead':'guest')+' cameo '+tag
            count(label,depth,t)
            ;(hits[label]??=[]).push(+t.toFixed(2))
          }
        }
      }
    }
    const pair=[...a.parts,...b.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.split(' ')[0]===b.split(' ')[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      let k=overlap(partA,partB)
      if(k>2&&a.startsWith('guest')&&b.startsWith('guest')&&t>.65){
        // Account for shrinking. At the exit two gloves fit in one bin.
        const unit=60/partner.root.children[0].matrixWorld.getMaxScaleOnAxis()
        const fine=outline(partner.root,partner,opposite(side),'guest',unit)
        k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
      }
      if(k>2&&a==='Nozzle'&&b==='Hose'){
        // At the start of the reveal the whole cap fits inside a bin.
        const bottle=props.root.getObjectByName('Bottle')!
        const fine=outline(props.root,undefined,side,'prop',60/bottle.scale.x)
        k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
      }
      // Grips and permanent fittings.
      if(a==='lead far'&&b==='Bottle'||a==='lead near'&&b==='Bulb')continue
      if(a==='Bottle'&&(b==='Nozzle'||b==='Hose')||a==='Bulb'&&b==='Hose')continue
      if((t<.208||t>.635)&&(a==='lead near'||a==='lead far')&&(b==='Hose'||b==='Nozzle'))continue
      if(k>2){
        count(a+'/'+b,k,t)
        ;(hits[a+'/'+b]??=[]).push(t)
      }
    }
  }
  dispose()
  return {style,side,seed,photo,far,crowded,distance,max,hits}
}
studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&!process.env.STYLE.split(',').includes(style))continue
  const checks:ReturnType<typeof inspect>[]=[]
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of portraits||process.env.TRACE?[true]:[false,true])for(const far of process.env.QUICK?[false]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    for(const d of process.env.DENSE&&!process.env.SHORT?[1,Math.SQRT2,4,3*Math.SQRT2]:[1,Math.SQRT2])checks.push(inspect(style,side,seed,photo,far,!process.env.OPEN,d))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-perfume/.cache/'+(portraits?'portrait-':'mesh-')+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.001)
    process.exitCode=1
 }
})
