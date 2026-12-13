import assert from 'node:assert/strict'
import { Mesh, Scene } from 'three'
import { EnsembleProps } from './index'
import { figure, pose, styles, stubDOM } from './rehearse'

const scene=new Scene(), props=new EnsembleProps(scene)
const restore=stubDOM()
const metrics:Record<string,{radius:number,low:number,style:string,t:number,role:string}>={}
let poses=0
for(const style of styles)for(const white of [true,false]) {
  const king=figure(style,'k',!white)
  for(const role of ['n','q','k','b','r','p'] as const){
    const actor=figure(style,role,white)
    for(const mate of [true,false])for(const angle of [.348,.54,1.117])for(let take=0;take<5;take++)for(let i=1;i<51;i++){
      const t=i/51
      pose(actor,style,take,t,true,mate,0,angle)
      pose(king,style,take,t,false,mate,0,angle)
      props.update(take,mate,white?42:33,t,actor,king,0,style)
      scene.updateMatrixWorld(true)
      poses++
      scene.traverseVisible(o=>{
        if(!(o instanceof Mesh))return
        const g=o.geometry.attributes.position.array
        const e=o.matrixWorld.elements
        const airborne=o.name==='Butter and jam' && t>.31 && t<.68
        const label=airborne?'In flight':o.name
        const m=metrics[label]??={radius:0,low:999,style:'',role:'',t:0}
        let low=m.low,r=m.radius**2
        for(let j=0;j<g.length;j+=3){
          const x=g[j],y=g[j+1],z=g[j+2]
          const dx=e[0]*x+e[4]*y+e[8]*z+e[12]
          const dy=e[1]*x+e[5]*y+e[9]*z+e[13]
          const dz=e[2]*x+e[6]*y+e[10]*z+e[14]
          low=Math.min(low,dy)
          r=Math.max(r,(Math.abs(dx)-.55)**2+dz**2)
        }
        if(r>m.radius**2)Object.assign(m,{radius:Math.sqrt(r),style,role,t})
        m.low=low
      })
    }
    actor.dispose()
  }
  king.dispose()
}
console.table(metrics)
console.log(poses,'poses')
restore()
props.dispose()
for(const [name,m] of Object.entries(metrics)){
  assert.ok(m.low>=0,name+' penetrated the board')
  if(name!=='In flight')assert.ok(m.radius<=.5,name+' reached the next square')
}
