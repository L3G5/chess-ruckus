import assert from 'node:assert/strict'
import { Matrix4,Vector3 } from 'three'
import { Cameo } from '../../src/art/cameo'
import { stubDOM,styles } from '../ru-ensemble-props/rehearse'
import { ids,rig } from './rehearse'

// Project each vertex onto the portrait plane along the viewer's line of sight.
// Radius one is the rim. The circle's centre must remain clear in the standard views.
const steps=180
const restore=stubDOM()
let n=0
const results:Record<string,{radius:number,mark:number,angle:number,style:string}>={}
for(const style of styles)for(const white of [true,false]) {
  const show=rig(style,white),actor=show.actors[0]
  actor.setPhoto('rehearsal')
  let cameo!:Cameo
  actor.head.traverse(o=>{if(o instanceof Cameo)cameo=o})
  assert.ok(cameo)
  const inv=new Matrix4(),heading=new Vector3(),space=new Matrix4()
  for(const id of ids)for(const angle of [.35,.54,1.117])for(let i=1;i<steps;i++){
    const t=i/steps
    const meshes=show.pose(id,t,0,angle)
    inv.copy(cameo.matrixWorld).invert()
    heading.set(0,Math.sin(angle),Math.cos(angle)).transformDirection(inv)
    const sx=heading.x/heading.z,sy=heading.y/heading.z
    for(const o of meshes){
      const g=o.geometry.attributes.position.array,e=space.multiplyMatrices(inv,o.matrixWorld).elements
      const m=results[o.name]??={radius:2,mark:0,angle:0,style:''}
      let r=m.radius**2
      for(let j=0;j<g.length;j+=3){
        const x=g[j],y=g[j+1],z=g[j+2]
        const dz=e[2]*x+e[6]*y+e[10]*z+e[14]
        if(dz<=0)continue
        const dx=e[0]*x+e[4]*y+e[8]*z+e[12]-sx*dz
        const dy=e[1]*x+e[5]*y+e[9]*z+e[13]-sy*dz
        r=Math.min(r,dx*dx+dy*dy)
      }
      if(r<m.radius**2)Object.assign(m,{radius:Math.sqrt(r),style,mark:t,angle})
    }
    n++
  }
  show.dispose()
}
restore()
console.table(results)
console.log(n,'frames')
for(const [name,m] of Object.entries(results))assert.ok(m.radius>=1,name+' inside portrait')
