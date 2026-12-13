import { Group, Matrix4, Vector3, type Object3D } from 'three'
import { Cameo } from '../../src/art/cameo'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Gesture, Pose, Side } from '../choreography/model'
import { beat, clamp, glove } from '../choreography/motion'
import type { serials } from '../ru-serials'

export type Moment='setup'|'middle'|'move'|'take'|'taken'|'check'
export type Story=typeof serials[number]
export type Name=Story['id']
export type Act=(p:Pose,f:Beat)=>void
export type Builder=(root:Group)=>(a:Actor,f:Beat)=>void
export type Routine={act:Act,build:Builder}
export type Section=Partial<Record<Name,Routine>>

export class Beat {
  readonly setup:boolean
  readonly middle:boolean
  readonly move:boolean
  readonly take:boolean
  readonly last:boolean
  readonly visible:number
  readonly presence:number
  constructor(readonly t:number,readonly moment:Moment){
    this.setup=moment==='setup'
    this.middle=moment==='middle'
    this.move=moment==='move'
    this.take=moment==='take'
    this.last=moment==='taken'||moment==='check'
    this.visible=beat(t,.054,.184,.817,.953)
    this.presence=beat(t,0,.155,.826,1)
  }
}

/** Hand target in model coordinates, before the actor's own height and
 * sleeve adjustments. Keep a prop at the posed palm rather than the target. */
export function arm(p:Pose,side:Side,x:number,y:number,z:number,roll=0,gesture:Gesture='open'){
  const h=glove(p,side)
  h.x=x-side*.3
  h.y=y-.378
  h.z=z-.104
  h.roll=roll
  h.gesture=gesture
}

export class Actor {
  readonly left=new Vector3()
  readonly right=new Vector3()
  readonly middle=new Vector3()
  readonly head=new Matrix4()
  readonly face=new Matrix4()
  readonly print=new Matrix4()
  portrait=false
  private readonly torso=new Matrix4()
  private readonly inverse=new Matrix4()
  private readonly wrist=new Matrix4()
  style!:SetStyle
  pose!:Pose
  tilt=0
  get human(){return this.style==='modern'||this.style==='medieval'}
  get carved(){return this.style==='court'}
  get puppet(){return this.style==='festival'}

  set(stage:Group,actor:Figure,pose:Pose,style:SetStyle){
    this.style=style
    this.pose=pose
    actor.root.updateWorldMatrix(true,true)
    stage.matrix.copy(actor.root.matrixWorld)
    stage.matrix.elements[13]-=pose.lift
    stage.matrixWorldNeedsUpdate=true
    this.inverse.copy(stage.matrix).invert()
    this.head.multiplyMatrices(this.inverse,actor.head.matrixWorld)
    const face=actor.mask??actor.head
    this.face.multiplyMatrices(this.inverse,face.matrixWorld)
    const cameo=face.children.find(x=>x instanceof Cameo)
    this.portrait=!!cameo
    if(cameo)this.print.multiplyMatrices(this.inverse,cameo.matrixWorld)
    this.torso.multiplyMatrices(this.inverse,actor.head.parent!.matrixWorld)
    this.palm(this.left,actor.handAnchor(-1))
    if(this.human&&pose.left.grasp){
      // Axis of the closed fingers in the moving hand's own coordinates.
      this.left.set(0,.042,.047).applyMatrix4(this.wrist)
    }
    this.palm(this.right,actor.handAnchor(1))
    this.middle.copy(this.left).lerp(this.right,.5)
    const pitch=this.carved?-(actor.mask?.rotation.x??0)/1.29:
      this.human?(pose.headPitch*.78-actor.head.rotation.x)/.95:pose.headPitch-actor.head.rotation.x
    this.tilt=clamp((pitch-.21)/(this.human?.382:.632))
  }
  private palm(point:Vector3,hand:Object3D){
    this.wrist.multiplyMatrices(this.inverse,hand.matrixWorld)
    if(this.human){
      // Palm twist switches as the fingers open. Use the torso's forward
      // direction to keep a continuous socket on the moving wrist.
      const e=this.torso.elements
      point.setFromMatrixPosition(this.wrist)
      point.x+=.012*e[4]+.032*e[8]
      point.y+=.012*e[5]+.032*e[9]
      point.z+=.012*e[6]+.032*e[10]
    }else point.set(0,.016,.037).applyMatrix4(this.wrist)
  }
}

export function wear(part:Object3D,basis:Matrix4,x:number,y:number,z:number,
  size:number,pitch=0,yaw=0,roll=0){
  part.matrixAutoUpdate=false
  part.visible=size>.005
  part.position.set(x,y,z)
  part.rotation.set(pitch,yaw,roll,'YXZ')
  part.scale.setScalar(Math.max(.0001,size))
  part.updateMatrix()
  part.matrix.premultiply(basis)
  part.matrixWorldNeedsUpdate=true
}
