/** Board-space probes. The crossing pass compares vertex neighborhoods.
 * Track the closed fist separately during the pull. */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup, clearance, grip } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const crowded=!process.env.OPEN
const marks=Array.from({length:89},(_,i)=>(i+1)/100)
marks.push(.222,.33,.37,.445,.495,.604,.614,.68,.725,.795)
for(const tick of [195,480,550,630,690])for(let i=3;i<70;i+=5)marks.push((tick+i)/1000)
for(const t of [.315,.345,.375,.415,.425,.445,.485,.515,.535,.545,.555,.605,.815,.825,.835,.845,.855,.915])marks.push(t)
marks.splice(0,marks.length,...new Set(marks))
if(process.env.FOCUS){
  const times=process.env.FOCUS.split(' ').map(Number)
  marks.splice(0,marks.length,...times)
}
mkdirSync('work/ru-blind/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1,unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':'shade'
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
  const {pose,king,rook,props,crowd:group,dispose}=setup(style,side,seed,photo,far,crowded)

  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    const lead=outline(king.root,king,side),partner=outline(rook.root,rook,opposite(side)),prop=outline(props.root)
    count('floor',-Math.min(lead.floor,partner.floor,prop.floor),t)
    count('prop top',prop.ceiling,t)
    count('prop low',-prop.floor,t)
    if(t>=.222&&t<=.68)count('slip',grip(rook,side,props),t)
    if(t>=.592&&t<=.624)count('reach',clearance(king),t)
    if(photo){
      for(const face of [king,rook]){
        for(const [tag,actor] of [['own',face.root],['other',face===king?rook.root:king.root],['shade',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            if(process.env.DETAIL){
              console.log(style,side,seed,t,tag,depth.toFixed(3),
                'near',inside(face,face.handAnchor(opposite(side))).toFixed(3),
                'far',inside(face,face.handAnchor(side)).toFixed(3))
            }
            const label=face.piece.role+' cameo '+tag
            count(label,depth,t)
            const list=hits[label]??=[]
            list.push(t)
          }
        }
      }
    }
    const pair=[...lead.parts,...partner.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a.slice(0,2)===b.slice(0,2)&&(a.endsWith('body')||b.endsWith('body')))continue
      if((style==='modern'||style==='medieval')&&(t<.1||t>.8)&&a[0]===b[0]&&a[1]===' '&&a.slice(2)!=='head'&&b.slice(2)!=='head')continue
      if(b==='shade'&&a==='r near')continue
      let k=overlap(partA,partB)
      if(k>2&&a[0]===b[0]&&a[1]===' '){
        // The rook shrinks to a pinprick on her way out.
        // Resolve a possible self-contact at the size of the actor.
        const mover=a.startsWith('k ')
        const actor=mover?king:rook
        const size=actor.root.children[0].matrixWorld.getMaxScaleOnAxis()
        if(size<.5){
          const fine=outline(actor.root,actor,mover?side:opposite(side),60/size)
          k=overlap(fine.parts.get(a)!,fine.parts.get(b)!)
        }
      }
      if(k>2){
        count(a+'/'+b,k,t)
        const list=hits[a+'/'+b]??=[]
        list.push(t)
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
  writeFileSync('work/ru-blind/.cache/mesh-'+prefix+style+'.json',JSON.stringify(checks))
  if(checks.some(c=>Object.keys(c.hits).length)||maxima.floor>.002||
     maxima.slip>.001)process.exitCode=1
 }
})
