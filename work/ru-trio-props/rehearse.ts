import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import { trios } from '../ru-trios'
import { trioOffset, trioPose } from '../ru-trio-acting'
import { player } from '../ru-acting/cast'

const seats=[0,1,2] as const
export const styles=['court','festival','modern','medieval'] as const
export type Show=typeof trios[number]

export class Cast {
  private figures=new Map<string,Figure>()
  take(scene:Show,time:number,style:SetStyle,seed:number,floor=0){
    const line=Math.min(scene.lines.length-1,Math.floor(time)), t=time-line
    const at=(i:typeof seats[number])=>{
      const piece=player(scene.cast[i],scene.teams[i]==='w',scene.cast[0]===scene.cast[2]||seed===43?i===2:(i+seed)%2===1)
      const key=i+style+piece.id
      let figure=this.figures.get(key)
      if(!figure){
        figure=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
        this.figures.set(key,figure)
      }
      const pose=trioPose(scene.id,i,line,t,seed)
      const [x,z]=trioOffset(scene.id,i,line,t,seed)
      figure.root.position.set((i-1)*1.14+x,floor+pose.lift,z)
      figure.pose(pose,0,.348*.63+.032*z,0,1)
      return {figure,pose}
    }
    const [a,b,c]=seats.map(at)
    return {line,t,cast:[a.figure,b.figure,c.figure] as const, poses:[a.pose,b.pose,c.pose] as const}
  }
  dispose(){
    for(const f of this.figures.values())f.dispose()
    this.figures.clear()
  }
}
