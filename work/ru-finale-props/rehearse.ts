import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import { finales } from '../ru-finales'
import { finaleOffset, finalePose } from '../ru-finale-acting'
import { player } from '../ru-acting/cast'

export const styles=['court','festival','modern','medieval'] as const
export type Show=typeof finales[number]

export class Cast {
  private figures=new Map<string,Figure>()
  take(scene:Show,time:number,style:SetStyle,seed:number,floor=0){
    const line=Math.min(scene.lines.length-1,Math.floor(time)), t=time-line
    const at=(i:0|1)=>{
      const piece=player(scene.cast[i],i!==seed%2,(i+seed)%2===1)
      const key=i+style+piece.id
      let figure=this.figures.get(key)
      if(!figure){
        figure=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
        this.figures.set(key,figure)
      }
      const pose=finalePose(scene.id,i,line,t,seed)
      const [x,z]=finaleOffset(scene.id,i,line,t,seed)
      figure.root.position.set((i-.5)*1.14+x,floor+pose.lift,z)
      figure.pose(pose,0,.348*.63+.032*(z+.5),0,1)
      return {figure,pose}
    }
    const a=at(0),b=at(1)
    return {line,t,cast:[a.figure,b.figure] as const, poses:[a.pose,b.pose] as const}
  }
  dispose(){
    for(const f of this.figures.values())f.dispose()
    this.figures.clear()
  }
}
