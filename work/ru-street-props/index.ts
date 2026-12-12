import { Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import type { Figure } from '../../src/art/carved'
import type { SetStyle } from '../../src/game/options'
import type { Pose, Side } from '../choreography/model'
import { opposite } from '../choreography/motion'
import { PropFrame } from '../props/frame'
import { heading, sizeOf } from '../ru-props/helpers'
import { snowball, string, keeper } from './winter'
import { pillow } from './down'
import { marks, bublik } from './judges'
import { drum, puppet } from './parade'

/** Grips and facial offsets in each performer's own coordinates. A court
 * pawn's eyes are in an animated inlay with its own angle and depth. */
class Player extends PropFrame {
  readonly face=new Matrix4()
  readonly eyes=new Vector3()
  readonly headInBody=new Vector3()
  readonly look=new Quaternion()
  readonly leftHand=new Vector3()
  readonly rightHand=new Vector3()
  readonly middle=new Vector3()
  view=0
  yaw=0
  size=1
  pose!:Pose

  sample(f:Figure,p:Pose,style:SetStyle,t:number,s:Side,view:number){
    f.root.updateWorldMatrix(true,true)
    this.set(f,p,style,t,s,view)
    this.pose=p
    this.view=view
    this.yaw=heading(this.root.matrix)
    this.size=sizeOf(this)
    this.palm(-1,0,0,this.leftHand)
    this.palm(1,0,0,this.rightHand)
    this.middle.lerpVectors(this.leftHand,this.rightHand,.5)
    this.face.copy(f.head.matrix)
    this.headInBody.copy(f.head.position)
    this.look.copy(f.head.quaternion)
    if(f.mask){
      this.face.multiply(f.mask.matrix)
      this.look.multiply(f.mask.quaternion)
    }
    this.eyes.set(0,this.human?0:.009,this.human?.14:this.plush?.214:0).applyMatrix4(this.face)
  }

  get wrist(){return this.s===1?this.rightHand:this.leftHand}
  get eyeX(){return this.plush?.086:this.human?.058:.067}
  get cheek(){return this.human?.054:this.plush?.067:.061}

  wear(group:Group){
    group.matrixAutoUpdate=false
    group.matrix.copy(this.root.matrix)
    group.matrixWorldNeedsUpdate=true
  }
}

type Pair<T>=readonly [T,T]
type Draw=(t:number,a:Player,b:Player)=>void
export type Build=(root:Group)=>Draw
const makers:Record<string,Build>={snowball,string,keeper,pillow,marks,bublik,drum,puppet}
type Routine={root:Group,draw:Draw}

/** The two figures may be any distance apart and face in any direction.
 * Parent this group at the world origin, beside the performers. */
export class StreetProps {
  readonly root=new Group()
  private readonly a=new Player()
  private readonly b=new Player()
  private readonly cache=new Map<string,Routine>()
  private current?:Routine

  clear(){
    if(this.current)this.current.root.visible=false
    this.current=undefined
  }

  update(id:string,t:number,roles:Pair<Figure>,poses:Pair<Pose>,style:SetStyle,viewYaw:number,side:Side=1){
    this.clear()
    if(!(t>0&&t<1)||!Object.hasOwn(makers,id))return
    let routine=this.cache.get(id)
    if(!routine){
      const root=new Group()
      root.name=id
      routine={root,draw:makers[id](root)}
      this.root.add(root)
      this.cache.set(id,routine)
    }
    this.a.sample(roles[0],poses[0],style,t,side,viewYaw)
    this.b.sample(roles[1],poses[1],style,t,opposite(side),viewYaw)
    routine.draw(t,this.a,this.b)
    routine.root.visible=true
    this.current=routine
  }

  dispose(){
    this.clear()
    this.root.traverse(o=>{if(o instanceof Mesh)o.geometry.dispose()})
    this.cache.clear()
    this.root.clear()
  }
}
