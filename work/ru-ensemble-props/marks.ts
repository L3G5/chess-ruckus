import { Matrix4, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Role, Side } from '../choreography/model'
import { mirror, opposite } from '../choreography/motion'

export type Routine=(a:PlayerMark,b:PlayerMark,t:number,mate:boolean,seed:number)=>void

/** Work in the same fixed heading as the performers. Using the hands after
 * posing preserves each actor's early or late entrance on the common cue. */
export class PlayerMark {
  private readonly view=new Matrix4()
  readonly foot=new Vector3()
  readonly lead=new Vector3()
  readonly trail=new Vector3()
  readonly head=new Vector3()
  readonly crown=new Vector3()
  role!:Role
  side!:Side

  sample(f:Figure,yaw:number,style:SetStyle) {
    f.root.updateMatrixWorld(true)
    this.side=mirror(f.seed)
    this.role=f.piece.role
    const v=this.view.makeRotationY(-yaw)
    this.foot.setFromMatrixPosition(f.root.matrixWorld).applyMatrix4(v)
    this.lead.setFromMatrixPosition(f.handAnchor(this.side).matrixWorld).applyMatrix4(v)
    this.trail.setFromMatrixPosition(f.handAnchor(opposite(this.side)).matrixWorld).applyMatrix4(v)
    this.head.setFromMatrixPosition(f.head.matrixWorld).applyMatrix4(v)
    // The velvet cap, just below the cross, moves with the head. The
    // lacquer king has a turned boss at the same place.
    const h=style==='court'?.137:style==='festival'?.41:.281
    this.crown.set(0,h,0).applyMatrix4(f.head.matrixWorld).applyMatrix4(v)
  }

  /** Keep edges in the owner's square even on a diagonal file. */
  limit(p:Vector3,r:number) {
    const x=p.x-this.foot.x,z=p.z-this.foot.z
    const d=Math.hypot(x,z)
    if(d>r){
      p.x=this.foot.x+x*r/d
      p.z=this.foot.z+z*r/d
    }
  }
}
