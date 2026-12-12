import { changed } from './load'
import { Arm } from './arms'
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader } from 'three'
import type { Color, Piece, Role } from '../../work/chess/types'
import { appearanceKey } from '../../work/writers-room/cast'
import type { Face, Gesture, Glove, Pose } from '../../work/choreography/model'
import { cast, type Clay, details, part } from './sculpt'
import { colors, eyes as ink, gold, headY, headZ, sculptBody, sculptGlove, sculptHead } from './costumes'

const resting: Record<Role, Face> = {p:'neutral', r:'angry', n:'smile', b:'smug', q:'smug', k:'scared'}
const pawnFaces: Face[] = ['smile','smug','neutral','angry','smile','scared','smug','neutral']

function features(m: Clay, role: Role, color: Color, mood: Face, shut: boolean) {
  const c=colors[color], horse = role==='n', barrel = role==='r', queen = role==='q'
  const startZ = horse ? .272 : barrel ? .247 : role==='p' ? .214 : .221
  const center = horse ? .049 : role==='k'?.012:.009
  const wide = mood==='shock'||mood==='scared'||mood==='oops'
  const height = wide?.086:mood==='angry'?.062:.074
  for(const i of [-1,1]) {
    const x=i*(horse?.11:.086)
    const tilt=i*(mood==='angry'?.21:mood==='scared'?-.2:.055)
    if(shut) {
      m.tube(ink,[[x-.048,center,startZ+.023],[x,center-.014,startZ+.036],
        [x+.048,center,startZ+.023]],.012,6,6)
    } else {
      m.ball(ink,[x,center,startZ],[.078,height+.008,.041],[0,.19*i,tilt])
      m.ball('#fffcf5',[x,center-.002,startZ+.006],[.071,height,.043],[0,.19*i,tilt])
      const px = x - i*.006 + (mood==='smug'?.011:mood==='oops'?-.015:0)
      const py = center + (wide?.01:.005)
      const pr = wide?.027:mood==='angry'?.036:.042
      m.ball('#19152a',[px,py,startZ+.049],[pr,pr*1.25,.019],[0,.17*i,tilt])
      m.ball('#ffffff',[px-.01,py+.018,startZ+.068],[.013,.014,.006])
      if(queen) {
        m.tube(c.brow,[[x+i*.028,center+.056,startZ+.024],[x+i*.072,center+.044,startZ+.019],
          [x+i*.098,center+.059,startZ+.01]],.011,5,5)
      }
    }
    const angle = mood==='angry'? .46 : mood==='smug'? (i===1 ? -.28:.31)
      : mood==='scared'||mood==='sad'?-.36 : mood==='oops'?i*.23 : .018
    const browY = center+height+.012+(wide?.016:0)+(mood==='smug'&&i===1?.03:0)
    m.ball(c.brow,[x,browY,startZ+.035],[barrel?.082:.071,barrel?.026:.018,.017],
      [0,i*.19,angle*i])
  }
  const chin=role==='k'||role==='r'
  const y = horse?-.205:chin?-.151:-.106, z = horse?.455:chin?.209:startZ+.005
  const lip=color==='b'?'#100e22':'#411822'
  if (mood==='kiss') {
    m.ball('#e53b5a',[0,y,z+.014],[.035,.028,.022])
    m.ball(lip,[0,y,z+.031],.012)
  } else if(wide||mood==='smile') {
    const w=mood==='smile'?.074:mood==='scared'?.057:.031
    const h=mood==='smile'?.04:mood==='shock'?.048:.03
    m.ball(lip,[0,y-.004,z],[w,h,.021])
    if(mood==='smile'||mood==='scared') {
      m.ball('#fff3de',[0,y+.01,z+.015],[w*.79,.012,.01])
      m.ball('#ff677c',[.011,y-h*.64,z+.014],[w*.43,.012,.007])
    }
  } else {
    const frown=mood==='angry'||mood==='sad'
    const curl=frown?-.014:mood==='smug'?.019:.014
    const right= mood==='smug' ? .023:0
    m.tube(lip,[[-.055,y+curl,z-.007],[-.014,y-curl*.21,z+.008],[.026,y-curl*.08,z+.005],
      [.06+right,y+curl+right,z-.008]],.012,7,9)
  }
}

const faceDisk = new CircleGeometry(.217,48)
const loader = new TextureLoader()

function gloveGeometry(color:Color,side:number,gesture:Gesture) {
  return cast('hand'+color+side+gesture,m=>sculptGlove(m,color,side,gesture))
}

export function hashId(id:string) {
  let n = 7
  for (let i=0; i < id.length; i++) n = Math.imul(31,n)+id.charCodeAt(i)
  return n>>>0
}

export class Puppet {
  readonly root = new Group()
  readonly head = new Group()
  readonly seed: number
  readonly piece: Piece
  private readonly shell = new Group()
  private readonly left: Mesh
  private readonly right: Mesh
  private arms:Arm[]
  private readonly face: Mesh
  private readonly mood: Face
  private readonly turn: number
  private readonly headAngle: number
  private photo?: Mesh<typeof faceDisk, MeshBasicMaterial>
  private frame?: Mesh
  private url?: string

  constructor(piece: Piece) {
    const {color, role} = piece
    const id=appearanceKey(piece)
    this.piece=piece
    this.seed=hashId(id)
    const file = (id.charCodeAt(id.length-2)-97)&7
    const side = (file<4?1:-1)*(color==='w'?1:-1)
    this.turn = side*(role==='n'? .54 : role==='p'? .064: .11)
    // Both Bughouse boards wear the same Fantasy costumes and share a sheet.
    const angleSeed = id.startsWith('B:') ? hashId('A'+id.slice(1)) : this.seed
    this.headAngle = ((angleSeed*137%17)/17-.5)*.13
    this.mood = role==='p' ? pawnFaces[(file+(color==='w'?0:3))%8]:resting[role]
    const key = role+color
    this.shell.add(part(cast('body'+key,m=>sculptBody(m,role,color))))
    this.head.position.set(0,headY[role],headZ[role])
    this.head.add(part(cast('hat'+key,m=>sculptHead(m,role,color))))
    this.face = part(this.faceGeo(this.mood,false),details,false)
    this.head.add(this.face)
    this.left=part(gloveGeometry(color,-1,'fist'),undefined,false)
    this.right=part(gloveGeometry(color,1,'fist'),undefined,false)
    this.arms=([-1,1] as const).map(side=>new Arm(this.shell,color,role,side,false))
    this.shell.add(this.head,this.left,this.right)
    this.root.add(this.shell)
  }

  private faceGeo(mood:Face,shut:boolean) {
    const {color,role}=this.piece
    return cast('expression'+color+role+mood+shut,m=>features(m,role,color,mood,shut))
  }

  setPhoto(url?:string) {
    if(this.url===url) return
    this.url=url
    if (this.photo) {
      this.photo.material.map?.dispose()
      this.photo.material.dispose()
      this.photo.removeFromParent()
      this.photo=undefined
    }
    if (this.frame) this.frame.visible=!!url
    this.face.visible=!url
    if(!url) return
    const texture=loader.load(url,changed)
    texture.colorSpace=SRGBColorSpace
    texture.anisotropy=4
    const mat=new MeshBasicMaterial({map:texture})
    const z=this.piece.role==='n'?.46:.3
    this.photo=new Mesh(faceDisk,mat)
    this.photo.position.set(0,0,z+.007)
    this.head.add(this.photo)
    if (!this.frame) {
      this.frame=part(cast('photo-rim',m=>m.ring(gold,[0,0,0],.212,.017,[0,0,0],40)),undefined,false)
      this.frame.position.z=z
      this.head.add(this.frame)
    }
  }

  pose(p: Pose, yaw: number, lookUp: number, bearing=0) {
    const {role}=this.piece
    this.root.visible = p.scale>.002
    this.root.rotation.y = yaw+this.turn*(1-p.aim)+p.aim*bearing
    this.shell.rotation.set(p.pitch,p.yaw,p.roll,'YXZ')
    const w=p.scale/Math.sqrt(Math.max(.1,p.stretch))
    this.shell.scale.set(w,p.scale*p.stretch,w)
    this.head.rotation.set(-lookUp+p.headPitch, this.headAngle+p.headYaw, p.headRoll, 'YXZ')
    const mood = p.face==='neutral'? this.mood : p.face
    if(!this.photo) this.face.geometry=this.faceGeo(mood,p.blink>.52)
    this.hand(this.left,p.left,-1)
    this.hand(this.right,p.right,1)
    this.arms[0].pose(this.left,1)
    this.arms[1].pose(this.right,1)
  }

  handAnchor(side:-1|1){ return side===-1?this.left:this.right }

  private hand(mesh:Mesh,hand:Glove,side:number) {
    const {role,color}=this.piece
    mesh.geometry=gloveGeometry(color,side,hand.gesture)
    mesh.position.set((role==='p'?.274:.3)*side+hand.x,(role==='p'?.306:.381)+hand.y,.097+hand.z)
    mesh.rotation.z=hand.roll
    mesh.scale.setScalar(hand.scale*(role==='p'?.87:1))
  }

  dispose() {
    this.setPhoto(undefined)
    this.root.removeFromParent()
  }
}
