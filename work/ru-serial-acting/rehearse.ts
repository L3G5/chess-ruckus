import { Carved,type Figure } from '../../src/art/carved'
import { Puppet } from '../../src/art/puppet'
import { Player } from '../../src/art/player'
import type { SetStyle } from '../../src/game/options'
import type { Role } from '../choreography/model'
import { player } from '../ru-acting/cast'
import { serials } from '../ru-serials'
import { serialPose, SerialProps, type Moment } from './index'
import type { Name } from './stage'

export const styles=['festival','court','medieval','modern'] as const
export function moments(role:Role):Moment[]{
  return ['setup','middle','move','take',role==='k'?'check':'taken']
}
const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
export function mockCanvas(){
  Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})
}

export class Rehearsal{
  readonly props=new SerialProps()
  private cast=new Map<string,Figure>()
  frame(id:Name,moment:Moment,t:number,style:SetStyle='festival',seed=43,elevation=.348,yaw=0,floor=0){
    const {role}=serials.find(s=>s.id===id)!
    const piece=player(role,seed%2===1,seed%3===0)
    const key=piece.id+style
    if(!this.cast.has(key))this.cast.set(key,
      style==='festival'?new Puppet(piece):style==='court'?new Carved(piece):new Player(piece,style))
    const actor=this.cast.get(key)!
    const pose=serialPose(id,moment,t,seed)
    actor.root.position.set(0,floor+pose.lift,0)
    actor.pose(pose,yaw,Math.min(.9,.63*elevation),0,1)
    this.props.update(id,moment,t,actor,pose,style)
    this.props.root.updateMatrixWorld(true)
    if(t<.065||t>.94)actor.root.updateMatrixWorld(true)
    return {actor,pose}
  }
  dispose(){
    this.props.dispose()
    for(const actor of this.cast.values())actor.dispose()
    this.cast.clear()
  }
}
