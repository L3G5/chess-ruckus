import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import type { Pose, Role } from '../choreography'
import { anecdotes } from '../anekdot'
import { player } from '../ru-acting/cast'
import { sketchPose } from '../ru-acting'

const pen={beginPath(){},arc(){},fill(){},fillText(){},fillRect(){}}
export function mockCanvas() {
  Object.assign(globalThis,{document:{createElement:()=>({getContext:()=>pen})}})
}
export const styles = ['court','festival','modern','medieval'] as const

/** Stage for measuring a single broadside take in node. */
export class Cast {
  private figures=new Map<string,Figure>()
  private actor(role:Role,style:SetStyle,seed:number,left:boolean) {
    const piece=player(role,left===(seed%2!==0),left===(seed%3!==0))
    const key=piece.id+style
    if(!this.figures.has(key)){
      const model= style==='festival'?new Puppet(piece):style==='court'?new Carved(piece):new Player(piece,style)
      this.figures.set(key,model)
    }
    return this.figures.get(key)!
  }
  take(id:string, t:number, style:SetStyle='festival', seed=43, floor=0) {
    const scene=anecdotes.find(s=>s.id===id)!
    const line=Math.min(scene.lines.length-1,Math.floor(t))
    const poses:[Pose,Pose]=[sketchPose(id,0,line,t-line,1,seed),sketchPose(id,1,line,t-line,-1,seed)]
    const cast:[Figure,Figure]=[this.actor(scene.pair[0],style,seed,true),this.actor(scene.pair[1],style,seed,false)]
    for(const i of [0,1] as const) {
      const s=i===0?1:-1
      cast[i].root.position.set(-s*.57,floor+poses[i].lift,0)
      cast[i].pose(poses[i],0,.348*.63,s*Math.PI/2,1)
    }
    return {cast,poses,line,t:t-line,style,seed}
  }
  dispose(){
    for(const actor of this.figures.values())actor.dispose()
    this.figures.clear()
  }
}
