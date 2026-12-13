/** Board-space probes. The crossing pass compares vertex neighborhoods.
 * Project actors into each leaf and check the three hand contacts. */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { setup, clearance } from './fixture'
import { studio, styles } from '../ru-door-knock/model'
import { leaf,speechPromotionTime,width } from './marks'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const promotion=!!process.env.PROMOTIONS
const marks=promotion?Array.from({length:47},(_,i)=>.617+i*.003):Array.from({length:88},(_,i)=>(i+1)/100)
if(!promotion)marks.push(...Array.from({length:24},(_,i)=>.531+i*.0035), .302,.414,.617,.795)
mkdirSync('work/ru-short-speech/.cache',{recursive:true})
type Style=(typeof styles)[number]
type Outline=Map<string,Set<number>>

function outline(root:Object3D, actor?:Figure, hand:Side=-1,unit=60) {
  const parts:Outline=new Map()
  let floor=Infinity,ceiling=-Infinity
  root.traverseVisible(m=>{
    if(!(m instanceof Mesh))return
    let label=actor?'body':'paper'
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

function inspect(style:Style,side:Side,seed:number,photo:boolean,far:boolean,promoted?:'q'|'n'|'r'|'b'){
  const {pose,pawn,bishop,props,crowd:group,dispose,spec}=setup(style,side,seed,photo,far)
  if(promoted){
    spec.special='promotion'
    spec.promotion=promoted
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
    const lead=outline(pawn.root,pawn,side),partner=outline(bishop.root,bishop,opposite(side)),prop=outline(props.root)
    count('floor',-Math.min(lead.floor,partner.floor,prop.floor),t)
    count('prop top',prop.ceiling,t)
    count('prop low',-prop.floor,t)
    const packet=props.root.getObjectByName('Short speech')!
    if(t>=.15&&t<=.529)count('bishop grip',clearance(bishop.handAnchor(side),packet),t)
    const clock=promoted?speechPromotionTime(t):t
    if(clock>=.314&&clock<=.712)count('pawn grip',clearance(pawn.handAnchor(side),packet),t)
    if(clock>=.401&&clock<=.685)count('press grip',clearance(pawn.handAnchor(opposite(side)),packet),t)
    if(packet.visible)for(const actor of [pawn,bishop]){
      const front=actor===pawn?side:opposite(side)
      actor.root.traverseVisible(mesh=>{
        if(!(mesh instanceof Mesh))return
        let label='body'
        if(mesh===actor.handAnchor(front))label='near'
        if(mesh===actor.handAnchor(opposite(front)))label='far'
        for(let g=mesh.parent;g;g=g.parent)if(g===actor.head)label='head'
        const role=actor.piece.role+' '+label
        const source=mesh.geometry.attributes.position
        for(const panel of packet.children.slice(0,6)){
          const transform=panel.matrixWorld.clone().invert().multiply(mesh.matrixWorld)
          let deep=0
          for(let i=0;i<source.count;i++){
            point.fromBufferAttribute(source,i).applyMatrix4(transform)
            if(Math.abs(point.y)>.008||point.x<0||point.x>leaf)continue
            deep=Math.max(deep,Math.min(width/2-Math.abs(point.z),point.x,leaf-point.x)*Math.abs(packet.scale.x))
          }
          if(deep>.002)count(role+' in '+panel.name,deep,t)
        }
      })
    }
    if(photo){
      for(const face of [pawn,bishop]){
        for(const [tag,actor] of [['own',face.root],['other',face===pawn?bishop.root:pawn.root],['paper',props.root]] as const){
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
      if(b==='paper'&&(a==='b far'||a.startsWith('p ')&&/near|far/.test(a)))continue
      let k=overlap(partA,partB)
      if(k>2&&a[0]===b[0]&&a[1]===' '){
        // The pawn shrinks to a pinprick before the costume switch.
        // Resolve a possible self-contact at the size of the actor.
        const mover=a.startsWith('p ')
        const actor=mover?pawn:bishop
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
  return {style,side,seed,photo,far,promoted,max,hits}
}

studio(()=>{
 for(const style of styles){
  if(process.env.STYLE&&style!==process.env.STYLE)continue
  const checks:ReturnType<typeof inspect>[]=[]
  for(const side of [-1,1] as const)for(const photo of [false,true])for(const far of [false,true])for(const seed of process.env.DENSE?[41,42,43,44]:[41]){
    for(const role of promotion?['q','n','r','b'] as const:[undefined]){
      checks.push(inspect(style,side,seed,photo,far,role))
    }
  }
  const maxima:Record<string,number>={}
  for(const c of checks)for(const [k,v] of Object.entries(c.max)){
    maxima[k]=Math.max(maxima[k]??-Infinity,v[0])
  }
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-short-speech/.cache/mesh-'+(promotion?'promotions-':'')+style+'.json',JSON.stringify(checks))
 }
})
