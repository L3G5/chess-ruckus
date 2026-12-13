import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { boardY } from '../../src/art/table'
import { styles, stubDOM } from '../ru-ensemble-props/rehearse'
import { ids,rig } from './rehearse'

const steps=180
const restore=stubDOM()
const metrics:Record<string,{r:number,low:number,closest:number,when:string,face:string}>={}
let poses=0
for(const style of styles)for(const white of [true,false]){
  const show=rig(style,white),model=show.actors[0]
  const face=new Vector3()
  for(const id of ids)for(const angle of [.35,.54,1.117])for(let i=0;i<=steps;i++) {
    const t=i/steps,meshes=show.pose(id,t,0,angle)
    const sn=Math.sin(angle),cs=Math.cos(angle)
    if(model.mask)face.set(0,-.036,.016).applyMatrix4(model.mask.matrixWorld)
    else face.set(0,style==='festival'?-.062:-.029,style==='festival'?.247:.18).applyMatrix4(model.head.matrixWorld)
    const tag=[style,white?'w':'b',t.toFixed(3),angle].join(' ')
    for(const o of meshes) {
      const g=o.geometry.attributes.position.array,e=o.matrixWorld.elements
      const m=metrics[o.name]??={r:0,low:999,closest:999,when:'',face:''}
      let low=m.low,r=m.r**2,closest=m.closest**2
      for(let j=0;j<g.length;j+=3){
        const x=g[j],y=g[j+1],z=g[j+2]
        const dx=e[0]*x+e[4]*y+e[8]*z+e[12]
        const dy=e[1]*x+e[5]*y+e[9]*z+e[13]
        const dz=e[2]*x+e[6]*y+e[10]*z+e[14]
        low=Math.min(low,dy-boardY)
        r=Math.max(r,dx*dx+dz*dz)
        if((dy-face.y)*sn+(dz-face.z)*cs>-.01){
          const ddy=(dy-face.y)*cs-(dz-face.z)*sn
          closest=Math.min(closest,(dx-face.x)**2+ddy*ddy)
        }
      }
      if(r>m.r**2)Object.assign(m,{r:Math.sqrt(r),when:tag})
      if(closest<m.closest**2)Object.assign(m,{closest:Math.sqrt(closest),face:tag})
      m.low=low
    }
    poses++
  }
  show.dispose()
}
restore()
console.table(metrics)
console.log(poses,'sampled frames')
for(const [name,m] of Object.entries(metrics)){
  assert.ok(m.low>0,name+' through floor')
  assert.ok(m.r<=.5,name+' outside square')
}
