import { CircleGeometry, Group, Mesh, MeshBasicMaterial, MeshPhongMaterial } from 'three'
import { tilt, lookAcross, lookUpOrDown } from '../../work/ru-eyeline'
import { portrait } from '../../work/portraits/index'
import { appearanceKey, companyFor, standIn } from '../../work/writers-room/cast'
import { createPosition } from '../../work/chess/fen'
import { wardrobe } from '../../work/wardrobe/index'
import type { Color, Piece, Role } from '../../work/chess/types'
import type { Pose } from '../../work/choreography/model'
import type { Figure } from './carved'
import { humanEyeY, type Era, type Portrait, type Wardrobe } from './humans'
import { cast, part } from './sculpt'
import { brass, ivory } from './turning'
import { finish } from './finish'
import { hashId } from './puppet'
import { Cameo } from './cameo'
import { paintTexture } from './table'
import { glyphs } from '../ui/icons'

const share=new Map<string, MeshBasicMaterial|MeshPhongMaterial>()
const medalDisc=new CircleGeometry(.135,36)
// A shared datum for the face, photo mount, headwear and head-borne props.
// The neck's base stretches with the torso. The skull stays rigid.
const headScale=.91,neckSet=.017,chinForward=.008
const scale:Record<Role,number>={p:.87,r:1,b:1,n:1,q:1.027,k:1.07}

function insignia(role:Role,color:Color,close:boolean) {
  const tag=role+color+Number(close)
  let mat=share.get(tag)
  if(!mat) {
    const map=paintTexture(192,192,ctx=>{
      ctx.fillStyle='#e6be6c'
      ctx.fillRect(0,0,192,192)
      ctx.beginPath()
      ctx.arc(96,96,87,0,Math.PI*2)
      ctx.fillStyle=color==='w'?'#fff8e4':'#070913'
      ctx.fill()
      ctx.fillStyle=color==='w'?'#381f11':'#ffedbb'
      ctx.font='bold 161px "DejaVu Sans", "Segoe UI Symbol", serif'
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.fillText(glyphs[role],96,100)
    })
    mat=close?new MeshPhongMaterial({map,emissiveMap:map,emissive:0x494645,
      color:0xd3d0cc,specular:0x363020,shininess:33}):new MeshBasicMaterial({map})
    share.set(tag,mat)
  }
  return new Mesh(medalDisc,mat)
}

// appearanceKey resolves a shuffled back rank to the performer's original
// company. Keep the same casting when a pawn changes job or boards.
const company=companyFor([createPosition('bughouse'),createPosition('bughouse',518,'B')])
const feminineCast=new Set([
  'Nell','Dot','Kit','Winnie','Rita','Velvet',
  'Vee','Sal','Mae','Cal','Una','Julep','Agnes','Fern','Sopra',
  'Max','Gail','Lena','Taffeta',
  'Rob','Ted','Val','Fay','Dolly','Pearl','Soot','Encore',
])

export function appearance(piece:Piece,era:Era) {
  const id=appearanceKey(piece)
  const actor=company.get(id)??standIn(piece)
  const feminine=feminineCast.has(actor.name)
  let seed=hashId(id)
  seed=Math.imul(seed^(seed>>>16),0x45d9f3b)
  seed=Math.imul(seed^(seed>>>16),0x45d9f3b)
  return {piece,era,feminine,seed:(seed^(seed>>>16))>>>0}
}

export class Player implements Figure {
  readonly root=new Group()
  readonly head=new Group()
  readonly seed:number
  private readonly shell=new Group()
  private readonly face:Portrait
  private readonly dress:Wardrobe
  private readonly medallion:Mesh
  private readonly turn:number
  private url?:string
  private photo?:Cameo

  constructor(readonly piece:Piece,era:Era,private readonly close=false) {
    const person=appearance(piece,era)
    const {color,role}=piece
    this.seed=person.seed
    this.turn=((this.seed%137)/137-.5)*.24
    this.face=portrait(person)
    this.dress=wardrobe(person,this.face.skin)
    this.head.position.set(0,humanEyeY[role]-neckSet,.023+chinForward)
    this.head.scale.setScalar(headScale)
    this.head.add(this.face.root,this.dress.hat)
    const plinth=cast('pedestal'+color,m=>{
      const c=ivory[color]
      m.lathe(c.inset,[[0,.003],[.309,.006],[.32,.022],[.309,.039],[0,.042]])
      m.lathe(c.body,[[.306,.02],[.336,.037],[.349,.063],[.348,.083],[.34,.094],
        [.326,.105],[.299,.138],[.277,.142],[.26,.171],[0,.18]])
      m.lathe(c.raised,[[.27,.136],[.28,.145],[.276,.153],[.239,.182],[0,.19]])
    })
    const badge=close ? .645 : 1, y=close ? .131 : .158, z=close ? .307 : .321
    const metal=cast('brass-edge'+badge,m=>{
      m.ring(brass,[0,.095,0],.338,.007)
      m.ring(brass,[0,.03,0],.327,.006)
      // A turned brass setting joins the enamel disc to the sloped base.
      // Bake it with the other metalwork to keep the same number of draws.
      const r=.135*badge
      m.lathe('#aa8243',[[0,-.071],[r*.55,-.071],[r*.78,-.039],[r,-.016],
        [r+.005,-.01],[r+.005,-.003],[r,-.001],[0,-.001]],
        [0,y,z],[Math.PI/2-.77,0,0],36)
      m.ring(brass,[0,y,z],r,.005,[-.77,0,0],40)
    })
    this.medallion=insignia(role,color,close)
    this.medallion.scale.setScalar(badge)
    this.medallion.position.set(0,y,z)
    this.medallion.rotation.x=-.77
    this.shell.add(part(plinth,finish('wood')),part(metal,finish('brass'),false),this.medallion,this.dress.body,this.head)
    this.root.add(this.shell)
  }

  takePhoto(url:string) {
    if(this.url!==url)return
    const detached=this.photo
    this.photo=undefined
    this.url=undefined
    return detached?.removeFromParent()
  }

  setPhoto(url?:string,previous?:Cameo) {
    if(this.url===url)return
    this.url=url
    this.photo?.dispose()
    this.photo=undefined
    this.face.mask(!!url)
    this.dress.hat.rotation.x=url?-.19:0
    this.dress.hat.scale.z=url ? .953 : 1
    if(!url)return
    this.photo=previous?.fit(.169)??new Cameo(url,.169)
    this.photo.position.set(0,-.027,.197)
    this.photo.rotation.x=.07
    this.head.add(this.photo)
  }

  pose(p:Pose,yaw:number,lookUp:number,bearing=0) {
    this.root.visible=p.scale>.002
    this.root.rotation.y=yaw+p.aim*bearing
    const scaleY=1+(p.stretch-1)*.73
    const size=p.scale*scale[this.piece.role],width=1/Math.sqrt(scaleY)
    // All the movement in the chest and shoulders still reaches the
    // choreographed hand marks, but a helmet, base and face stay rigid.
    this.shell.scale.setScalar(size)
    this.dress.body.scale.set(width,scaleY,width)
    const sink=Math.min(0,.18-.142*scaleY)
    this.dress.body.position.y=sink
    const tuck=Math.max(0,1-scaleY)
    const eyes=humanEyeY[this.piece.role]*scaleY+sink-tuck*.085-neckSet*Math.min(1,scaleY)
    this.head.position.set(0,eyes,.023*width+chinForward)
    this.head.scale.setScalar(headScale*Math.min(1,scaleY/.6))
    this.shell.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
    const angle=tilt(lookUp,this.piece.role==='p',!!this.photo,this.close)
    this.head.rotation.set(-angle+p.headPitch*.78,this.turn+p.headYaw,p.headRoll*.84,'YXZ')
    if(!this.photo)this.face.express(p.face,p.blink,lookAcross(p,bearing),lookUpOrDown(p))
    this.dress.gesture(p)
  }

  handAnchor(side:-1|1){ return this.dress.handAnchor(side) }

  dispose(){
    this.setPhoto()
    this.face.dispose?.()
    this.root.removeFromParent()
  }
}
