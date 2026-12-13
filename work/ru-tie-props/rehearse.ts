import type { Figure } from '../../src/art/carved'
import { Group, Mesh } from 'three'
import type { SetStyle } from '../../src/game/options'
import { boardY } from '../../src/art/table'
import { figure } from '../ru-ensemble-props/rehearse'
import { PlayerMark } from '../ru-ensemble-props/marks'
import { tiePose } from '../ru-tie-acting'
import { tieProps } from './index'

export type Id=keyof typeof tieProps
export const ids=Object.keys(tieProps) as Id[]

export function rig(style:SetStyle,white:boolean) {
  const actors:Figure[]=[figure(style,'k',white),figure(style,'k',!white)]
  const marks=[new PlayerMark(),new PlayerMark()]
  const scene=new Group()
  const routines=new Map(ids.map(id=>{
    const root=new Group()
    scene.add(root)
    return [id,{root,draw:tieProps[id](root)}]
  }))
  const dispose=()=>{
    actors.forEach(model=>model.dispose())
    scene.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose()})
    scene.clear()
  }
  function pose(id:Id,t:number,yaw=0,elevation=.35) {
    actors.forEach((model,i)=>{
      const p=tiePose(id,'k',model.seed,t,i===0,style)
      model.root.position.set(i*1.1*Math.cos(yaw),boardY+p.lift,-i*1.1*Math.sin(yaw))
      const edge=Math.min(1,6*t,6*(1-t))
      model.pose(p,yaw,.63*elevation,0,edge*edge*(3-2*edge))
      marks[i].sample(model,yaw,style)
    })
    const {root,draw}=routines.get(id)!
    root.rotation.y=yaw
    draw(marks[0],marks[1],t,false,42)
    root.updateMatrixWorld(true)
    const meshes:Mesh[]=[]
    root.traverseVisible(o=>{if(o instanceof Mesh)meshes.push(o)})
    return meshes
  }
  return {actors,marks,pose,dispose}
}
