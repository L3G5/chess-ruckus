/** Compare vertex neighbourhoods, inspect the portrait mounts and measure
 * the distance from the centre of the diaphragm to the costume. */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { cast, seal } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { jump, release, press } from './marks'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const marks=Array.from({length:90},(_,i)=>(i+1)/100)
marks.push(jump, release, press)
mkdirSync('work/ru-wall-doctor/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':m.name
    if(actor){
      if(m===actor.handAnchor(hand))label='near'
      if(m===actor.handAnchor(opposite(hand)))label='far'
      for(let q=m.parent;q;q=q.parent)if(q===actor.head)label='head'
      label=actor.piece.role+' '+label
    }
    if(!parts.has(label))parts.set(label,new Set())
    const bins=parts.get(label)!
    const p=m.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld)
      const x=Math.round(point.x*60),y=Math.round(point.y*60),z=Math.round(point.z*60)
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
      if(face.mask&&m.parent===face.head.parent&&m.parent!.children.indexOf(m)<2)return
      for(let q=m.parent;q;q=q.parent)if(q===face.head)return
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
      const depth=Math.min(1.05-r,front-point.z,point.z-rear)*portrait.scale.x
      worst=Math.max(worst,depth)
    }
  })
  return worst
}

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean){
  const scene=cast(style,seed,side,!process.env.OPEN,photo,far?.6:.22)
  const {sample,bishop,rook,props,audience,dispose}=scene
  const crowd=new Set([...outline(audience).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    sample(t)
    const doc=outline(bishop.root,bishop,side)
    const tower=outline(rook.root,rook,opposite(side))
    const prop=outline(props.root)
    count('doc top',doc.ceiling,t)
    count('floor',-Math.min(doc.floor,tower.floor),t)
    count('prop top',prop.ceiling,t)
    if(t>=press&&t<=release)count('seal',seal(scene),t)
    if(photo){
      for(const face of [bishop,rook]){
        for(const [tag,actor] of [['own',face.root],['other',face===bishop?rook.root:bishop.root],['prop',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=face.piece.role+' cameo '+tag
            count(label,depth,t)
            ;(hits[label]??=[]).push(+t.toFixed(2))
          }
        }
      }
    }
    const pair=[...doc.parts,...tower.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a[0]===b[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if(!/^[rb] |^crowd/.test(a)&&!/^[rb] |^crowd/.test(b))continue
      const k=overlap(partA,partB)
      if(k>0){
        count(a+'/'+b,k,t)
        ;(hits[a+'/'+b]??=[]).push(t)
      }
    }
  }
  dispose()
  return {style,side,seed,photo,far,max,hits}
}

studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&style!==process.env.STYLE)continue
  const checks:ReturnType<typeof inspect>[]=[]
  for(const side of [-1,1] as const)for(const photo of [false,true])for(const far of [false,true])for(const seed of process.env.QUICK?[42]:[41,42,43,44]){
    const data=inspect(style,side,seed,photo,far)
    checks.push(data)
  }
  const groups:Record<string,Record<string,[number,number]>>={}
  for(const entry of checks) {
    const label=entry.photo?'photo':'normal'
    const peaks=groups[label]??={}
    for(const [key,[k,t]] of Object.entries(entry.max))if(!peaks[key]||peaks[key][0]<k)peaks[key]=[k,t]
  }
  console.log(style,JSON.stringify(groups))
  const tag=process.env.OPEN?'open':'busy'
  writeFileSync('work/ru-wall-doctor/.cache/mesh-'+tag+'-'+style+'.json',JSON.stringify(checks))
 }
})
