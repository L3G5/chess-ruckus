/** Board-space probes. Compare vertex neighbourhoods, then measure
 * the silver tines against the faces, fingers and portraits. */
import assert from 'node:assert/strict'
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup, clearance } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const marks=Array.from({length:94},(_,i)=>(i+1)/100)
marks.push(.229,.245,.311,.314,.353,.355,.357,.359,.362,.366,.377,.397,.427,.437,.451,.488,.493,.495,.498,.504,.519,.532,.543,.557,.576,.593,.624,.639,.647,.665,.713,.864)
mkdirSync('work/ru-tuning-fork/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function insideHead(mesh:Mesh,actor:Figure){
  let parent=mesh.parent
  while(parent){
    if(parent===actor.head)return true
    parent=parent.parent
  }
  return false
}

function outline(root:Object3D, actor?:Figure, hand:Side=-1,name='lead',unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':m.name||'crowd'
    if(actor){
      if(m===actor.handAnchor(hand))label='near'
      if(m===actor.handAnchor(opposite(hand)))label='far'
      if(insideHead(m,actor))label='head'
      label=name+' '+label
    }
    if(!parts.has(label))parts.set(label,new Set())
    const bins=parts.get(label)!
    const p=m.geometry.attributes.position
    let i=0
    while(i<p.count){
      point.fromBufferAttribute(p,i++).applyMatrix4(m.matrixWorld)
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
      if(insideHead(m,face))return
      const shell=face.root.children[0]
      if(face.handAnchor(1).parent===shell&&shell.children.indexOf(m)<2)return
    }
    const transform=back.clone().multiply(m.matrixWorld)
    const p=m.geometry.attributes.position
    let i=0
    while(i<p.count){
      point.fromBufferAttribute(p,i++).applyMatrix4(transform)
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

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean){
  const {pose,lead,partner,props,crowd:group,dispose}=setup(style,side,seed,photo,far)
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
    count('prop top',prop.ceiling,t)
    count('prop low',-prop.floor,t)
    const fork=props.root.getObjectByName('Tuning fork')!
    const hit=(key:string)=>{
      const list=hits[key]??=[]
      list.push(t)
    }
    if(fork.visible&&t>.183&&t<.69){
      const pluck=clearance(lead.handAnchor(side),fork,t)
      const hold=clearance(lead.handAnchor(opposite(side)),fork,t)
      count('grip',hold.handle,t)
      const contact=(t>=.311&&t<=.355)||(t>=.437&&t<=.493)||(t>=.557&&t<=.62)
      count('press',-pluck.tines,t)
      if(contact)count('finger gap',pluck.tines,t)
      for(const [name,part] of [['queen',lead.head],['bishop',partner.head],['guest near',partner.handAnchor(opposite(side))],['guest far',partner.handAnchor(side)]] as const){
        const k=clearance(part,fork,t)
        count(name+' distance',-k.tines,t)
        if(k.tines<0)hit(name+' tines')
      }
    }
    if(photo){
      for(const face of [lead,partner]){
        for(const [tag,actor] of [['own',face.root],['other',face===lead?partner.root:lead.root],['fork',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=(face===lead?'lead':'guest')+' cameo '+tag
            count(label,depth,t)
            hit(label)
          }
        }
      }
    }
    const pair=[...a.parts,...b.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(const i of pair.keys())for(const j of pair.keys()){
      if(j<=i)continue
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.split(' ')[0]===b.split(' ')[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if((b==='Tuning fork'&&a==='lead far')||(a==='Tuning fork'&&b==='Steel tines'))continue
      // The palms meet the ears during the sustained note. Keep checking
      // the portraits, the partner and the audience throughout that hold.
      if(a.startsWith('guest')&&b.startsWith('guest')&&t>=.516)continue
      const k=overlap(partA,partB)
      if(k>2){
        count(a+'/'+b,k,t)
        hit(a+'/'+b)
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
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of [false,true])for(const far of process.env.QUICK?[false]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,far))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-tuning-fork/.cache/mesh-'+style+'.json',JSON.stringify(checks))
  assert.ok(maxima.floor<=0&&maxima['prop low']<0)
  assert.ok(maxima['bishop distance']<0&&maxima['queen distance']<0)
  assert.ok(maxima['grip']<0)
  assert.ok(Math.max(maxima['finger gap'],maxima['press'])<.009)
  for(const key of Object.keys(maxima)){
    const collision=/crowd|cameo|lead .*\/guest |head\/|\/.*head/.test(key)
    assert.ok(!collision,style+' '+key)
  }
 }
})
