/** Board-space probes for the two performers and the surrounding cast. */
import { Mesh, Vector3, type Object3D } from 'three'
import { inside, overlap } from '../ru-angle/contact'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const marks=Array.from({length:94},(_,i)=>(i+1)/100)
marks.push(.155,.213,.277,.327,.389,.462,.514,.545,.558,.612,.675,.795,.853)
for(let i=95;i<933;i+=6)if(!marks.includes(i/1000))marks.push(i/1000)
if(process.env.MARKS)marks.splice(0,marks.length,...process.env.MARKS.trim().split(/\s+/).map(Number))
mkdirSync('work/ru-clockwork/.cache',{recursive:true})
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

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded:boolean){
  const {pose,lead,partner,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded)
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
        for(const [tag,actor] of [['own',face.root],['prop',props.root],['other',face===lead?partner.root:lead.root],['crowd',group]] as const){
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
      if(k>2&&a.startsWith('guest')&&b.startsWith('guest')&&t>=.62){
        // Account for shrinking. At the exit two gloves fit in one bin.
        const unit=60/partner.root.children[0].matrixWorld.getMaxScaleOnAxis()
        const fine=outline(partner.root,partner,opposite(side),'guest',unit)
        k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
      }
      // The human bishop starts with joined palms. The bell rims and hammer
      // touch on their strikes. Tiny cups can share a cell at reveal or exit.
      if(a.startsWith('guest ')&&b.startsWith('guest ')&&t<.065&&a!=='guest head'&&b!=='guest head')continue
      if((a==='Bass bell'||a==='Treble bell')&&b==='Alarm hammer')continue
      if(a==='Bass bell'&&b==='Treble bell'&&(t<.094||t>.935))continue
      // The central bracket sockets into each hat, the shaft into the bishop.
      if(a==='guest head'&&b==='Alarm bracket'&&t<=.527)continue
      if(a==='lead head'&&b==='Alarm bracket'&&t>=.646)continue
      if(a==='guest body'&&b==='Spindle')continue
      if(a==='lead near'&&b==='Turnkey'&&t<.522)continue
      if(a==='Spindle'&&b==='Turnkey'||a==='Alarm bracket'&&(b==='Alarm hammer'||b.endsWith('bell')))continue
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
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of [false,true])for(const far of process.env.QUICK?[false]:[false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,far,!process.env.OPEN))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-clockwork/.cache/mesh-'+(process.env.OPEN?'open-':'')+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.001)
    process.exitCode=1
 }
})
