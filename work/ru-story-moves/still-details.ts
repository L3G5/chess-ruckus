import {Mesh} from 'three'
import {inside} from '../ru-angle/contact'
import {Rehearsal} from '../ru-serial-acting/rehearse'
import {studio} from './model'
studio(()=>{
  const s=new Rehearsal()
  for(const [id,part,t,style,seed] of [
    ['scales','setup',.75,'modern',7],
    ['scales','move',.8,'modern',43],
    ['ice','middle',.8,'court',43],
    ['elastic','taken',.55,'festival',42],
  ] as const){
    const cast=s.frame(id,part,t,style,seed,.22)
    const a=cast.actor
    a.setPhoto('fixture')
    s.frame(id,part,t,style,seed,.22)
    const tag=(m:Mesh)=>m===a.handAnchor(-1)?'left':m===a.handAnchor(1)?'right':m.name
    a.root.traverseVisible(m=>{
      if(!(m instanceof Mesh))return
      const gap=inside(a,m,true)
      if(gap>.001)console.log(id,style,t,tag(m),m.geometry.attributes.position.count,+gap.toFixed(4),m.position.toArray().map(x=>+x.toFixed(3)))
    })
  }
  s.dispose()
})
