import {artRevision} from './load'
import { Vector3 } from 'three'
import type { Position, Piece, Role } from '../../work/chess/index'
import {
  actionTime, captureWeight, moveDuration, promotionAt, reactionDuration, restPose, sampleMove, samplePartner,
  sampleReaction, sampleVictim, type MoveSpec, type Pose, type Reaction,
} from '../../work/choreography/index'
import type { Scene, Stunt } from '../../work/writers-room/index'
import type { Turn } from '../game/match'
import type { Options } from '../game/options'
import type { Foley } from '../../work/foley/index'
import type { Figure } from './carved'
import { Stage, center, shortest, type Frame, type Photos } from './stage'

type Motion = { turn:Turn, start:number, duration:number, spec:MoveSpec, changed:boolean, scene:Scene|null, zoom:boolean }
type Bit = { kind:Reaction, start:number, end:number, toward?:string }

function normal(t:number) {return Math.min(1,Math.max(0,t))}
export function entrance(t:number) {
  const f=normal(Math.min(t,1-t)*6)
  return f*f*(3-2*f)
}

export function movement(turn:Turn,options:Options,scene:Scene|null):MoveSpec {
  const {piece,captured,move}=turn.result
  const distance=center(move.from??move.to).distanceTo(center(move.to))
  const special=move.castle?(turn.before.variant==='chess960'?'castle960':'castle')
    :move.promotion?'promotion':move.drop?'drop'
    :move.capture!==undefined&&move.capture!==move.to?'enPassant':undefined
  const choice=move.promotion
  const stationary=move.castle?(move.from===move.to?'king':move.rookFrom===move.rookTo?'rook':undefined):undefined
  return {
    role:piece.role,seed:turn.seed,variant:turn.routine,distance,special,captured:captured?.role,
    promotion:choice!=='k'&&choice!=='p'?choice:undefined,stationary,
    encore:!!turn.encore&&!scene?.flirt,
    slow:!!captured&&options.slowCaptures&&options.speed==='normal'&&turn.board===0,
    reduced:options.speed==='reduced',cheeky:!!scene?.flirt&&options.antics&&options.cheeky,
  }
}

export function path(pose:Pose,from:number,to:number,view:number,reveal:number,toward?:number):Frame {
  const at=center(from),end=center(to)
  const dir=(toward===undefined?end:center(toward)).clone().sub(at)
  const bearing=dir.lengthSq()===0?0:shortest(Math.atan2(dir.x,dir.z)-view)
  at.lerp(end,pose.advance)
  if(pose.side) {
    const a=bearing+view
    at.x+=Math.cos(a)*pose.side
    at.z-=Math.sin(a)*pose.side
  }
  return {pose,at,bearing,reveal}
}

export class Show {
  readonly stage:Stage
  private bits=new Map<string,Bit>()
  private motion?:Motion
  private photos:Photos=new Map()
  private options!:Options
  private dirty=true
  private revision=-1
  private lastFrame=-Infinity
  private drag?:{id:string,at:Vector3}
  private until=0
  onLand?:(turn:Turn,scene:Scene|null)=>void
  constructor(readonly canvas:HTMLCanvasElement,private sound:Foley,readonly mini=false) {
    this.stage=new Stage(canvas,mini)
  }
  dispose(){this.stage.dispose()}
  get busy(){return !!this.motion}
  get tracking(){return !!this.motion?.zoom}
  get ends(){return this.until}
  get playing(){return this.motion?.turn}
  get finalTime(){return this.motion?this.motion.start+this.motion.duration:0}
  invalidate(){this.dirty=true}
  refreshPaused(now:number){
    // A dialog can move focus, resize the canvas or finish loading a map.
    // Redraw just those changes at the same frozen animation time.
    if(this.dirty||this.revision!==artRevision()) this.tick(now)
  }
  manual(){
    if(this.motion) this.motion.zoom=false
    this.stage.wide()
    this.canvas.classList.remove('closeup')
  }
  resize(){
    this.stage.resize()
    this.invalidate()
  }
  clear(pos:Position,options:Options,photos:Photos) {
    this.manual()
    this.motion=undefined
    this.drag=undefined
    this.bits.clear()
    this.until=0
    this.photos=photos
    this.options=options
    this.stage.reduced=options.speed==='reduced'
    this.stage.setStyle(options.style)
    this.stage.table.labels.visible=options.coordinates&&!this.mini
    this.stage.sync(pos,photos)
    this.invalidate()
  }
  move(turn:Turn,scene:Scene|null,now:number) {
    const {result:{move,piece}}=turn
    this.drag=undefined
    this.bits.delete(piece.id)
    if(turn.result.captured) this.bits.delete(turn.result.captured.id)
    if(move.drop) this.stage.put(piece,move.to,this.photos)
    const spec=movement(turn,this.options,scene)
    const zoom=!this.mini&&this.options.autoZoom&&!!spec.captured&&this.options.speed==='normal'
    const duration=Math.round(moveDuration(spec)*(this.options.speed==='fast'?.55:
      this.mini||spec.reduced||spec.slow?1:spec.captured&&zoom?1.58:1.28))
    this.motion={turn,start:now,duration,spec,changed:false,scene,zoom}
    if(!this.mini) this.sound.move(spec,duration,this.pan(move.to))
    return duration
  }
  private pan(sq:number) {
    return Math.max(-.72,Math.min(.72,(this.stage.where(sq).x/this.stage.width-.5)*1.55))
  }
  gesture(piece:Piece,kind:Reaction,now:number,toward?:Piece) {
    if(this.stage.reduced||!this.stage.actors.has(piece.id)) return
    const original=this.bits.get(piece.id)
    if(original&&kind==='talk'&&original.end>now) return
    const end=now+reactionDuration(kind)*(this.options.speed==='fast'?.71:1)
    this.bits.set(piece.id,{kind,start:now,end,toward:toward?.id})
    if(!['talk','select','parcel'].includes(kind)) this.until=Math.max(this.until,end)
  }
  stunt({actor,target,kind}:Stunt,now:number) {
    if(!this.options.antics||this.stage.reduced||(kind==='rude'&&!this.options.cheeky)) return
    this.gesture(actor,kind,now,target)
    this.gesture(target,kind==='slap'?'dodge':'glare',now,actor)
    this.sound.cue(kind,actor.role,this.pan(this.stage.actors.get(actor.id)?.square??27))
  }
  crowd(pos:Position,now:number,kind:(p:Piece)=>Reaction|undefined) {
    if(!this.options.antics) return
    for(const piece of pos.board) {
      if(!piece) continue
      const reaction=kind(piece)
      if(reaction) this.gesture(piece,reaction,now)
    }
  }
  private finish(now:number,motion:Motion){
    this.manual()
    this.motion=undefined
    const {turn,scene}=motion
    const {position,status}=turn.result
    this.stage.sync(position,this.photos)
    if(this.options.antics&&!this.stage.reduced){
      turn.reaction=status.check?(status.over?'mate':'alarm'):scene?.stunt?.kind
    }
    if(status.check) {
      this.crowd(position,now,p=>status.over?
        p.color===position.turn?'mate':'cheer':
        p.color===position.turn?'alarm':'check')
    } else if(scene?.stunt) this.stunt(scene.stunt,now)
    this.onLand?.(turn,scene)
    this.invalidate()
  }
  setDrag(id?:string,at?:Vector3|null){
    this.drag=id&&at?{id,at}:undefined
    this.invalidate()
  }
  private acting(model:Figure,square:number,now:number):Frame|undefined {
    if(this.drag?.id===model.piece.id) {
      const pose=restPose()
      pose.lift=.26
      return {pose,at:this.drag.at}
    }
    const bit=this.bits.get(model.piece.id)
    if(bit&&now>=bit.start&&now<bit.end) {
      const toward=bit.toward?this.stage.actors.get(bit.toward)?.square:undefined
      const side=toward===undefined||this.stage.where(toward).x>=this.stage.where(square).x?1:-1
      const t=(now-bit.start)/(bit.end-bit.start)
      const pose=sampleReaction(bit.kind,model.piece.role,model.seed,t,side)
      return path(pose,square,square,this.stage.heading,entrance(t),toward)
    }
  }
  private moving(model:Figure,now:number,clip:Motion):Frame|undefined {
    const {turn,spec,start,duration}=clip
    const {piece,captured,move}=turn.result
    const {from,to}=move
    const view=this.stage.heading,t=actionTime(normal((now-start)/duration),spec.slow)
    const show=spec.reduced||!this.options.antics?0:entrance(t)
    const id=model.piece.id
    if(id===piece.id) return path(sampleMove(spec,t),from??to,to,view,show,spec.special==='enPassant'?move.capture:undefined)
    if(id===captured?.id) return path(sampleVictim(spec,t),move.capture!,move.capture!,view,show,from??to)
    if(move.castle&&turn.before.board[move.rookFrom!]!.id===id) {
      return path(samplePartner(spec,t),move.rookFrom!,move.rookTo!,view,show)
    }
  }
  private track(clip:Motion,clock:number,t:number) {
    const {turn:{result:{move}},spec}=clip
    const stage=this.stage
    const victim=center(move.capture!)
    const from=center(move.from!), to=center(move.to)
    const dz=to.z-from.z
    const direction=Math.atan2(to.x-from.x,spec.special==='enPassant'?-dz:dz)
    const side=shortest(direction-stage.yaw)
    // A file-aligned take needs a larger turn to separate both faces at contact.
    const yaw=stage.yaw+Math.max(-.96,Math.min(.96,side-Math.sign(side||1)*Math.PI*.5))
    const at=from.lerp(to,sampleMove(spec,t).advance)
    const span=at.distanceTo(victim)
    const focus=at.lerp(victim,.54)
    const knight=spec.role==='n'||(spec.role==='k'&&spec.captured==='n')
    const flying=spec.encore&&['br','bp','pb','qr','kp'].includes(spec.role+spec.captured)
    focus.y+=knight?1.14:flying?.96:.61
    const weight=captureWeight(clock)
    const height=Math.max(knight?3.82:flying?3.54:3.12,(span+1.9)*Math.max(.75,stage.height/stage.width))
    stage.closeup(focus,height,.60,yaw,weight)
    this.canvas.classList.add('closeup')
    this.canvas.style.setProperty('--feather',(weight*5).toFixed(2)+'%')
  }
  tick(now:number) {
    const clip=this.motion
    if(clip) {
      const clock=normal((now-clip.start)/clip.duration)
      const t=actionTime(clock,clip.spec.slow)
      const {move,position}=clip.turn.result
      if(clip.zoom&&clock<1) this.track(clip,clock,t)
      if(t>=1) this.finish(now,clip)
      else if(!clip.changed&&move.promotion&&t>=promotionAt) {
        this.stage.put(position.board[move.to]!,move.to,this.photos)
        clip.changed=true
      }
    }
    for(const [id,bit] of this.bits) if(now>=bit.end) {
      this.bits.delete(id)
      this.invalidate()
    }
    const animate=!!this.motion||this.bits.size>0
    const idle=this.stage.reduced||this.mini||this.stage.style==='court'
    if(!animate&&!this.dirty&&this.revision===artRevision()&&(idle||now-this.lastFrame<1000/24)) return
    const business=clip&&this.motion&&this.options.antics&&!this.mini?{
      spec:clip.spec,t:actionTime(normal((now-clip.start)/clip.duration),clip.spec.slow),
      lead:clip.turn.result.piece.id,victim:clip.turn.result.captured?.id,
    }:undefined
    this.stage.draw(now/1000,(model,sq)=>{
      if(this.motion) {
        const value=this.moving(model,now,this.motion)
        if(value) return value
      }
      return this.acting(model,sq,now)
    },business,!!this.motion?.zoom)
    this.dirty=false
    this.revision=artRevision()
    this.lastFrame=now
  }
}
