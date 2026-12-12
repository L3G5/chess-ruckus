import { Group, Matrix4, Vector3, type Object3D } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Side } from '../choreography/model'
import type { anecdotes } from '../anekdot'

/** All points are in board units relative to the midpoint of the players' feet.
 * The frame owns the vectors. Read them or copy them before applying offsets. */
export class Performer {
  readonly inside=new Vector3()
  readonly outside=new Vector3()
  readonly middle=new Vector3()
  readonly face=new Matrix4()
  readonly head=new Matrix4()
  style!:SetStyle
  constructor(readonly s:Side){}
  get human(){return this.style==='medieval'||this.style==='modern'}

  set(origin:Vector3,actor:Figure,style:SetStyle) {
    this.style=style
    this.palm(this.inside,actor.handAnchor(this.s),origin)
    this.palm(this.outside,actor.handAnchor(this.s===1?-1:1),origin)
    this.middle.copy(this.inside).lerp(this.outside,.5)
    local(this.face,actor.mask??actor.head,origin)
    local(this.head,actor.head,origin)
  }

  private palm(point:Vector3,hand:Object3D,origin:Vector3){
    // Human wrist twist jumps on a fist-to-palm change. Keep the grip a
    // little forward of the wrist in the continuous torso frame instead.
    if(this.human){
      point.setFromMatrixPosition(hand.matrixWorld)
      const e=hand.parent!.matrixWorld.elements
      point.x+=.013*e[4]+.034*e[8]
      point.y+=.013*e[5]+.034*e[9]
      point.z+=.013*e[6]+.034*e[10]
    }else point.set(0,.016,.04).applyMatrix4(hand.matrixWorld)
    point.sub(origin)
  }
}

function local(m:Matrix4,o:Object3D,origin:Vector3){
  m.copy(o.matrixWorld)
  m.elements[12]-=origin.x
  m.elements[13]-=origin.y
  m.elements[14]-=origin.z
}

export type Build = (root:Group)=>(time:number,a:Performer,b:Performer)=>void
export type Scene = typeof anecdotes[number]['id']
export type Book = Partial<Record<Scene,Build>>
