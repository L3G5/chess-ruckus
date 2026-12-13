import { Group, Matrix4, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import { Clay, details, halfPi, part, porcelain, type Point } from '../../src/art/sculpt'
import { finish } from '../../src/art/finish'
import type { SetStyle } from '../../src/game/options'
import type { Pose, Side } from '../choreography/model'
import { phase } from '../choreography/motion'

export const gold = '#fbc569', straw = '#ffe699', bronze = '#b57432', ink = '#23192a'
export const silk = '#fff1c9', ruby = '#c51938', leaf = '#13865f'
export const face:Point = [halfPi,0,0], flat:Point = [0,0,0], across:Point = [0,0,halfPi]
export const sides = [-1,1] as const

/** Rigid subassemblies use the same finishes and lighting as the figures. */
export function make(parent:Object3D, build:(m:Clay)=>void, surface:'enamel'|'metal'|'wood'|'matte'='enamel') {
  const clay = new Clay()
  build(clay)
  const material=surface==='metal'?finish('brass'):surface==='wood'?finish('wood'):
    surface==='matte'?details:porcelain
  const mesh=part(clay.geometry(),material)
  parent.add(mesh)
  return mesh
}

export function reveal(target:Object3D, scale:number) {
  target.visible = scale > .005
  target.scale.setScalar(scale)
}

/** Stage in the moving torso's coordinates. Read the actual articulated palms,
 * including the actor's own reach, rather than estimating IK from glove deltas. */
export class PropFrame {
  readonly head = new Vector3()
  readonly foot = new Vector3()
  floor = 0
  readonly root = new Group()
  private readonly inverse = new Matrix4()
  private readonly left = new Matrix4()
  private readonly right = new Matrix4()
  private readonly hand = new Vector3()
  private readonly other = new Vector3()
  style!:SetStyle
  /** Fixed stage front in the theatre, current board view in live play. */
  facing?:number
  roll = 0
  pitch = 0
  t = 0
  s:Side = 1
  constructor() {
    this.root.matrixAutoUpdate = false
    this.root.visible = false
  }
  get human() { return this.style==='medieval'||this.style==='modern' }
  get plush() { return this.style==='festival' }
  get u() { return phase(this.t,.116,.789) }

  set(actor:Figure,pose:Pose,style:SetStyle,t:number,s:Side,facing?:number) {
    this.roll=pose.roll
    this.pitch=pose.pitch
    this.style=style
    this.facing=facing
    this.t=t
    this.s=s
    this.head.setFromMatrixPosition(actor.head.matrixWorld)
    this.foot.setFromMatrixPosition(actor.root.matrixWorld)
    this.floor=this.foot.y-pose.lift
    this.root.matrix.copy(actor.head.parent!.matrixWorld)
    this.inverse.copy(this.root.matrix).invert()
    this.left.multiplyMatrices(this.inverse,actor.handAnchor(-1).matrixWorld)
    this.right.multiplyMatrices(this.inverse,actor.handAnchor(1).matrixWorld)
    this.root.matrixWorldNeedsUpdate=true
    this.root.visible=true
  }

  palm(side:Side, front=0, up=0, target=this.hand, across=0) {
    return target.set(across,up,front).applyMatrix4(side===-1?this.left:this.right)
  }

  between(front:number,up:number) {
    return this.palm(-1,front,up).lerp(this.palm(1,front,up,this.other),.5)
  }

  grip(model:Object3D, side:Side) {
    // The fingers of the human fist turn inwards. Seat a narrow stem just
    // behind the thumb and a shade forward of the tiny carved knuckles.
    model.position.copy(this.palm(side,this.human?.042:.046,.019))
  }
}

export type Animate = (cue:PropFrame,actor:Figure)=>void
export type Builder = (root:Group)=>Animate

/** A held prop uses one actor's coordinates. A shared object such as a
 * carpet or a shower of coins is built in the space of the whole board. */
export type Props = {
  lead?:Builder
  partner?:Builder
  shared?:(root:Group)=>(lead:PropFrame,partner:PropFrame)=>void
}
