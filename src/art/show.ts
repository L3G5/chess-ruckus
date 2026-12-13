import {budgetShot,isBudget} from '../../work/ru-budget/framing'
import {countingShot,isCounting,countingWide,countingPath} from '../../work/ru-counting/framing'
import {cufflinkShot,isCufflink} from '../../work/ru-cufflink/framing'
import {inflationShot,isInflation} from '../../work/ru-inflation/framing'
import {lookingGlassShot,isLookingGlass,lookingGlassPath} from '../../work/ru-looking-glass/framing'
import {slateShot,isSlate} from '../../work/ru-slate/framing'
import {liftingShot,isLifting} from '../../work/ru-lifting/framing'
import {ovationShot,isOvation,ovationPath} from '../../work/ru-ovation/framing'
import {carpetShot,isCarpet} from '../../work/ru-carpet/framing'
import {flatpackShot,isFlatpack} from '../../work/ru-flatpack/framing'
import {refundShot,isRefund} from '../../work/ru-refund/framing'
import {isParking,parkingShot} from '../../work/ru-parking/framing'
import {rollCallShot,isRollCall} from '../../work/ru-roll-call/framing'
import {isAllergy} from '../../work/ru-allergy/framing'
import {isLaunchWindow} from '../../work/ru-launch-window/framing'
import {afterYouShot,isAfterYou} from '../../work/ru-after-you/framing'
import {isPonyParade} from '../../work/ru-pony-parade/framing'
import {isSplashZone,splashPath} from '../../work/ru-splash-zone/framing'
import {isFlyingLesson,lessonRoom,lessonShot} from '../../work/ru-flying-lesson/framing'
import { streetScene,streetDuration,streetQuiet,reading,type StreetScene } from '../../work/russian-comedy/street'
import { scoreStreet } from '../../work/ru-street-foley'
import { streetPose } from '../../work/ru-street-acting'
import { SerialProps, serialPose } from '../../work/ru-serial-acting'
import { scoreSerial } from '../../work/ru-serial-foley'
import { latest, type Chapter } from '../../work/russian-comedy/serials'
import {storyBox} from '../../work/russian-comedy/frame'
import {artRevision} from './load'
import { Vector3 } from 'three'
import { kingSquare } from '../../work/chess/legal'
import type { Position, Piece, Role } from '../../work/chess/index'
import {
  actionTime, captureWeight, moveDuration, moveVariant, promotionAt, reactionDuration, restPose, sampleMove, samplePartner,
  sampleVictim, type MoveSpec, type Pose, type Reaction,
} from '../../work/choreography/index'
import { ensemblePose, type EnsembleKind } from '../../work/ru-ensemble'
import { scoreEnsemble } from '../../work/ru-ensemble-foley'
import { tiePose } from '../../work/ru-tie-acting'
import { tied,type GroupTake } from '../../work/russian-comedy/ties'
import { company } from '../../work/russian-comedy/chorus'
import { personalPose } from '../../work/ru-personal-acting'
import type { Scene, Stunt } from '../../work/writers-room/index'
import type { Turn } from '../game/match'
import type { TakeTiming } from '../game/capture'
import { boardPose, type Performance } from '../game/exchange'
import { excerpt } from '../../work/foley/score'
import { performance as perform, playedGag, type Variation } from '../game/reactions'
import type { Options } from '../game/options'
import type { Cue,Foley } from '../../work/foley/index'
import type { Figure } from './carved'
import { sideView, sightline, spectator, type Angle, type Audience } from './framing'
import { spectatorPose } from '../../work/ru-spectators'
import { mopSide, rap } from '../../work/ru-mop'
import { headY } from './costumes'
import { jumpRoom,jumpWeight,promotionRoom } from './jump'
import { Stage, center, shortest, playAngle, type Frame, type Photos } from './stage'

// Fraction of the gap between actors occupied by a low prop. Tall
// props (crowns, lights, the halo) already clear the front row.
const propAt:Record<string,number>={pn:.4,bb:.4,kq:.4,br:.25,bp:.53}

function needsHeadroom(spec:MoveSpec){
  return isFlyingLesson(spec)||isAllergy(spec)||isSplashZone(spec)||isPonyParade(spec)||isLaunchWindow(spec)
}

type Prank = {
  story:StreetScene,stunt:Stunt,seed:number,start:number,duration:number,side:1|-1,
  stop?:()=>void
}
type Solo = { chapter:Chapter,start:number,end:number,stop?:()=>void }
type Motion = { turn:Turn, waiting:boolean, skipAt:number, stop?:()=>void, start:number, duration:number, spec:MoveSpec, changed:boolean, scene:Scene|null, zoom:boolean, angle?:Angle, audience?:Audience, dialogue:boolean, room?:number|false }
type Direction = { ensemble?:GroupTake, first?:boolean, toward?:string, variant?:Variation, name?:string, stretch?:number }
type LinePart = { act:Performance['act'], seed:number, part:0|1, line:0|1|2, side:1|-1 }
type Bit = Direction & { kind:Reaction, start:number, end:number, exchange?:LinePart }
type Cutaway = { angle:Angle, from:number, to:number, start:number, duration:number }

// Extra width in squares for wide gestures, checked from each seat.
// The positions of the pieces themselves still determine the pan.
const walkMargins:Partial<Record<Role,Readonly<Record<number,number>>>>={
  n:{1:2.56,6:3.31,8:2.32,9:2.72},
  b:{2:2.28,3:2.28},
}

function normal(t:number) {return Math.min(1,Math.max(0,t))}
export function entrance(t:number) {
  const f=normal(Math.min(t,1-t)*6)
  return f*f*(3-2*f)
}

export function crowdedCapture(turn:Turn){
  const {position,move:{to}}=turn.result
  return position.board.some((piece,sq)=>piece&&sq!==to&&
    Math.abs((sq&7)-(to&7))<=1&&Math.abs((sq>>3)-(to>>3))<=1)
}

export function movement(turn:Turn,options:Options,scene:Scene|null,main=turn.board===0):MoveSpec {
  const {piece,captured,move}=turn.result
  const distance=center(move.from??move.to).distanceTo(center(move.to))
  const special=move.castle?(turn.before.variant==='chess960'?'castle960':'castle')
    :move.promotion?'promotion':move.drop?'drop'
    :move.capture!==undefined&&move.capture!==move.to?'enPassant':undefined
  const choice=move.promotion
  const stationary=move.castle?(move.from===move.to?'king':move.rookFrom===move.rookTo?'rook':undefined):undefined
  return {
    role:piece.role,seed:turn.seed,variant:turn.routine,distance,special,captured:captured?.role,
    style:options.style,crowded:captured?crowdedCapture(turn):undefined,
    promotion:choice!=='k'&&choice!=='p'?choice:undefined,stationary,
    encore:!!turn.encore&&!scene?.flirt,interlude:!!turn.interlude&&!scene?.flirt,
    slow:!!captured&&options.slowCaptures&&options.speed==='normal'&&main,
    reduced:options.speed==='reduced',cheeky:!!scene?.flirt&&options.antics&&options.cheeky,
  }
}

export function path(pose:Pose,from:number,to:number,view:number,reveal:number,toward?:number):Frame {
  const at=center(from),end=center(to)
  const dir=(toward===undefined?end:center(toward)).clone().sub(at)
  const bearing=dir.lengthSq()===0?0:shortest(Math.atan2(dir.x,dir.z)-view)
  at.lerp(end,pose.advance)
  if(pose.side||pose.forward) {
    const a=bearing+view
    const along=pose.forward??0
    at.x+=Math.cos(a)*pose.side+Math.sin(a)*along
    at.z+=-Math.sin(a)*pose.side+Math.cos(a)*along
  }
  return {pose,at,bearing,reveal}
}

export class Show {
  readonly stage:Stage
  private bits=new Map<string,Bit>()
  private motion?:Motion
  private solo?:Solo
  private prank?:Prank
  private company?:{take:GroupTake,mate:boolean,seed:number,actor:string,king:string,start:number,duration:number,stop?:()=>void}
  private props?:SerialProps
  private cutaway?:Cutaway
  private photos:Photos=new Map()
  private options!:Options
  private dirty=true
  private revision=-1
  private lastFrame=-Infinity
  private drag?:{id:string,at:Vector3}
  private until=0
  private earlyReach=false
  /** Signed pixels of subtitle space. Positive above, negative below. */
  captionBand=0
  onLand?:(turn:Turn,scene:Scene|null)=>void
  constructor(readonly canvas:HTMLCanvasElement,private sound:Foley,readonly mini=false) {
    this.stage=new Stage(canvas,mini)
  }
  dispose(){this.stopPrank();this.dismissCompany();this.props?.dispose();this.stage.dispose()}
  get stuntTime(){return this.prank?.duration}
  /** Leave reading time only for lines the board actually accepted. */
  speakStunt(stunt:Stunt){
    const pair=this.prank
    if(!pair||pair.stunt!==stunt||this.options.speed!=='normal')return
    pair.duration=streetDuration
    if(this.cutaway)this.cutaway.duration=pair.duration
    this.until=Math.max(this.until,pair.start+pair.duration)
    return pair.duration/2
  }
  private dismissCompany(){
    if(!this.company)return
    this.company.stop?.()
    this.company=undefined
    this.stage.ensemble.clear()
    this.invalidate()
  }
  private stopPrank(){
    if(!this.prank)return
    this.prank.stop?.()
    this.prank=undefined
    this.stage.street.clear()
    this.invalidate()
  }
  get busy(){return !!this.motion}
  offerSkip(now:number,waiting=false){
    if(this.motion)return now>=this.motion.skipAt
    const act=this.prank??this.cutaway
    return (waiting||!!this.cutaway)&&!!act&&act.duration>=1480&&now>=act.start+420
  }
  /** Dismiss a close-up or prank after a move has landed, without
   * landing a second time or handing over a Bughouse piece twice. */
  skipReaction(now:number){
    if(this.motion||!this.prank&&!this.cutaway)return false
    this.stopPrank()
    this.manual()
    this.until=now
    this.invalidate()
    return true
  }
  /** Land once, using the committed position, without advancing either
   * board's clock. A pending introduction has no move sound to stop yet. */
  skip(now:number){
    if(!this.motion)return
    this.motion.stop?.()
    this.finish(now,this.motion)
  }
  get tracking(){return !!this.motion?.zoom&&!this.motion.waiting||!!this.cutaway}
  get watchingAntics(){return !!this.cutaway}
  /** A player already tried to pick up their next piece. Let the actors
   * finish in the wide shot so that square stays under their finger. */
  keepBoardInView(){this.earlyReach=true}
  private get followAntics(){
    return !this.earlyReach&&!this.mini&&this.options.zoomAntics&&this.options.speed==='normal'
  }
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
    this.cutaway=undefined
    if(this.motion) {
      this.motion.zoom=false
      this.motion.room=false
    }
    this.stage.wide()
    this.canvas.classList.remove('closeup')
  }
  resize(){
    this.stage.resize()
    if(this.motion&&this.motion.room!==false)this.motion.room=undefined
    this.invalidate()
  }
  private reset() {
    this.manual()
    this.stopPrank()
    this.dismissCompany()
    this.motion=undefined
    this.solo=undefined
    this.props?.clear()
    this.drag=undefined
    this.bits.clear()
    this.earlyReach=false
    this.until=0
  }
  park() {
    this.reset()
    this.captionBand=0
    this.onLand=undefined
    this.photos=new Map()
    this.stage.markers.paint({})
    this.stage.park()
  }
  clear(pos:Position,options:Options,photos:Photos) {
    this.reset()
    this.photos=photos
    this.options=options
    this.stage.reduced=options.speed==='reduced'
    this.stage.setStyle(options.style)
    this.stage.table.labels.visible=options.coordinates&&!this.mini
    this.stage.sync(pos,photos)
    this.invalidate()
  }
  move(turn:Turn,scene:Scene|null,now:number,intro=0,timing?:TakeTiming) {
    if(this.cutaway)this.manual()
    this.stopPrank()
    this.dismissCompany()
    const {result:{move,piece}}=turn
    this.drag=undefined
    this.bits.delete(piece.id)
    if(this.solo&&!intro&&[piece.id,turn.result.captured?.id].includes(this.solo.chapter.actor.id))this.solo=undefined
    if(turn.result.captured) this.bits.delete(turn.result.captured.id)
    if(move.drop) this.stage.put(piece,move.to,this.photos)
    const spec=movement(turn,this.options,scene,!this.mini)
    if(turn.result.captured)spec.photo=this.photos.has(piece.id)||this.photos.has(turn.result.captured.id)
    const zoom=!this.mini&&this.options.speed==='normal'&&(spec.captured?this.options.autoZoom:this.options.zoomMoves)
    const duration=timing?timing.duration:zoom&&!spec.captured?Math.max(1630,Math.round(moveDuration(spec)*2.14))
      :Math.round(moveDuration(spec)*(this.options.speed==='fast'?.55:
        this.mini||spec.reduced||spec.slow?1:zoom?1.58:1.28))
    // Skip is always available by key. Avoid flashing a button on short steps.
    const skipAt=duration+intro>=1480?now+420:Infinity
    this.motion={turn,start:now+intro,duration,spec,changed:false,scene,zoom,waiting:!!intro,dialogue:!!timing,skipAt}
    if(zoom) this.motion.angle=this.planView(this.motion)
    if(spec.captured&&move.from!==null){
      const dir=center(move.to).sub(center(move.from))
      const view=this.motion.angle?.yaw??this.stage.yaw
      spec.cameraSide=shortest(Math.atan2(dir.x,dir.z)-view)>=0?-1:1
    }
    if(this.options.antics&&move.from!==null&&spec.interlude){
      const side=mopSide(spec,move.from,move.to,this.motion.angle?.yaw??this.stage.yaw)
      if(side)spec.propSide=side
    }
    if(!this.mini&&!intro) this.motion.stop=this.sound.move(spec,duration,this.pan(move.to))
    return duration+intro
  }
  private pan(sq:number) {
    return Math.max(-.72,Math.min(.72,(this.stage.where(sq).x/this.stage.width-.5)*1.55))
  }
  gesture(piece:Piece,kind:Reaction,now:number,action:Direction={}) {
    if(this.stage.reduced||!this.stage.actors.has(piece.id)) return
    const original=this.bits.get(piece.id)
    if(original&&kind==='talk'&&original.end>now) return
    if(original?.exchange&&kind==='select')return
    const end=now+reactionDuration(kind)*(this.options.speed==='fast'?.71:(action.stretch??1))
    this.bits.set(piece.id,{kind,start:now,end,...action})
    if(!['talk','select','parcel'].includes(kind)) this.until=Math.max(this.until,end)
  }
  /** Both players react on the same line. Never hold up a move to finish
   * a conversation. Only an explicitly requested close-up waits for bots. */
  speak(performance:Performance,line:0|1|2,now:number){
    const {act,seed,beats,score,duration}=performance
    const [a,b]=act.cast
    const from=this.stage.actors.get(a.id)?.square,to=line===2?undefined:this.stage.actors.get(b.id)?.square
    if(from===undefined&&to===undefined)return
    const paired=from!==undefined&&to!==undefined
    const beat=beats[line]
    const {stage}=this
    const first=paired?stage.where(from).x<=stage.where(to).x:true
    const left=this.pan(from??to!),right=this.pan(to??from!)
    const pan=(left+right)/2
    this.sound.line(excerpt(score,beat.start,beat.duration,Math.max(-1,Math.min(1,(right-left)*.95))),pan)
    if(stage.reduced)return
    if(!line&&paired&&this.followAntics&&
        (act.key==='mock'||act.key==='rude'||act.key==='near'||act.key==='castle'||act.key==='shuffle')){
      const start=center(from),end=center(to)
      const angle=sightline(stage,[start,end],[from,to],sideView(stage,start,end,1.06))
      this.cutaway={angle,from,to,start:now,duration}
      this.until=Math.max(this.until,now+duration)
    }
    for(const part of [0,1] as const){
      if(line===2&&part===1)continue
      const id=act.cast[part].id
      if(!stage.actors.has(id))continue
      const previous=this.bits.get(id)?.exchange
      const side=previous?.act===act?previous.side:first===(part===0)?1:-1
      this.bits.set(id,{kind:'talk',toward:line===2?undefined:act.cast[part?0:1].id,start:now,end:now+beat.duration,
        exchange:{act,seed,part,line,side}})
    }
    this.invalidate()
  }
  monologue(chapter:Chapter,now:number,duration:number,name:string,square:number){
    const {actor,id}=chapter
    const {moment,seed}=latest(chapter)
    const stop=this.sound.line(scoreSerial(id,moment,seed,{name,role:actor.role},duration),this.pan(square))
    if(this.stage.reduced||!this.stage.actors.has(actor.id))return
    if(!this.props){
      this.props=new SerialProps()
      this.stage.storyProps.add(this.props.root)
    }
    this.bits.delete(actor.id)
    this.solo={chapter,start:now,end:now+duration,stop}
    // A departing piece speaks just before a slow capture. Its close-up
    // follows the capture directly, so spare the audience a second zoom.
    if(moment!=='taken'&&this.followAntics){
      const at=center(square)
      const angle=sightline(this.stage,[at],[square],this.stage.yaw,.73)
      this.cutaway={angle,from:square,to:square,start:now,duration}
      this.until=Math.max(this.until,now+duration)
    }
    this.invalidate()
  }
  endSpeech(){
    this.solo?.stop?.()
    this.solo=undefined
    this.props?.clear()
    for(const [id,bit] of this.bits)if(bit.exchange)this.bits.delete(id)
    this.invalidate()
  }
  stunt(stunt:Stunt,now:number,seed=0) {
    const {actor,target,kind,variant}=stunt
    if(!this.options.antics||this.stage.reduced||(kind==='rude'&&!this.options.cheeky)) return
    const from=this.stage.actors.get(actor.id)?.square,to=this.stage.actors.get(target.id)?.square
    if(from===undefined||to===undefined)return
    const zoom=this.followAntics
    const stretch=zoom?1.38:1
    const story=streetScene(kind,variant)
    const duration=story?(this.options.speed==='fast'?1640:streetQuiet):
      reactionDuration(kind)*stretch
    if(zoom){
      const a=center(from),b=center(to)
      const angle=sightline(this.stage,[a,b],[from,to],sideView(this.stage,a,b,1.06),story?.45:.60)
      this.cutaway={angle,from,to,start:now,duration}
    }
    if(story){
      // Both performers commit to the same hand, even if the camera
      // subsequently crosses their line or the player rotates the board.
      const yaw=this.cutaway?.angle.yaw??this.stage.yaw
      const delta=center(to).sub(center(from))
      const side=delta.x*Math.cos(yaw)-delta.z*Math.sin(yaw)>=0?1:-1
      this.bits.delete(actor.id)
      this.bits.delete(target.id)
      this.prank={story,seed,stunt,side,start:now,duration}
      this.until=Math.max(this.until,now+duration)
      return
    }
    this.gesture(actor,kind,now,{toward:target.id,stretch,variant})
    this.gesture(target,kind==='slap'?'dodge':'glare',now,{toward:actor.id,stretch,variant})
    this.sound.cue(playedGag(stunt) as Cue,actor.role,this.pan(from),stretch)
  }
  crowd(pos:Position,now:number,kind:(p:Piece)=>Reaction|undefined,ensemble?:GroupTake) {
    if(!this.options.antics) return
    for(const piece of pos.board) {
      if(!piece) continue
      const reaction=kind(piece)
      if(reaction) this.gesture(piece,reaction,now,{ensemble,first:piece.color!==pos.turn})
    }
  }
  private finish(now:number,motion:Motion){
    this.manual()
    this.motion=undefined
    const {turn,scene}=motion
    const {position,status}=turn.result
    // A checking move can also draw by repetition, 50 moves or material.
    const mate=status.reason==='checkmate'
    const take=turn.tie??turn.ensemble
    this.stage.sync(position,this.photos)
    if(this.options.antics&&!this.stage.reduced){
      turn.reaction=turn.tie?tied(turn.tie).id:status.check?
        turn.ensemble!==undefined?company(turn.ensemble,mate).id:mate?'mate':'alarm':
        scene?.stunt?playedGag(scene.stunt):undefined
      if(!this.mini&&take!==undefined){
        const duration=reactionDuration(turn.tie?'draw':mate?'mate':'check')*(this.options.speed==='fast'?.71:1)
        const king=position.board[kingSquare(position,position.turn)]!
        const lead=turn.tie?position.board[kingSquare(position,turn.result.piece.color)]!:turn.result.piece
        const stop=this.sound.line(scoreEnsemble(take,mate,turn.seed,duration),0)
        this.company={take,mate,seed:turn.seed,actor:lead.id,
          king:king.id,start:now,duration,stop}
      }
    }
    if(turn.tie) {
      this.crowd(position,now,()=>'draw',turn.tie)
    } else if(status.check) {
      this.crowd(position,now,p=>mate?
        p.color===position.turn?'mate':'cheer':
        p.color===position.turn?'alarm':'check',turn.ensemble)
    } else if(scene?.stunt&&!scene.exchange) this.stunt(scene.stunt,now,turn.seed)
    this.onLand?.(turn,scene)
    // The board has decided whether to interrupt a line or play silently.
    // Only the accepted dialogue supplies wordless character voices.
    if(this.prank&&this.prank.stunt===scene?.stunt){
      const {stunt,story,seed,duration,side}=this.prank
      const {actor,target}=stunt
      const cast=(p:Piece)=>({role:p.role,name:turn.remarks?.find(r=>r.piece.id===p.id)?.name??''})
      const row=reading(story,turn.remarks?.[0]?.text)
      const score=scoreStreet(story.id,seed,duration,[cast(actor),cast(target)],row!==undefined,row)
      if(side<0)for(const hit of score.hits)hit.offset*=-1
      const pan=(this.pan(this.stage.actors.get(actor.id)!.square)+this.pan(this.stage.actors.get(target.id)!.square))/2
      this.prank.stop=this.sound.line(score,pan)
    }
    // If the general cooldown stopped the exchange, the pair can still do
    // their wordless trick. Never put two different takes on top of each other.
    if(scene?.stunt&&scene.exchange&&!turn.remarks?.length)this.stunt(scene.stunt,now)
    this.earlyReach=false
    this.invalidate()
  }
  /** A drop has priority over the ending of its own capture on the other
   * board. The actor can be in only one place at a time. */
  release(piece:Piece,now:number){
    const motion=this.motion
    if(!motion||motion.turn.result.captured?.id!==piece.id)return
    if(this.solo?.chapter.actor.id===piece.id)this.endSpeech()
    this.skip(now)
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
    if(this.prank){
      const {stunt:{actor,target},story,start,duration,seed,side}=this.prank
      const first=model.piece.id===actor.id
      if(first||model.piece.id===target.id){
        const t=normal((now-start)/duration)
        const toward=this.stage.actors.get(first?target.id:actor.id)?.square
        const pose=streetPose(story.id,first?0:1,t,first?side:side===1?-1:1,seed)
        return path(pose,square,square,this.stage.heading,entrance(t),toward)
      }
    }
    const solo=this.solo
    if(solo&&solo.chapter.actor.id===model.piece.id){
      const {moment,seed}=latest(solo.chapter)
      const t=normal((now-solo.start)/(solo.end-solo.start))
      return {pose:serialPose(solo.chapter.id,moment,t,seed),at:center(square),bearing:0,reveal:entrance(t)}
    }
    const bit=this.bits.get(model.piece.id)
    if(bit&&now>=bit.start&&(now<bit.end||bit.exchange?.line===0)) {
      const toward=bit.toward?this.stage.actors.get(bit.toward)?.square:undefined
      const side=toward===undefined||this.stage.where(toward).x>=this.stage.where(square).x?1:-1
      const t=normal((now-bit.start)/(bit.end-bit.start))
      if(bit.exchange){
        const {act,part,line,seed}=bit.exchange
        // Re-evaluate left and right when the board turns between players.
        const facing=toward===undefined||Math.abs(this.stage.where(toward).x-this.stage.where(square).x)<.01?
          bit.exchange.side:side
        const bearing=facing*Math.PI/2
        if(!act.key){
          const pose=personalPose(act.name,act.era,model.piece.role,part,line,t,facing,seed)
          const reveal=entrance(line===2?t:(line+t)/2)
          return {pose,at:center(square),reveal,bearing}
        }
        return {...boardPose(act.key,act.row,part,line===0?0:1,t,facing,seed),at:center(square),bearing}
      }
      const pose=typeof bit.ensemble==='string'?
        tiePose(bit.ensemble,model.piece.role,model.seed,t,!!bit.first,this.options.style):
        bit.ensemble!==undefined?
        ensemblePose(bit.kind as EnsembleKind,model.piece.role,model.seed,t,bit.ensemble,this.options.style):
        perform(bit.kind,model.piece.role,model.seed,t,side,bit.variant,bit.name)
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
    if(id===piece.id){
      const sample=path(sampleMove(spec,t),from??to,to,view,show,spec.special==='enPassant'?move.capture:undefined)
      if(spec.propSide)rap(sample.pose,t,spec.propSide,sample.bearing??0)
      return sample
    }
    if(id===captured?.id) return path(sampleVictim(spec,t),move.capture!,move.capture!,view,show,from??to)
    const observer=clip.audience
    if(clip.zoom&&observer?.id===id&&this.options.antics&&!this.bits.has(id)&&this.solo?.chapter.actor.id!==id){
      const pose=spectatorPose(model.piece.role,this.stage.style,t,observer.side,model.seed^spec.seed,model.restYaw)
      return {pose,at:center(observer.square)}
    }
    if(move.castle&&turn.before.board[move.rookFrom!]!.id===id) {
      return path(samplePartner(spec,t),move.rookFrom!,move.rookTo!,view,show)
    }
  }
  private spaceForJump(clip:Motion) {
    const {spec,turn:{result:{piece,move}}}=clip
    const {stage}=this
    if(!this.mini&&move.from!==null&&(isOvation(spec)||isLifting(spec)||needsHeadroom(spec)||isCarpet(spec)||isInflation(spec)||isCounting(spec)))return lessonRoom(stage,move.from,move.to)
    // The king vaults the rook even if one of them finishes in place.
    // A reserve piece falls straight onto its only square.
    const airborne=move.castle||move.drop||spec.role==='n'&&!spec.special&&!spec.captured
    if(spec.reduced||!(airborne||spec.promotion))return 0
    const {zoom,elevation}=stage.view
    if(zoom!==1||Math.abs(elevation-playAngle(stage.style))>1e-6)return 0
    if(spec.promotion)return promotionRoom(stage,move.to,spec.promotion)
    if(Math.min(stage.where(move.from??move.to,3.9).y,stage.where(move.to,3.9).y)>stage.height*.08)return 0
    const actor=stage.actors.get(piece.id)?.model
    if(!actor)return 0
    const withProps=this.options.antics&&!this.mini&&!spec.special
    const room=jumpRoom(stage,actor,spec,t=>this.moving(actor,clip.start+t*clip.duration,clip)!,withProps)
    stage.afterRehearsal()
    return room
  }
  /** On the wide board the balloon stays still. Reserve the part of the
   * move that the actors spend in conversation, including a knight's arc. */
  speakingPath(){
    const clip=this.motion
    if(!clip?.dialogue||clip.zoom)return []
    const {spec,turn:{result:{move,piece,captured}}}=clip
    if(!captured||move.from===null)return []
    const heads=[]
    for(const t of [0,.04,.10,.15,.19,.222,.24,.26,.28,.31,.348,.385,.445,.5,.575,.64,.735,.85]){
      for(const actor of [piece,captured]){
        const entering=actor===piece
        const pose=entering?sampleMove(spec,t):sampleVictim(spec,t)
        if(pose.scale<.25)continue
        const {at}=path(pose,entering?move.from:move.to,move.to,this.stage.heading,1)
        at.y+=pose.lift+pose.scale*pose.stretch*headY[actor.role]
        heads.push(this.stage.project(at))
      }
    }
    // Project the prop marks too. A hat or a tossed prize can travel
    // beyond either face, especially across a low, wide board.
    const marks=isCounting(spec)?countingPath:isLookingGlass(spec)?lookingGlassPath:isOvation(spec)?ovationPath:isSplashZone(spec)?splashPath:[]
    for(const [u,y,x=0,z=0] of marks){
      const at=center(move.from).lerp(center(move.to),u)
      at.x+=x;at.y+=y;at.z+=z
      heads.push(this.stage.project(at))
    }
    return heads
  }
  private planView(clip:Motion) {
    const {move}=clip.turn.result,stage=this.stage
    const from=move.from??move.to
    const start=center(from),end=center(move.to)
    if(move.castle) {
      const rook=center(move.rookTo!)
      return sightline(stage,[end,rook],[from,move.rookFrom!],stage.yaw,.67)
    }
    const taking=move.capture!==undefined
    const line=end.clone()
    if(clip.spec.special==='enPassant')line.z=start.z-(end.z-start.z)
    const yaw=move.drop?stage.yaw:sideView(stage,start,line,taking?.96:.54)
    if(taking){
      // The pair may be closer to the destination than a fixed fraction
      // of the path predicts. Protect both actors, the entry into the
      // exchange and the place between them where hands and props meet.
      const victim=center(move.capture!)
      const lead=start.clone().lerp(end,sampleMove(clip.spec,.5).advance)
      const contact=lead.clone().lerp(victim,.5)
      const entrance=path(sampleMove(clip.spec,.4),from,move.to,yaw,1,
        clip.spec.special==='enPassant'?move.capture:undefined).at
      const ignore=[from,move.capture!]
      const angle=sightline(stage,[victim,lead,contact,entrance],ignore,yaw,.60,'capture')
      if(this.options.antics){
        const {spec}=clip
        const centre=isBudget(spec)||isCounting(spec)||isCufflink(spec)||isInflation(spec)||isLookingGlass(spec)||isSlate(spec)||isLifting(spec)||isOvation(spec)||isAfterYou(spec)||isRollCall(spec)||isAllergy(spec)||isParking(spec)||
          isRefund(spec)||isFlatpack(spec)||isCarpet(spec)
        const mark=centre ? .5 : !spec.interlude&&!spec.encore&&spec.captured ? propAt[spec.role+spec.captured] : undefined
        const extra=spectator(stage,lead,victim,ignore,angle,mark)
        if(extra&&!this.bits.has(extra.id)&&this.solo?.chapter.actor.id!==extra.id)clip.audience=extra
      }
      return angle
    }
    const points=move.drop?[end]:[start.clone().lerp(end,.31),start.clone().lerp(end,.7),end]
    return sightline(stage,points,[from,move.to],yaw)
  }
  private trackWalk(clip:Motion,clock:number,t:number) {
    const {move}=clip.turn.result,{spec}=clip
    const from=center(move.from??move.to),to=center(move.to)
    const stage=this.stage
    let span=Math.min(spec.distance,2.4)
    const tall=spec.role==='n'||move.drop||move.castle
    const focus=from.clone().lerp(to,.5)
    if(move.castle){
      const a=center(move.rookFrom!),b=center(move.rookTo!)
      const low=from.clone().min(to).min(a).min(b)
      const high=from.clone().max(to).max(a).max(b)
      span=low.distanceTo(high)
      focus.copy(low).lerp(high,.5)
    }else if(spec.distance>span){
      // Pan just enough for long slides. Stay still for the short moves.
      const travel=normal((spec.distance*sampleMove(spec,t).advance-span*.5)/(spec.distance-span))
      focus.lerpVectors(from,to,(span*.5+(spec.distance-span)*travel)/spec.distance)
    }
    focus.y+=tall ? 1.22 : spec.role==='p'&&!move.promotion ? .70 : .91
    const margin=(!spec.special?walkMargins[spec.role]?.[moveVariant(spec)]:undefined)??1.76
    const height=Math.max(tall?3.96:spec.role==='p'?2.88:3.23,(span+margin)*stage.height/stage.width)
    const w=normal(Math.min(clock/.262,(1-clock)/.252))
    this.lens(focus,height,clip.angle!,w*w*(3-2*w))
  }
  private track(clip:Motion,clock:number,t:number) {
    const {turn:{result:{move}},spec}=clip
    if(!spec.captured){this.trackWalk(clip,clock,t);return}
    const stage=this.stage
    const victim=center(move.capture!)
    const from=center(move.from!), to=center(move.to)
    const at=from.lerp(to,sampleMove(spec,t).advance)
    const span=at.distanceTo(victim)
    const focus=at.lerp(victim,.54)
    const knight=spec.role==='n'||(spec.role==='k'&&spec.captured==='n')
    const flying=spec.encore&&['br','bp','pb','qr','kp'].includes(spec.role+spec.captured)
    const frame=spec.interlude?storyBox[spec.role+spec.captured]:undefined
    focus.y+=frame?frame[0]:knight?1.14:flying?.96:.61
    // Let the audience see the last reply after landing. The bishop
    // might catch the hiccup or acknowledge a request from the gallery.
    const late=this.options.antics&&!spec.encore&&!spec.interlude&&!spec.cheeky&&!spec.special&&
      ['bb','bn','nq','nr'].includes(spec.role+spec.captured)
    const weight=captureWeight(clock,spec.interlude&&spec.slow,late?(spec.slow?'slow':'normal'):undefined)
    const height=Math.max(frame?Math.max(2.57,frame[1]+.4):knight?3.82:flying?3.54:3.12,
      (span+(frame?Math.max(1.95,frame[2]+.22):1.9))*Math.max(.75,stage.height/stage.width))
    // The rook tips over on its base, then the pawn changes costume on
    // the last rank. Keep both the falling wall and the new crown in shot.
    const padding=move.promotion?.28:0
    if(needsHeadroom(spec))this.lens(...lessonShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isParking(spec))this.lens(...parkingShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isAfterYou(spec))this.lens(...afterYouShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isRollCall(spec))this.lens(...rollCallShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isRefund(spec))this.lens(...refundShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isFlatpack(spec))this.lens(...flatpackShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isCarpet(spec))this.lens(...carpetShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isOvation(spec))this.lens(...ovationShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isLifting(spec))this.lens(...liftingShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isSlate(spec))this.lens(...slateShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isLookingGlass(spec))this.lens(...lookingGlassShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isInflation(spec))this.lens(...inflationShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isCufflink(spec))this.lens(...cufflinkShot(focus,height,clip.angle!,clock,t),clip.dialogue?this.captionBand:0)
    else if(isCounting(spec))this.lens(...countingShot(focus,height,clip.angle!,clock,t,move.from!,move.to),clip.dialogue?this.captionBand:0)
    else if(isBudget(spec))this.lens(...budgetShot(focus,height,clip.angle!,clock,t,move.from!,move.to),clip.dialogue?this.captionBand:0)
    else this.lens(focus,height+padding,clip.angle!,weight,clip.dialogue?this.captionBand:0)
  }
  private followReaction(shot:Cutaway,now:number){
    const t=normal((now-shot.start)/shot.duration)
    if(t>=1){this.manual();this.invalidate();return}
    const {stage}=this
    const a=center(shot.from),b=center(shot.to)
    const space=this.prank?Math.abs(this.captionBand):0
    const gap=a.distanceTo(b)
    const high=this.prank?.story.id==='snowball'||this.prank?.stunt.kind==='mock'
    const height=this.prank?Math.max(high?2.22:2.10,(gap+1.82)*(stage.height-space)/stage.width):
      Math.max(2.85,(gap+1.89)*stage.height/stage.width)
    const focus=a.lerp(b,.5)
    focus.y+=this.prank?(high?.74:.67):.86
    const blend=normal(Math.min(t/.235,(1-t)/.20))
    this.lens(focus,height,shot.angle,blend*blend*(3-2*blend),this.prank?this.captionBand:0)
  }
  private lens(focus:Vector3,height:number,angle:Angle,weight:number,headroom=0){
    this.stage.closeup(focus,height,angle.elevation,angle.yaw,weight,headroom)
    this.canvas.classList.add('closeup')
    this.canvas.style.setProperty('--feather',(weight*5).toFixed(2)+'%')
  }
  tick(now:number) {
    let clip=this.motion
    if(this.solo&&now>=this.solo.end){
      this.solo=undefined
      this.props?.clear()
      this.invalidate()
    }
    if(clip?.waiting){
      if(now<clip.start)clip=undefined
      else{
        clip.waiting=false
        clip.stop=this.sound.move(clip.spec,clip.duration,this.pan(clip.turn.result.move.to))
      }
    }
    if(clip) {
      const clock=normal((now-clip.start)/clip.duration)
      const t=actionTime(clock,clip.spec.slow)
      const {move,position}=clip.turn.result
      if(clip.zoom&&clock<1) this.track(clip,clock,t)
      else if(t<1) {
        clip.room??=this.spaceForJump(clip)
        if(clip.room)this.stage.widen(isCounting(clip.spec)?countingWide(clip.room,t):clip.room*jumpWeight(t,!!clip.spec.promotion))
      }
      if(t>=1) this.finish(now,clip)
      else if(!clip.changed&&move.promotion&&t>=promotionAt) {
        this.stage.put(position.board[move.to]!,move.to,this.photos)
        clip.changed=true
      }
    }
    if(this.cutaway)this.followReaction(this.cutaway,now)
    if(this.prank&&now>=this.prank.start+this.prank.duration)this.stopPrank()
    for(const [id,bit] of this.bits) if(now>=bit.end+(bit.exchange?.line===0?140:0)) {
      this.bits.delete(id)
      this.invalidate()
    }
    if(this.company&&now>=this.company.start+this.company.duration){
      this.company=undefined
      this.invalidate()
    }
    const animate=!!this.company||!!this.motion||!!this.solo||!!this.prank||this.bits.size>0
    // Software renderers can take hundreds of milliseconds for one full
    // board. Reserve that work for gestures, moves, camera and material changes.
    const still=this.stage.reduced||this.mini||this.stage.skipIdle||this.stage.style==='court'
    if(!animate&&!this.dirty&&this.revision===artRevision()&&(still||now-this.lastFrame<1000/24)) return
    const business=clip&&this.motion&&this.options.antics&&!this.mini?{
      spec:clip.spec,t:actionTime(normal((now-clip.start)/clip.duration),clip.spec.slow),
      lead:clip.turn.result.piece.id,victim:clip.turn.result.captured?.id,
    }:undefined
    const arranged=this.stage.arrange(now/1000,(model,sq)=>{
      if(clip&&this.motion) {
        const value=this.moving(model,now,this.motion)
        if(value) return value
      }
      return this.acting(model,sq,now)
    },business)
    this.props?.clear()
    if(this.solo&&this.props){
      const {chapter,start,end}=this.solo
      const {actor,id}=chapter
      const model=this.stage.actors.get(actor.id)?.model
      const pose=arranged.get(actor.id)?.pose
      if(model&&pose&&this.drag?.id!==actor.id)
        this.props.update(id,latest(chapter).moment,normal((now-start)/(end-start)),model,pose,this.stage.style)
    }
    if(this.prank){
      const {story,stunt:{actor,target},start,duration,side}=this.prank
      if(this.drag?.id!==actor.id&&this.drag?.id!==target.id)
        this.stage.streetBusiness(story.id,normal((now-start)/duration),actor,target,arranged,side)
    }
    if(this.company){
      const {take,mate,seed,actor,king,start,duration}=this.company
      const a=this.stage.actors.get(actor),k=this.stage.actors.get(king)
      if(a&&k&&this.bits.get(actor)?.ensemble===take&&this.bits.get(king)?.ensemble===take&&
          this.drag?.id!==actor&&this.drag?.id!==king)
        this.stage.ensemble.update(take,mate,seed,normal((now-start)/duration),
          a.model,k.model,this.stage.heading,this.stage.style)
    }
    this.stage.renderArranged(arranged,this.tracking)
    this.dirty=false
    this.revision=artRevision()
    this.lastFrame=now
  }
}
