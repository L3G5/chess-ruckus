import { Carved, type Figure } from '../../src/art/carved'
import { Player } from '../../src/art/player'
import { Puppet } from '../../src/art/puppet'
import type { SetStyle } from '../../src/game/options'
import { sampleMove, sampleVictim, type MoveSpec, type Role } from '../choreography'
import { StageProps } from '../props'
import { player } from '../ru-acting/cast'
import { presentInstrument } from '../ru-staging/knights'

export function specFor(id:string, seed:number): MoveSpec {
  const role = id[0] as Role
  return {
    role, captured:id[1] as Role, seed, interlude:true,
    distance:role==='n'?Math.sqrt(5):role==='p'||role==='b'?Math.SQRT2:1,
  }
}

/** Simulates the stage's pose and props pass, including reversed board order. */
export class Rehearsal {
  readonly props = new StageProps()
  private figures = new Map<string,Figure>()
  private actor(role:Role, style:SetStyle, first:boolean, seed:number) {
    const piece=player(role,first,(seed%2===0)!==first)
    const key=style+piece.id
    if(!this.figures.has(key)) this.figures.set(key, style==='festival' ? new Puppet(piece)
      :style==='court' ? new Carved(piece) : new Player(piece,style))
    return this.figures.get(key)!
  }
  pose(spec:MoveSpec, t:number, style:SetStyle, reverse=false, bearing=Math.PI/2, elevation=.348) {
    this.props.clear()
    const mover=this.actor(spec.role,style,true,spec.seed)
    const victim=this.actor(spec.captured!,style,false,spec.seed)
    const x=Math.sin(bearing), z=Math.cos(bearing)
    for(const model of reverse?[victim,mover]:[mover,victim]){
      const other=model===victim
      const pose=(other?sampleVictim:sampleMove)(spec,t)
      const aim=other?bearing+(bearing>0?-Math.PI:Math.PI):bearing
      const forward=other?0:(pose.advance-1)*spec.distance
      const side=pose.side*(other?-1:1)
      model.root.position.set(x*forward+z*side,pose.lift,z*forward-x*side)
      const presentation=other?undefined:presentInstrument(spec,t,pose,aim)
      model.pose(presentation?.pose??pose,0,elevation*.63+model.root.position.z*.032,presentation?.bearing??aim,1)
      model.root.updateMatrixWorld(true)
      this.props.update(spec,t,model,presentation?.pose??pose,style,other,0)
    }
    this.props.root.updateMatrixWorld(true)
    return {mover,victim}
  }
  dispose() {
    this.props.dispose()
    for (const model of this.figures.values()) model.dispose()
    this.figures.clear()
  }
}
