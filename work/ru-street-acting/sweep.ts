import { Mesh } from 'three'
import { Carved,type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import { player } from '../ru-acting/cast'
import { street } from '../ru-street'
import { streetPose } from './index'

const fake={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>fake})}})
const styles=['festival','court','medieval','modern'] as const
const samples=Number(process.env.STEPS||16)
const reverse=Boolean(process.env.REVERSE)
const picks=process.argv.slice(2)
const height=Number(process.env.PIVOT||.72)
const gap=Number(process.env.DIST||1)
const bearing=Number(process.env.ANGLE||90)*Math.PI/180
const seeds=(process.env.SEEDS||'43,146').split(',').map(Number)
const pitch=.348,d=7.8,cos=Math.cos(pitch),sin=Math.sin(pitch)
const seats=[0,1] as const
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
console.log('id            x   y-up  y-down   floor overlap')
for(const {id} of [...street.slap,...street.mock]){
  const duel=street.slap.some(c=>c.id===id)
  if(picks.length&&!picks.includes(id))continue
  const x=new Peak(),top=new Peak(),bottom=new Peak(),low=new Peak(),overlap=new Peak()
  const cells=seats.map(()=>new Set<number>())
  for(const style of styles){
    const actors=seats.map(i=>{
      const piece=player(i&&!duel?'q':'p',(i===0||!duel)!==reverse)
      const key=[style,piece.id,piece.color,piece.role].join('-')
      if(!figures.has(key))figures.set(key,style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style))
      return figures.get(key)!
    })
    for(const seed of seeds)for(let j=0;j<=samples;j++){
      const time=j/samples
      const where=[style,seed,time.toFixed(4)].join(' ')
      frames++
      let closest=Infinity
      for(const i of seats){
        const actor=actors[i]
        const side=i===0?1:-1
        const p=streetPose(id,i,time,side,seed)
        const z=(i-.5)*gap*Math.cos(bearing)
        actor.root.position.set((i-.5)*gap*Math.sin(bearing),p.lift,z)
        actor.pose(p,0,.348*.63+z*.032,side===1?bearing:bearing-Math.PI,1)
        actor.root.updateMatrixWorld(true)
        for(let other=0;other<i;other++)closest=Math.min(closest,actor.root.position.distanceTo(actors[other].root.position))
      }
      const check=closest<1.7
      for(const i of seats){
        const c=cells[i]
        c.clear()
        const actor=actors[i]
        actor.root.traverseVisible(m=>{
          if(!(m instanceof Mesh))return
          const mat=m.matrixWorld.elements,points=m.geometry.attributes.position.array
          let sx=0,sy=0,by=0,minY=Infinity
          for(let k=0;k<points.length;k+=3){
            const a=points[k],b=points[k+1],c0=points[k+2]
            const xx=mat[0]*a+mat[4]*b+mat[8]*c0+mat[12]
            const y=mat[1]*a+mat[5]*b+mat[9]*c0+mat[13]
            const z=mat[2]*a+mat[6]*b+mat[10]*c0+mat[14]
            const ratio=d/(d-(y-height)*sin-z*cos)
            const py=((y-height)*cos-z*sin)*ratio
            sx=Math.max(sx,Math.abs(xx)*ratio)
            sy=Math.max(sy,py);by=Math.max(by,-py)
            minY=Math.min(minY,y)
            if(check&&k%9===0)c.add(at(xx,y,z))
          }
          if(!Number.isFinite(sx+sy+by+minY))throw Error(id+' '+where)
          x.try(sx,where)
          top.try(sy,where)
          bottom.try(by,where)
          low.try(-minY,where)
        })
      }
      let hits=0
      for(const k of cells[0])if(cells[1].has(k))hits++
      overlap.try(hits,where)
    }
  }
  console.log(id.padEnd(10),...[x,top,bottom,low,overlap].map(peak=>peak.str()))
  if(top.value>1||bottom.value>.99)console.log('   top',top.at,'bottom',bottom.at)
  if(x.value>1.39)console.log('   side',x.at)
  if(overlap.value>0)console.log('   pixels',overlap.at)
  if(low.value>.007)console.log('   low',low.at)
}
console.log(frames,'frames')
for(const a of figures.values())a.dispose()
