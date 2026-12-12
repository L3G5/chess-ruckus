import { Mesh } from 'three'
import { Carved,type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { ramp } from '../choreography/motion'
import { player } from '../ru-acting/cast'
import { trios } from '../ru-trios'
import { trioPose,trioOffset } from './index'

const fake={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>fake})}})
const styles=['festival','court','medieval','modern'] as const
const samples=Number(process.env.STEPS||16)
const picks=process.argv.slice(2)
const height=Number(process.env.PIVOT||.68)
const seeds=(process.env.SEEDS||'43,146').split(',').map(Number)
const pitch=.348,d=7.8,cos=Math.cos(pitch),sin=Math.sin(pitch)
const seats=[0,1,2] as const
const pairs=[[0,1],[1,2],[0,2]] as const
const cell=.078
const at=(x:number,y:number,z:number)=>131072*Math.round(y/cell)+256*Math.round(z/cell)+Math.round(x/cell)
const figures=new Map<string,Figure>()
class Peak {
  value=-Infinity
  at=''
  try(value:number,site:string){
    if(value>this.value){this.value=value;this.at=site}
  }
  str(){return this.value.toFixed(4).padStart(7)}
}
let frames=0
console.log('id            x   y-up  y-down  fixedX   floor overlap')
for(const script of trios){
  const {id,cast,teams,lines}=script
  if(picks.length&&!picks.includes(id))continue
  const x=new Peak(),top=new Peak(),bottom=new Peak(),fixed=new Peak(),low=new Peak(),overlap=new Peak()
  const cells=seats.map(()=>new Set<number>())
  for(const style of styles){
    const actors=seats.map(i=>{
      const piece=player(cast[i],teams[i]==='w',i===2)
      const key=[style,piece.id,piece.color,piece.role].join('-')
      if(!figures.has(key))figures.set(key,style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style))
      return figures.get(key)!
    })
    for(const seed of seeds)for(let j=0;j<=samples*lines.length;j++){
      const time=j/samples,line=Math.min(lines.length-1,Math.floor(time)),u=time-line
      const where=[style,seed,time.toFixed(4)].join(' ')
      const follow=id==='snooze'?-.6*ramp(time,1.62,3.04):0
      frames++
      let closest=Infinity
      for(const i of seats){
        const actor=actors[i]
        const p=trioPose(id,i,line,u,seed)
        const [dx,z]=trioOffset(id,i,line,u,seed)
        actor.root.position.set((i-1)*1.14+dx,p.lift,z)
        actor.pose(p,0,.348*.63+z*.032,0,1)
        actor.root.updateMatrixWorld(true)
        for(let other=0;other<i;other++)closest=Math.min(closest,actor.root.position.distanceTo(actors[other].root.position))
      }
      const check=closest<1.141
      for(const i of seats){
        const c=cells[i]
        c.clear()
        const actor=actors[i]
        actor.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const mat=m.matrixWorld.elements,points=m.geometry.attributes.position.array
          let sx=0,tx=0,sy=0,by=0,minY=Infinity
          for(let k=0;k<points.length;k+=3){
            const a=points[k],b=points[k+1],c0=points[k+2]
            const xx=mat[0]*a+mat[4]*b+mat[8]*c0+mat[12]
            const y=mat[1]*a+mat[5]*b+mat[9]*c0+mat[13]
            const z=mat[2]*a+mat[6]*b+mat[10]*c0+mat[14]
            const ratio=d/(d-(y-height)*sin-z*cos)
            const py=((y-height)*cos-z*sin)*ratio
            sx=Math.max(sx,Math.abs(xx-follow)*ratio)
            tx=Math.max(tx,Math.abs(xx)*ratio)
            sy=Math.max(sy,py);by=Math.max(by,-py)
            minY=Math.min(minY,y)
            if(check&&k%9===0)c.add(at(xx,y,z))
          }
          if(!Number.isFinite(sx+tx+sy+by+minY))throw Error(id+' '+where)
          x.try(sx,where)
          fixed.try(tx,where)
          top.try(sy,where)
          bottom.try(by,where)
          low.try(-minY,where)
        })
      }
      for(const [a,b] of pairs){
        let hits=0
        for(const k of cells[a])if(cells[b].has(k))hits++
        overlap.try(hits,where+' '+a+'-'+b)
      }
    }
  }
  console.log(id.padEnd(10),...[x,top,bottom,fixed,low,overlap].map(peak=>peak.str()))
  if(top.value>1||bottom.value>.99)console.log('   top',top.at,'bottom',bottom.at)
  if(x.value>2.02)console.log('   side',x.at)
  if(overlap.value>0)console.log('   pixels',overlap.at)
  if(low.value>.007)console.log('   low',low.at)
}
console.log(frames,'frames')
for(const a of figures.values())a.dispose()
