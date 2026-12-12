import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import { specials } from '../ru-variants'
import { variantPose } from '../ru-variant-acting'
import { duo } from '../ru-variant-acting/cast'

export const styles=['court','festival','modern','medieval'] as const
export type Show=typeof specials[number]

export class Cast {
  private figures=new Map<string,Figure>()
  private companies=new Map<string,ReturnType<typeof duo>>()
  take(scene:Show,time:number,style:SetStyle,seed:number,floor=0){
    const line=Math.min(scene.lines.length-1,Math.floor(time)), t=time-line
    const company=scene.id+(seed%2)
    if(!this.companies.has(company))this.companies.set(company,duo(scene.id,scene.cast,seed%2===0))
    const pair=this.companies.get(company)!
    const at=(i:0|1)=>{
      const piece=pair[i]
      const key=i+style+piece.id+piece.role
      let figure=this.figures.get(key)
      if(!figure){
        figure=style==='court'?new Carved(piece):style==='festival'?new Puppet(piece):new Player(piece,style)
        this.figures.set(key,figure)
      }
      const pose=variantPose(scene.id,i,line,t,seed)
      figure.root.position.set((i-.5)*1.14,floor+pose.lift,0)
      figure.pose(pose,0,.348*.63+.016,0,1)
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
