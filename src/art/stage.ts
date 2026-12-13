import { EnsembleProps } from '../../work/ru-ensemble-props'
import { StreetProps } from '../../work/ru-street-props'
import type { StreetId } from '../../work/russian-comedy/street'
import {Repaint} from './repaint'
import {Player} from './player'
import { Markers } from './markers'
import {Carved, type Figure} from './carved'
import type {SetStyle} from '../game/options'
import {
  DirectionalLight, Group, HemisphereLight, MathUtils, PCFShadowMap, PerspectiveCamera,
  Plane, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three'
import type { Piece, Position } from '../../work/chess/types'
import { appearanceKey } from '../../work/writers-room/cast'
import { type Pose, type MoveSpec, restPose } from '../../work/choreography/model'
import { StageProps } from '../../work/props'
import { presentProp } from '../../work/ru-staging/props'
import { highFive,presentHighFive } from '../../work/ru-staging/highFive'
import { fitCover } from '../../work/ru-crown-cover/fit'
import { doubleToast, presentToast } from '../../work/ru-toast'
import { sampleIdle } from '../../work/choreography/reactions'
import { Table, boardY, footShadow } from './table'
import { Puppet } from './puppet'
import { bodySize, headY } from './costumes'

export function center(square:number) {
  return new Vector3((square&7)-3.5,boardY,3.5-(square>>3))
}

export const shortest = (a:number)=>Math.atan2(Math.sin(a), Math.cos(a))
const floor=new Plane(new Vector3(0,1,0),-boardY)
const up=new Vector3(0,1,0)
const radians=Math.PI/180
/** Taller actors need room between ranks for the role badges. */
export const playAngle=(style:SetStyle)=>(style==='medieval'||style==='modern'?64:58)*radians
export type Frame = { pose:Pose, at: Vector3, bearing?:number, reveal?:number }
export type FrameSource = (model:Figure,square:number)=>Frame|undefined
type Business = {spec:MoveSpec,t:number,lead:string,victim?:string}
type Actor3D = { model:Figure, shadow:ReturnType<typeof footShadow>, square:number }
export type Photos = Map<string,string>

export function lights(scene:Scene, shadows:boolean) {
  const fill=new HemisphereLight(0xfffbff,0xffb3c4,1.07)
  const key=new DirectionalLight(0xfff1dc,2.16)
  key.position.set(-5,8,2.8)
  key.castShadow=shadows
  const s=key.shadow
  s.mapSize.set(1024,1024)
  Object.assign(s.camera,{left:-6.1,right:6.1,top:6.1,bottom:-6.1,near:.4,far:19})
  s.radius=2.8
  s.bias=-.0006
  s.normalBias=.013
  const edge=new DirectionalLight(0xffefeb,2.14)
  edge.position.set(2,2.7,-6)
  scene.add(fill,key,edge)
  return key
}

export class Stage {
  private readonly paint:Repaint
  readonly scene=new Scene()
  readonly markers=new Markers()
  readonly props=new StageProps()
  readonly street=new StreetProps()
  readonly storyProps=new Group()
  readonly ensemble=new EnsembleProps(this.scene)
  readonly camera=new PerspectiveCamera(26,1,.1,70)
  readonly renderer:WebGLRenderer
  table:Table
  readonly actors=new Map<string,Actor3D>()
  private readonly ray=new Raycaster()
  private readonly canvas:HTMLCanvasElement
  private elevation:number
  private distance=20
  private zoom=1
  private aperture=1
  private shift=0
  private shotAngle=0
  private closing=false
  /** Hold the performers' marks while a viewer inspects them from another angle. */
  poseView?:Pick<Stage['view'],'yaw'|'elevation'>
  heading=0
  private neutral = restPose()
  yaw=0
  width=1
  height=1
  reduced=false
  inLibrary=false

  constructor(canvas:HTMLCanvasElement, readonly mini=false, public style:SetStyle='court') {
    this.elevation=playAngle(style)
    this.table=new Table(style)
    this.canvas=canvas
    // Both boards may reuse the previous frame on a slower renderer.
    this.renderer=new WebGLRenderer({ canvas, alpha:true, antialias:true, preserveDrawingBuffer:true, powerPreference:'high-performance' })
    this.renderer.shadowMap.enabled=!mini
    this.renderer.shadowMap.type=PCFShadowMap
    this.renderer.setClearColor(0,0)
    this.scene.add(this.table.root,this.markers.mesh,this.props.root,this.street.root,this.storyProps)
    if(mini) this.table.labels.visible=false
    this.paint=new Repaint(this,lights(this.scene,!mini))
    this.resize()
  }

  resize() {
    this.width=Math.max(1,this.canvas.clientWidth)
    this.height=Math.max(1,this.canvas.clientHeight)
    const ratio=Math.min(devicePixelRatio, this.mini?1.35:2,2000/Math.max(this.width,this.height))
    this.paint.reset(ratio)
    this.renderer.setPixelRatio(ratio)
    this.renderer.setSize(this.width,this.height,false)
    this.orient()
  }

  orient(yaw=this.yaw, elevation=this.elevation, zoom=this.zoom) {
    this.heading=this.yaw=yaw
    this.elevation=MathUtils.clamp(elevation,29*radians,86*radians)
    this.zoom=MathUtils.clamp(zoom,.66,1.75)
    this.distance = this.mini ? 44 : 22.5 + 12*Math.max(0,(this.elevation-1)/.5)
    this.table.flip(Math.cos(yaw)<0)
    const camera=this.camera, a=this.mini?Math.max(62*radians,playAngle(this.style)):this.elevation
    this.shotAngle=a
    camera.position.set(Math.sin(yaw)*Math.cos(a), Math.sin(a), Math.cos(yaw)*Math.cos(a)).multiplyScalar(this.distance)
    camera.up.copy(up)
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld(true)
    // Fit both the nearest apron and the farthest crowns, including diagonal views.
    let extent=0, top=0, bottom=0
    for (const x of [-1,1]) for(const z of [-1,1]) {
      for(const [edge,y] of [[4.46,-.54],[4.46,.07],[3.9,1.46]]) {
        const p=new Vector3(x*edge,y,z*edge).applyMatrix4(camera.matrixWorldInverse)
        extent=Math.max(extent,Math.abs(p.x/p.z))
        top=Math.max(top,p.y/-p.z)
        bottom=Math.min(bottom,p.y/-p.z)
      }
    }
    const aspect=this.width/this.height
    const half = Math.max(extent/aspect,(top-bottom)/2)/this.zoom
    camera.clearViewOffset()
    camera.aspect=aspect
    this.aperture=half*this.distance*2
    this.shift=-(top+bottom)/(4*half)*this.height
    camera.fov=Math.atan(half)*2/radians
    camera.setViewOffset(this.width,this.height,0,this.shift,this.width,this.height)
    camera.updateProjectionMatrix()
  }

  /** Track a performance using a separate lens. The player's orbit, zoom and
   * board orientation remain untouched, including on undo or a resize. */
  closeup(spot:Vector3, height:number, elevation:number, yaw:number, weight=1,headroom=0) {
    const camera=this.camera
    this.closing=true
    const w=MathUtils.clamp(weight,0,1)
    const a=this.shotAngle=MathUtils.lerp(this.elevation,elevation,w)
    const b=this.heading=this.yaw+shortest(yaw-this.yaw)*w
    const d=MathUtils.lerp(this.distance,7.8,w)
    // When the camera swings side-on at a corner, the piece can cross the
    // frame edge halfway through the turn. Pan there just ahead of the zoom.
    const corner=MathUtils.clamp((Math.hypot(spot.x,spot.z)-3.4)*.4,0,.51)
    const target=spot.clone().multiplyScalar(w+corner*w*(1-w))
    camera.position.set(Math.sin(b)*Math.cos(a),Math.sin(a),Math.cos(b)*Math.cos(a)).multiplyScalar(d).add(target)
    camera.lookAt(target)
    camera.updateMatrixWorld(true)
    const inset=MathUtils.clamp(Math.abs(headroom),0,this.height*.37)
    const reserve=1-(1-w)**5
    const aperture=MathUtils.lerp(this.aperture,height/(1-inset/this.height),w)
    camera.fov=Math.atan(aperture/(2*d))*2/radians
    camera.setViewOffset(this.width,this.height,0,this.shift*(1-w)-Math.sign(headroom)*inset*.5*reserve,this.width,this.height)
    camera.updateProjectionMatrix()
  }

  /** Hold the near edge still while a far-rank jumper needs headroom. */
  widen(amount:number) {
    const {camera,width,height}=this
    this.closing=true
    camera.setViewOffset(width,height,-width*amount*.5,this.shift-height*amount,
      width*(1+amount),height*(1+amount))
  }

  // A rehearsal can touch both the moving model and its stage props.
  // The previous pose is no longer a safe guide for partial redraws.
  afterRehearsal(){this.paint.reset()}

  wide(){
    if(!this.closing) return
    this.closing=false
    this.orient()
  }

  get view() { return {yaw:this.yaw, elevation:this.elevation,zoom:this.zoom} }

  project(p:Vector3) {
    const n=p.clone().project(this.camera)
    return { x:(n.x+1)*this.width/2, y:(1-n.y)*this.height/2 }
  }

  where(square:number,above=0) {
    const world=center(square)
    world.y+=above
    return this.project(world)
  }

  world(x:number,y:number) {
    this.ray.setFromCamera(new Vector2(x*2/this.width-1,1-y*2/this.height),this.camera)
    return this.ray.ray.intersectPlane(floor,new Vector3())
  }

  pick(x:number,y:number,checkPieces=true) {
    const world=this.world(x,y)
    if(!world) return -1
    // Click on a tall hat or face rather than the square behind it.
    if(checkPieces) {
      let closest=-1, score=1
      for(const {model,square} of this.actors.values()) {
        if(square<0||!model.root.visible) continue
        const at=model.root.position.clone()
        const pixel=this.project(at)
        at.y+=headY[model.piece.role]+.029
        const head=this.project(at)
        const width=this.project(at.add(new Vector3(.33,0,0).applyAxisAngle(up,this.heading)))
        const r=Math.max(4,Math.abs(width.x-head.x))
        const dist=((x-head.x)/r)**2+(Math.max(0,head.y-y,y-pixel.y)/(r*.91))**2
        if(dist<score){closest=square; score=dist}
      }
      if(closest!==-1) return closest
    }
    if(Math.abs(world.x)>=4||Math.abs(world.z)>=4) return -1
    return Math.floor(world.x+4)+8*Math.floor(4-world.z)
  }

  setStyle(style:SetStyle) {
    if(this.style===style) return
    this.paint.reset()
    this.table.root.removeFromParent()
    this.table.dispose()
    // Respect a camera the player has tilted by hand.
    if(Math.abs(this.elevation-playAngle(this.style))<1e-6)this.elevation=playAngle(style)
    this.style=style
    this.table=new Table(style)
    this.scene.add(this.table.root)
    for (const actor of this.actors.values()) {
      actor.model.dispose()
      this.scene.remove(actor.shadow)
    }
    this.actors.clear()
    this.orient()
  }

  private make(piece:Piece):Figure {
    if(this.style==='modern'||this.style==='medieval') return new Player(piece,this.style,this.inLibrary)
    return this.style==='court'?new Carved(piece):new Puppet(piece)
  }

  put(piece:Piece, square:number, photos:Photos) {
    this.paint.reset()
    let actor=this.actors.get(piece.id)
    const photo=photos.get(piece.id)
    let previous
    if(actor&&(actor.model.piece.role!==piece.role||appearanceKey(actor.model.piece)!==appearanceKey(piece))) {
      previous=photo?actor.model.takePhoto(photo):undefined
      actor.model.dispose()
      actor.model=this.make(piece)
      this.scene.add(actor.model.root)
    }
    if(!actor) {
      actor={model:this.make(piece),square,shadow:footShadow()}
      this.actors.set(piece.id,actor)
      this.scene.add(actor.model.root,actor.shadow)
    }
    actor.square=square
    actor.model.setPhoto(photo,previous)
    return actor
  }

  sync(pos:Pick<Position,'board'>,photos:Photos) {
    const seen=new Set<string>()
    pos.board.forEach((piece,square)=>{
      if (!piece) return
      seen.add(piece.id)
      this.put(piece,square,photos)
    })
    for(const [id,actor] of this.actors) if(!seen.has(id)) {
      actor.model.dispose()
      this.scene.remove(actor.shadow)
      this.actors.delete(id)
    }
  }

  draw(seconds:number, frame?:FrameSource, business?:Business,tracking=false) {
    this.renderArranged(this.arrange(seconds,frame,business),tracking)
  }

  renderArranged(actors:Map<string,Frame>,tracking=false) {
    this.paint.render(actors,tracking)
  }

  get skipIdle(){return this.paint.skipIdle}
  sharpen(){this.paint.sharpen()}

  // With no time, pose the actors for measurement without advancing the frame.
  arrange(seconds?:number, frame?:FrameSource, business?:Business) {
    const lookUp=Math.min((this.poseView?.elevation??this.shotAngle)*.63,.9)
    const facing=this.poseView?.yaw??this.heading
    const acting=new Map<string,Frame>()
    const meet=business&&(doubleToast(business.spec)?presentToast:highFive(business.spec)?presentHighFive:undefined)
    for(const {model,square} of this.actors.values()){
      const sample=frame?.(model,square)
      if(!sample) continue
      if(meet && business && (business.lead===model.piece.id||business.victim===model.piece.id)){
        const victim=business.victim===model.piece.id
        const pose=meet(sample.pose,business.t,sample.bearing??0,business.spec.seed,victim,this.style)
        acting.set(model.piece.id,{...sample,pose})
        continue
      }
      const presentation=business?.lead===model.piece.id
        ?presentProp(business.spec,business.t,sample.pose,sample.bearing??0):undefined
      acting.set(model.piece.id,presentation?{...sample,...presentation}:sample)
    }
    const idle=seconds===undefined?0:this.paint.time(seconds,acting)
    this.props.clear()
    this.street.clear()
    this.ensemble.clear()
    for(const {model,square,shadow} of this.actors.values()) {
      const sample=acting.get(model.piece.id)
      const pose=sample?.pose??(this.reduced||this.mini?this.neutral:sampleIdle(model.piece.role,model.seed,idle))
      const at=sample?.at??center(square)
      model.root.position.copy(at)
      model.root.position.y+=pose.lift
      model.pose(pose,facing,lookUp+(at.x*Math.sin(facing)+at.z*Math.cos(facing))*.032,sample?.bearing??0,sample?.reveal??0)
      if(business&&(business.lead===model.piece.id||business.victim===model.piece.id)){
        model.root.updateMatrixWorld(true)
        this.props.update(business.spec,business.t,model,pose,this.style,business.victim===model.piece.id,facing)
      }
      shadow.position.set(at.x+.034,boardY+.005,at.z-.021)
      shadow.scale.setScalar(bodySize[model.piece.role]*pose.scale*Math.max(.32,1-pose.lift*.5))
      shadow.visible=model.root.visible
    }
    // A tilted crown moves with the camera. Both actors must be posed
    // before the pawn can cup it accurately from either seat.
    if(business?.victim&&business.spec.role==='k'&&business.spec.captured==='p'){
      const {spec,t,lead,victim}=business
      if(!spec.encore&&!spec.interlude&&!spec.reduced&&!spec.cheeky&&!spec.special){
        const king=this.actors.get(lead)?.model,pawn=this.actors.get(victim)?.model
        const other=acting.get(victim)
        if(king&&pawn&&other&&acting.has(lead)){
          const {x,z}=other.at
          fitCover(spec,t,king,pawn,other,facing,lookUp+(x*Math.sin(facing)+z*Math.cos(facing))*.032)
        }
      }
    }
    return acting
  }

  /** Pose both performers before fitting the prop to either hand. */
  streetBusiness(id:StreetId,t:number,actor:Piece,other:Piece,frames:Map<string,Frame>,side:1|-1){
    const a=this.actors.get(actor.id)?.model,b=this.actors.get(other.id)?.model
    const first=frames.get(actor.id)?.pose,second=frames.get(other.id)?.pose
    if(!a||!b||!first||!second)return
    a.root.updateMatrixWorld(true)
    b.root.updateMatrixWorld(true)
    this.street.update(id,t,[a,b],[first,second],this.style,this.poseView?.yaw??this.heading,side)
  }

  /** Keep one renderer per canvas. The cached geometries and materials
   * retain a renderer’s disposal listeners until the assets themselves go. */
  park() {
    this.sync({board:[]},new Map())
    this.props.clear()
    this.street.clear()
    this.ensemble.clear()
    this.poseView=undefined
    this.paint.reset()
    this.renderer.renderLists.dispose()
    this.renderer.setDrawingBufferSize(1,1,1)
  }

  dispose() {
    for(const {model} of this.actors.values()) model.dispose()
    this.actors.clear()
    this.table.dispose()
    this.markers.dispose()
    this.props.dispose()
    this.street.dispose()
    this.ensemble.dispose()
    this.renderer.resetState()
    this.renderer.dispose()
  }
}
