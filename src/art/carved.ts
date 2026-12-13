import { Cameo } from './cameo'
import { Group, Mesh } from 'three'
import type { Color, Piece, Role } from '../../work/chess/types'
import { appearanceKey } from '../../work/writers-room/cast'
import type { Face, Gesture, Glove, Pose } from '../../work/choreography/model'
import { hashId } from './puppet'
import { cast, type Clay, details, part } from './sculpt'
import { carveHand, coronet, finial, goldwork, ivory, neckOf, pedestal, radiusOf } from './turning'
import { finish } from './finish'
import { Arm } from './arms'

export interface Figure {
  readonly root:Group
  readonly head:Group
  readonly mask?:Group
  readonly restYaw?:number
  readonly seed:number
  readonly piece:Piece
  handAnchor(side:-1|1):Mesh
  takePhoto(url:string):Cameo|undefined
  setPhoto(url?:string,previous?:Cameo):void
  pose(p:Pose,yaw:number,lookUp:number,bearing?:number,reveal?:number):void
  dispose():void
}


function glove(color:Color,side:number,gesture:Gesture) {
  return cast('woodHand'+color+side+gesture,m=>carveHand(m,color,side,gesture))
}

// The inlaid eyes and mouth emerge only during a performance. Their frame
// is independent of the turned finial, which stays upright at rest.
function etch(m:Clay,color:Color,mood:Face,blink:boolean) {
  const c=ivory[color]
  const lid=color==='w'?'#4d2919':'#907055'
  const worried=mood==='scared'||mood==='sad'
  const open=mood==='oops'||mood==='shock'||mood==='scared'
  const mad=mood==='angry'
  const jovial=mood==='smug'||mood==='smile'
  const angle=mad?.36:worried?-.39:0
  for(const i of [-1,1]) {
    const x=i*.067
    const y=mood==='smug'&&i===1?.028:.014
    const h=blink?.007:open?.064:mad?.032:.044
    m.ball(c.cove,[x,.008,-.008],[.071,h+.019,.042],[0,.35*i,angle*i])
    m.ball(lid,[x,.006,.009],[.065,h+.006,.035],[0,.33*i,angle*i])
    if(!blink) {
      m.ball('#f2dabc',[x,.005,.016],[.055,h,.033],[0,.28*i,angle*i])
      m.ball('#221921',[x-i*.006,.006,.042],[open?.024:.031,h*.89,.016])
      m.ball('#fff4dc',[x-.012,.022,.055],.008)
    }
    m.ball(lid,[x,y+h+.011,.003],[.063,.014,.02],[0,.32*i,i*angle+(mood==='smug'?.22:0)])
  }
  if(open) m.ball(lid,[0,-.082,.006],[.027,.032,.021])
  else if(mood==='kiss') {
    m.ball('#b25834',[0,-.078,.01],[.034,.019,.023])
    m.ball(lid,[0,-.076,.03],.011)
  } else {
    const slope=mad||worried?-.021:jovial?.024:.012
    m.tube(lid,[[-.062,-.078+slope,-.003],[0,-.079,.011],[.06,-.08+slope,-.005]],.01,6,9)
  }
}

const depth:Record<Role,number>={p:.175,n:.19,b:.174,r:.232,q:.165,k:.19}
// The broad collar sits forward of the neck. Its relief has to clear the
// lip in head coordinates, even when the player looks steeply down on it.
const relief:Record<Role,number>={p:0,n:0,b:.03,r:.08,q:.064,k:.078}
const lip:Record<Role,number>={p:0,n:0,b:.169,r:.251,q:.214,k:.222}
// The print is wider than the inlaid expression. These depths leave room
// for the crown, and let the central boss sit just inside the carving.
const frame:Record<Role,number>={p:0,n:0,k:.245,b:.237,q:.298,r:.313}
const photoRadius:Record<Role,number>={p:.215,n:.215,k:.215,b:.215,q:.194,r:.194}
export class Carved implements Figure {
  readonly root=new Group()
  readonly head=new Group()
  readonly seed:number
  private shell=new Group()
  readonly mask=new Group()
  private hands:Mesh[]
  private arms:Arm[]
  private expression:Mesh
  private cheek?:Mesh
  private url?:string
  private photo?:Cameo
  private readonly turn:number
  get restYaw(){return this.turn}

  constructor(readonly piece:Piece) {
    const {role,color}=piece,key=role+color
    const id=appearanceKey(piece)
    const d=(id.charCodeAt(id.length-2)<101?1:-1)*(color==='w'?1:-1)
    this.turn=role==='n'?d*1.09:role==='b'?.07*d:0
    this.seed=hashId(id)
    this.shell.add(part(cast('foot'+key,m=>pedestal(m,role,color)),finish('wood')))
    this.shell.add(part(cast('thread'+role,m=>goldwork(m,role)),finish('brass'),false))
    this.head.add(part(cast('top'+key,m=>finial(m,role,color)),finish('wood')))
    if(role==='k'||role==='q'||role==='b') this.head.add(part(cast('royal'+role,m=>coronet(m,role)),finish('brass')))
    this.head.position.y=neckOf(role)
    this.hands=[-1,1].map(side=>part(glove(color,side,'fist'),finish('wood'),false))
    this.arms=([-1,1] as const).map(side=>new Arm(this.shell,color,role,side,true))
    this.expression=part(this.geo('neutral',false),details,false)
    this.head.add(this.mask)
    if(relief[role]){
      // A little piece of the same wood follows the inlay. This joins the
      // mouth to the carved head between two projecting rings in profile.
      this.cheek=part(cast('cheek'+color,m=>m.ball(ivory[color].body,
        [0,-.018,-.078],[.158,.117,.078])),finish('wood'),false)
      this.mask.add(this.cheek)
    }
    this.mask.add(this.expression)
    this.shell.add(this.head,...this.hands)
    this.root.add(this.shell)
  }

  private geo(face:Face,blink:boolean) {
    return cast('inlay'+this.piece.color+face+blink,m=>etch(m,this.piece.color,face,blink))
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
    if(!url)return
    this.photo=previous?.fit(photoRadius[this.piece.role])??new Cameo(url,photoRadius[this.piece.role])
    this.photo.position.z=.006
    this.mask.add(this.photo)
  }

  pose(p:Pose,yaw:number,lookUp:number,bearing=0,reveal=0) {
    const {role}=this.piece
    this.root.visible=p.scale>.002
    const stretch=1+(p.stretch-1)*.68
    this.root.rotation.y=yaw+this.turn*(1-p.aim)+p.aim*bearing
    this.shell.rotation.set(p.pitch-.08*Math.sin(p.pitch),p.yaw,p.roll-.08*Math.sin(p.roll),'YXZ')
    const w=p.scale/Math.sqrt(Math.max(.1,stretch))
    this.shell.scale.set(w,p.scale*stretch,w)
    this.head.rotation.set(p.headPitch*.72,p.headYaw,p.headRoll*.65,'YXZ')
    // A rook has a projecting battlement all the way around its head.
    const tilt=this.photo ? Math.min(role==='r' ? .213 : .495,lookUp) : lookUp*1.29
    // A knight at rest is carved in profile. During a front-facing
    // performance the portrait can follow the turn back over the chest.
    const posePhoto=!!this.photo&&role==='n'&&p.faceFront!==undefined
    const front=posePhoto?p.faceFront!:0
    this.mask.rotation.set(-tilt,-this.turn*(1-front)-p.headYaw*.553*front,0,'YXZ')
    this.mask.visible=!!this.photo||reveal>.02
    if(this.mask.visible) {
      this.expression.visible=!this.photo&&role!=='n'
      if(this.cheek)this.cheek.visible=!this.photo
      if(this.expression.visible) this.expression.geometry=this.geo(p.face,p.blink>.49)
      const z=this.photo ? (role==='n' ? .307 : .223) : depth[role]
      this.mask.position.set(0,0,0)
      this.mask.translateZ(z)
      const ahead=this.photo?0:relief[role]
      const edge=this.photo ? frame[role] : lip[role]
      this.mask.position.z=Math.max(edge,this.mask.position.z+ahead)
      if(role==='b'||role==='k'||role==='q') this.mask.position.y-=.138
      if(role==='r') this.mask.position.y-=.111
      if(this.photo&&(role==='r'||role==='q'))this.mask.position.y-=.097
      this.mask.scale.setScalar(this.photo?1:reveal)
    }
    // On the way in the old profile still occupies one wrist socket.
    // Let the sleeve appear after the plaque has passed it.
    const hands=posePhoto?Math.min(reveal,Math.max(0,(front-.38)*2.54)):reveal
    const space=posePhoto ? .432 : 0
    this.hand(0,p.left,hands,space)
    this.hand(1,p.right,hands,space)
    this.arms[0].pose(this.hands[0],hands)
    this.arms[1].pose(this.hands[1],hands)
  }

  handAnchor(side:-1|1){ return this.hands[side===-1?0:1] }

  private hand(i:number,p:Glove,power:number,space:number) {
    const side=i===0?-1:1,mesh=this.hands[i]
    mesh.visible=power>.01
    if(!mesh.visible&&!space) return
    mesh.geometry=glove(this.piece.color,side,p.gesture)
    mesh.position.set((radiusOf(this.piece.role)-.028)*side+p.x,.37+p.y,.1+p.z)
    if(space)mesh.position.x=side*Math.max(space,side*mesh.position.x)
    mesh.rotation.set(0,0,p.roll)
    if(p.cup)mesh.rotateY(side*p.cup)
    mesh.scale.setScalar(p.scale*power)
  }

  dispose() {
    this.setPhoto()
    this.root.removeFromParent()
  }
}
