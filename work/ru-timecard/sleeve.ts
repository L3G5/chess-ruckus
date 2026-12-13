import { Mesh,Vector3 } from 'three'
import { studio, styles } from '../ru-door-knock/model'
import {setup} from './studio'

const point=new Vector3()
studio(()=>{
  for(const style of styles){
    const {pose,props,rook,dispose}=setup(style,1,41,true,true)
    console.log(style,'    min XY radial clearance to stamp in the shaft, head and foot')
    for(const t of [.163,.233,.34,.402,.459,.50,.605,.664,.728]){
      pose(t)
      const seal=props.root.getObjectByName('Clocking stamp')!
      const inverse=seal.matrixWorld.clone().invert()
      const reach=[1,1,1]
      rook.root.traverseVisible(m=>{
        if(!(m instanceof Mesh)||m===rook.handAnchor(1))return
        const post=inverse.clone().multiply(m.matrixWorld)
        const p=m.geometry.attributes.position
        for(let i=0;i<p.count;i++){
          point.fromBufferAttribute(p,i).applyMatrix4(post)
          const r=Math.hypot(point.x,point.z),y=point.y
          reach[0]=Math.min(reach[0],Math.max(r-.041,.111-y,y-.256))
          reach[1]=Math.min(reach[1],Math.max(r-.093,.278-y,y-.352))
          reach[2]=Math.min(reach[2],Math.max(r-.162,-y,y-.094))
        }
      })
      console.log(t,reach.map(x=>x.toFixed(3)).join(' '))
    }
    dispose()
  }
})
