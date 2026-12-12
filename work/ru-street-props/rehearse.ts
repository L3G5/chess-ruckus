import { Carved,type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import type { Side } from '../choreography/model'
import { player } from '../ru-acting/cast'
import { street } from '../ru-street'
import { streetPose } from '../ru-street-acting'

export const styles=['court','festival','modern','medieval'] as const
export const marks={
  snowball:.71,string:.28,keeper:.42,pillow:.525,marks:.325,bublik:.33,drum:.192,puppet:.663,
}
export type Prop=keyof typeof marks
export const ids=Object.keys(marks) as Prop[]

export class Cast{
  private figures=new Map<string,Figure>()
  take(id:string,t:number,style:SetStyle,seed=43,bearing=Math.PI/2,spacing=1,yaw=0,elev=.348){
    const royal=street.mock.some(s=>s.id===id)
    const side:Side=bearing>=0?1:-1
    const at=(i:0|1)=>{
      const piece=player(i&&royal?'q':'p',royal?seed%2===1:i!==seed%2,i===0)
      const key=i+style+piece.id
      let f=this.figures.get(key)
      if(!f){
        f=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
        this.figures.set(key,f)
      }
      const pose=streetPose(id,i,t,i?side===1?-1:1:side,seed)
      const edge=Math.min(1,6*t,6*(1-t)), d=(i-.5)*spacing
      f.root.position.set(d*Math.sin(yaw+bearing),pose.lift,d*Math.cos(yaw+bearing))
      f.pose(pose,yaw,.63*elev+.032*d*Math.cos(bearing),i?bearing-side*Math.PI:bearing,edge*edge*(3-2*edge))
      return {f,pose}
    }
    const a=at(0),b=at(1)
    return {cast:[a.f,b.f] as const,poses:[a.pose,b.pose] as const,side}
  }
  dispose(){
    for(const f of this.figures.values())f.dispose()
    this.figures.clear()
  }
}
