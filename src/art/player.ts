import { CircleGeometry, Group, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader } from 'three'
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
import { changed } from './load'
import { paintTexture } from './table'
import { glyphs } from '../ui/icons'

const share=new Map<string, MeshBasicMaterial>()
const medalDisc=new CircleGeometry(.135,36)
const photoDisc=new CircleGeometry(.18,48)
const loader=new TextureLoader()
const scale:Record<Role,number>={p:.87,r:1,b:1,n:1,q:1.027,k:1.07}

function insignia(role:Role,color:Color) {
  const tag=role+color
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
    mat=new MeshBasicMaterial({map})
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
  private rim?:Mesh
  private photo?:Mesh<typeof photoDisc, MeshBasicMaterial>

  constructor(readonly piece:Piece,era:Era) {
    const person=appearance(piece,era)
    const {color,role}=piece
    this.seed=person.seed
    this.turn=((this.seed%137)/137-.5)*.24
    this.face=portrait(person)
    this.dress=wardrobe(person,this.face.skin)
    this.head.position.set(0,humanEyeY[role],.023)
    this.head.add(this.face.root,this.dress.hat)
    const plinth=cast('pedestal'+color,m=>{
      const c=ivory[color]
      m.lathe(c.inset,[[0,.003],[.309,.006],[.32,.022],[.309,.039],[0,.042]])
      m.lathe(c.body,[[.306,.02],[.336,.037],[.349,.063],[.348,.083],[.34,.094],
        [.326,.105],[.299,.138],[.277,.142],[.26,.171],[0,.18]])
      m.lathe(c.raised,[[.27,.136],[.28,.145],[.276,.153],[.239,.182],[0,.19]])
    })
    const metal=cast('brass-edge',m=>{
      m.ring(brass,[0,.095,0],.338,.007)
      m.ring(brass,[0,.03,0],.327,.006)
    })
    this.medallion=insignia(role,color)
    this.medallion.position.set(0,.158,.321)
    this.medallion.rotation.x=-.77
    this.shell.add(part(plinth,finish('wood')),part(metal,finish('brass'),false),this.medallion,this.dress.body,this.head)
    this.root.add(this.shell)
  }

  setPhoto(url?:string) {
    if(this.url===url) return
    this.url=url
    if(this.photo){
      this.photo.material.map?.dispose()
      this.photo.material.dispose()
      this.photo.removeFromParent()
      this.photo=undefined
    }
    if(this.rim) this.rim.visible=!!url
    if(!url) return
    const map=loader.load(url,changed)
    map.colorSpace=SRGBColorSpace
    this.photo=new Mesh(photoDisc,new MeshBasicMaterial({map}))
    this.photo.position.set(0,-.006,.217)
    this.photo.rotation.x=-.28
    this.head.add(this.photo)
    if(!this.rim){
      this.rim=part(cast('humanRim',m=>m.ring(brass,[0,0,0],.179,.012,[0,0,0],40)),finish('brass'),false)
      this.rim.position.set(0,-.006,.216)
      this.rim.rotation.x=-.28
      this.head.add(this.rim)
    }
  }

  pose(p:Pose,yaw:number,lookUp:number,bearing=0) {
    this.root.visible=p.scale>.002
    this.root.rotation.y=yaw+p.aim*bearing
    const scaleY=1+(p.stretch-1)*.73
    const size=p.scale*scale[this.piece.role], w=size/Math.sqrt(scaleY)
    this.shell.scale.set(w,size*scaleY,w)
    this.shell.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
    this.head.rotation.set(-Math.min(.566,lookUp*.95)+p.headPitch*.78,this.turn+p.headYaw,p.headRoll*.84,'YXZ')
    this.face.express(p.face,p.blink)
    this.dress.gesture(p)
  }

  handAnchor(side:-1|1){ return this.dress.handAnchor(side) }

  dispose(){
    this.setPhoto()
    this.face.dispose?.()
    this.root.removeFromParent()
  }
}
