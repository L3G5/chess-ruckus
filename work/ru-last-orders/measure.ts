/** Board-space probes. The crossing pass compares vertex neighborhoods.
 * A separate pass samples the hero's actual base against the flat pad. */
import { Group, Mesh, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { sampleMove, sampleVictim, restPose, type MoveSpec, type Side } from '../choreography'
import { opposite } from '../choreography/motion'
import { StageProps } from '../props'
import { actor, studio, styles } from '../ru-door-knock/model'
import { seat, rail, step, release } from './marks'
import { mkdirSync, writeFileSync } from 'node:fs'

const point=new Vector3()
const marks=Array.from({length:95},(_,i)=>(i+1)/100)
marks.push(...Array.from({length:24},(_,i)=>.58+i*.0025), .416, .545, .749)
mkdirSync('work/ru-last-orders/.cache',{recursive:true})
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

function setup(style:Style,side:Side,seed:number,photo:boolean,far:boolean) {
  const base=seed%2?0:56
  const n=actor(style,base+(seed<43?1:6)),r=actor(style,56-base+(seed<43?7:0))
  if(photo){
    n.setPhoto('local-fixture')
    r.setPhoto('local-fixture')
  }
  const spec:MoveSpec={role:'n',captured:'r',seed,distance:Math.sqrt(5),cameraSide:side,crowded:true,style,photo}
  const props=new StageProps()
  const heading=side*(far?2.813:1.571)
  const tilt=far?.61:.22
  const group=new Group()
  const observers:Figure[]=[]
  // One neighbor on each square around the arrival. Repeat with
  // the opposite bearing to cover the mirrored knight path.
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    if(!a&&!b)continue
    const extra=actor(style,[1,3,4,8][(a*3+b+4)%4])
    const x=(a-2*b)*(far?-1:1)/spec.distance
    const z=(2*a+b)/spec.distance
    extra.root.position.set(x,0,z)
    extra.pose(restPose(),heading,tilt,0,0)
    group.add(extra.root)
    observers.push(extra)
  }
  group.updateMatrixWorld(true)
  const crowd=new Set([...outline(group).parts.values()].flatMap(set=>[...set]))
  function pose(t:number){
    props.clear()
    for(const model of [n,r]){
      const second=model===r
      const p=second?sampleVictim(spec,t):sampleMove(spec,t)
      const k=second?-1:1
      model.root.position.set(k*p.side,p.lift,k*(p.forward??0)-(second?0:spec.distance*(1-p.advance)))
      const reveal=Math.min(1,Math.min(t,1-t)*6)
      model.pose(p,heading,tilt,second?Math.PI*side-heading:-heading,reveal*reveal*(3-2*reveal))
      model.root.updateMatrixWorld(true)
      props.update(spec,t,model,p,style,second,heading)
    }
    props.root.updateMatrixWorld(true)
  }
  return {pose,n,r,props,crowd,dispose(){
    for(const actor of [n,r,...observers])actor.dispose()
    props.dispose()
  }}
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
      if(face.piece.role==='r'&&face.handAnchor(1).parent===shell&&shell.children.indexOf(m)<2)return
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
  const {pose,n,r,props,crowd,dispose}=setup(style,side,seed,photo,far)
  const max:Record<string,[number,number]>={}
  const count=(key:string,k:number,t:number)=>{
    if(!Number.isFinite(k)||k<=(max[key]?.[0]??-Infinity))return
    max[key]=[+k.toFixed(4),t]
  }
  const hits:Record<string,number[]>={}
  for(const t of marks){
    pose(t)
    const horse=outline(n.root,n,side),rook=outline(r.root,r,opposite(side)),prop=outline(props.root)
    count('horse top',horse.ceiling,t)
    count('floor',-Math.min(horse.floor,rook.floor),t)
    count('prop top',prop.ceiling,t)
    if(t>=step&&t<=release) {
      const pad=props.root.getObjectByName('Turnstile')!
      point.set(0,rail,seat).applyMatrix4(pad.matrixWorld).sub(n.root.position)
      count('pad drift',Math.hypot(point.x,point.z),t)
      let gap=Infinity
      const sole=n.root.children[0].children[0] as Mesh
      const local=sole.matrixWorld.clone().invert().multiply(pad.matrixWorld)
      for(let i=0;i<64;i++){
        const a=Math.PI*i/32
        point.set(.135*Math.sin(a),rail,seat+.135*Math.cos(a)).applyMatrix4(local)
        const slope=style==='court'?.002/.285:style==='festival'?0:.003/.309
        const center=style==='court'?0:style==='festival'?.007:.003
        gap=Math.min(gap,center+Math.hypot(point.x,point.z)*slope-point.y)
      }
      count('seat gap',gap,t)
      count('seat load',-gap,t)
    }
    if(photo){
      for(const face of [n,r]){
        for(const [tag,actor] of [['own',face.root],['other',face===n?r.root:n.root],['gate',props.root]] as const){
          const depth=inside(face,actor,tag==='own')
          if(depth>.002){
            const label=face.piece.role+' cameo '+tag
            count(label,depth,t)
            ;(hits[label]??=[]).push(+t.toFixed(2))
          }
        }
      }
    }
    const pair=[...horse.parts,...rook.parts,...prop.parts] as [string,Set<number>][]
    pair.push(['crowd',crowd])
    for(let i=0;i<pair.length-1;i++)for(let j=i+1;j<pair.length;j++){
      const [a,partA]=pair[i],[b,partB]=pair[j]
      if(a[0]===b[0]&&(a.endsWith('body')||b.endsWith('body')))continue
      if(a==='r near'&&b==='Last orders'||a==='Last orders'&&b==='Turnstile')continue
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
  for(const side of [-1,1] as const)for(const photo of [false,true])for(const far of [false,true])for(const seed of [41,42,43,44]){
    const data=inspect(style,side,seed,photo,far)
    checks.push(data)
    const errors=Object.keys(data.max).filter(name=>name.includes('cameo')||name.includes('crowd')||
      name.startsWith('n ')&&/\/(Last|Turnstile|r )/.test(name))
    if(errors.length)console.log('Check',style,side,photo,far,seed,errors)
  }
  const maxima=Object.fromEntries(['horse top','pad drift','seat gap','seat load','floor'].map(key=>
    [key,Math.max(...checks.map(c=>c.max[key][0]))]))
  console.log(style,checks.length+' casts',marks.length+' positions',JSON.stringify(maxima))
  writeFileSync('work/ru-last-orders/.cache/mesh-'+style+'.json',JSON.stringify(checks))
 }
})
