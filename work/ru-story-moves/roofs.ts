import {Mesh,Vector3} from 'three'
import {studio,styles} from './model'
import {Rehearsal} from '../ru-serial-acting/rehearse'

// The crenellations of the two wooden towers and the helmets on both
// human outfits carry a nest at different heights. Measure in head space.
studio(()=>{
  const t=new Rehearsal()
  for(const style of styles)for(const seed of [42,43,6,7]){
    const {actor}=t.frame('stork','setup',.45,style,seed)
    if(process.env.PHOTO) {
      actor.setPhoto('fixture')
      t.frame('stork','setup',.45,style,seed)
    }
    const pt=new Vector3()
    const e=actor.head.matrixWorld.clone().invert()
    const tops=new Array<number>(8).fill(-Infinity)
    actor.head.traverseVisible(m=>{
      if(!(m instanceof Mesh))return
      const vertices=m.geometry.attributes.position
      for(let i=0;i<vertices.count;i++){
        pt.fromBufferAttribute(vertices,i).applyMatrix4(m.matrixWorld).applyMatrix4(e)
        const ring=Math.floor(Math.hypot(pt.x,pt.z)*20)
        if(ring<tops.length)tops[ring]=Math.max(tops[ring],pt.y)
      }
    })
    console.log(style,actor.piece.id,tops.map(n=>Number(n.toFixed(3))).join(' '))
  }
  t.dispose()
})
