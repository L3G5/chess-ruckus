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
const marks=Array.from({length:95},(_,i)=>(i+1)/100)
marks.push(.164,.195,.227,.244,.292,.337,.346,.359,.373,.378,.424,.435,.481,.512,.536,.554,.565,.598,.612,.632,.643,.674,.684,.698,.711,.729,.753,.762,.795,.883)
for(let i=114;i<852;i+=6)if(!marks.includes(i/1000))marks.push(i/1000)
for(let i=479;i<651;i+=5)if(!marks.includes(i/1000))marks.push(i/1000)
marks.splice(0,marks.length,...new Set(marks))
marks.sort((a,b)=>a-b)
if(process.env.MARKS)marks.splice(0,marks.length,...process.env.MARKS.trim().split(/\s+/).map(Number))
mkdirSync('work/ru-carpet/.cache',{recursive:true})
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

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean,crowded:boolean,angle:number){
  const {pose,lead,partner,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded,Number(process.env.STEPS??1),angle)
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
    const pair=[...a.parts,...b.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.split(' ')[0]===b.split(' ')[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      // The loop on the Modern tag is fastened to the guest’s plinth.
      // The embroidery and fringe are stitched into the same fabric.
      if(!a.startsWith('lead ')&&!a.startsWith('guest ')&&b!=='crowd')continue
      if(a==='guest body'&&b==='Sale tag')continue
      if(b==='Red carpet'&&(
        (a==='lead near'||a==='lead far')&&(t<.253||t>=.707)||
        a==='guest body'&&t>=.353&&t<=.437))continue
      let k=overlap(partA,partB)
      if(k>2&&a.startsWith('guest')&&b!=='crowd'&&t>=.64){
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
  return {style,side,seed,photo,far,angle,crowded,max,hits}
}
studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&style!==process.env.STYLE)continue
  const checks:ReturnType<typeof inspect>[]=[]
  for(const side of process.env.QUICK?[-1] as const:[-1,1] as const)for(const photo of [false,true])for(const angle of process.env.ANGLE?[Number(process.env.ANGLE)]:process.env.QUICK?[Math.PI/2]:[.96,Math.PI/2,2.356])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    checks.push(inspect(style,side,seed,photo,angle>2,!process.env.OPEN,angle))
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-carpet/.cache/mesh-'+(process.env.OPEN?'open-':process.env.STEPS?'long-':'')+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.001)
    process.exitCode=1
 }
})
