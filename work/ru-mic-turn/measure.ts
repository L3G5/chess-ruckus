/** Board-space probes. Compare vertex neighbourhoods, then measure
 * the foam and flag against the faces, fingers and portraits. */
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
marks.push(.225,.332,.414,.425,.433,.441,.445,.448,.452,.456,.461,.465,.472,.478,.516,.551,.558,.575,.608,.614,.627,.632,.668,.673,.677,.772,.795)
mkdirSync('work/ru-mic-turn/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1,name='lead',unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':m.name||'crowd'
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
    const mic=props.root.getObjectByName('Interview microphone')!
    if(mic.visible){
      if(t>=.225&&t<=.65)count('grip distance',Math.max(0,clearance(lead.handAnchor(side),mic,'grip')),t)
      const test=(label:string,part:Object3D,kind:'foam'|'flag',touch:boolean)=>{
        const dist=clearance(part,mic,kind)
        if(touch)count(label+' gap',dist,t)
        count(label+' inset',-dist,t)
        if(dist<-.003)(hits[label]??=[]).push(t)
      }
      test('queen face',partner.head,'foam',t>=.33&&t<=.425)
      test('bishop face',lead.head,'foam',t>=.478&&t<=.546)
      test('push',partner.handAnchor(opposite(side)),'flag',t>=.414&&t<=.445)
      test('cover',lead.handAnchor(opposite(side)),'foam',t>=.575&&t<=.627)
    }
    if(photo){
      for(const face of [lead,partner]){
        for(const [tag,actor] of [['own',face.root],['other',face===lead?partner.root:lead.root],['mic',props.root]] as const){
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
      if(b==='Interview microphone'&&a==='lead near'||a==='Interview microphone'&&b==='Windscreen')continue
      if(a.startsWith('guest')&&b.startsWith('guest')&&t>.697)continue
      const k=overlap(partA,partB)
      if(k>2){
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
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of [false,true])for(const far of process.env.QUICK?[false]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,far))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-mic-turn/.cache/mesh-'+style+'.json',JSON.stringify(checks))
  assert.ok(maxima.floor<=0&&maxima['prop low']<0)
  assert.ok(maxima['queen face inset']<=0&&maxima['bishop face inset']<=0)
  assert.equal(maxima['grip distance'],0)
  assert.ok(Math.max(maxima['push gap'],maxima['push inset'])<.009)
  assert.ok(Math.max(maxima['cover gap'],maxima['cover inset'])<.016)
  for(const key of Object.keys(maxima)){
    const collision=/crowd|cameo|lead .*\/guest |head\/|\/.*head/.test(key)
    assert.ok(!collision,style+' '+key)
  }
 }
})
