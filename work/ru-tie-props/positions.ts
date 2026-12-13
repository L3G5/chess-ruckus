import { Vector3 } from 'three'
import { styles,stubDOM } from '../ru-ensemble-props/rehearse'
import { right } from './hands'
import { rig } from './rehearse'
const restore=stubDOM()
const xyz=(v:Vector3)=>v.toArray().map(x=>x.toFixed(3)).join(',')
for(const style of styles){
  const show=rig(style,true),model=show.actors[0],a=show.marks[0]
  for(const id of ['fifty-move','insufficient','threefold','stalemate'] as const){
    for(const t of (id==='fifty-move'?[.17,.29,.34,.42,.56,.68,.74,.78,.84]:id==='insufficient'?[.2,.33,.42,.53,.67,.82]:[.18,.32])){
      const objs=show.pose(id,t)
      const mouth=new Vector3()
      if(model.mask)mouth.set(0,-.078,.016).applyMatrix4(model.mask.matrixWorld)
      else mouth.set(0,style==='festival'?-.151:-.082,style==='festival'?.231:.18).applyMatrix4(model.head.matrixWorld)
      const fire=objs.find(m=>m.name==='Trick flame')
      const tip=fire?new Vector3(0,.153,0).applyMatrix4(fire.matrixWorld):new Vector3()
      console.log(style,id,t,'hand',xyz(right(a)),'head',xyz(a.head),'crown',a.head.distanceTo(a.crown).toFixed(3),'mouth',xyz(mouth),'prop',xyz(objs[0].position),'tip',xyz(tip))
    }
  }
  show.dispose()
}
restore()
