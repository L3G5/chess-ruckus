import {atBeat,type Sequence} from '../../work/russian-comedy/stories'
import { isDelivery } from '../../work/russian-comedy/deliveries'
import { streetDuration, streetScene } from '../../work/russian-comedy/street'
import { StoryStage } from './stories'
import {storyBox} from '../../work/russian-comedy/frame'
import { Vector3 } from 'three'
import { scoreEnsemble } from '../../work/ru-ensemble-foley'
import { backRowPose, frontRowPose, rowTiming } from '../../work/ru-spectator-reel'
import { rowSound } from '../../work/ru-spectator-reel/sound'
import type { Score } from '../../work/foley/score'
import { groupFrames, supportingCast } from './ensemble'
import { rehearse } from './lens'
import { type Position, type Piece } from '../../work/chess'
import {
  actionTime, moveDuration, promotionAt, reactionDuration, sampleMove, samplePartner,
  sampleVictim, type MoveSpec,
} from '../../work/choreography'
import { sampleConversation } from '../../work/double-acts'
import { performance as perform } from '../game/reactions'
import { productionFor } from '../../work/eras'
import type { Cue } from '../../work/foley'
import { Stage, center, type Photos, type FrameSource } from '../art/stage'
import { crowdedCapture, entrance, path } from '../art/show'
import type { SetStyle } from '../game/options'
import type { Curtain } from '../game/finale'
import type { TakeTiming } from '../game/capture'
import type { Turn } from '../game/match'
import { publicCast } from './reprise'
import { type Clip, staging, castFor } from './catalogue'

// Room around the route in squares. Wide props need room to either side.
// A high gesture can also shift the centre of the frame or raise its roof.
const moveFrames:Record<string,{padding?:number,rise?:number,height?:number}>={
  p2:{padding:1.98}, p3:{padding:1.98}, p9:{rise:.19}, p10:{padding:1.98}, p11:{padding:1.98},
  n1:{padding:1.8,height:3.8}, n4:{rise:.08}, n6:{padding:3.1,rise:.08},
  n8:{padding:1.8,height:3.8}, n9:{padding:2.55,rise:.239}, n10:{rise:.15,height:3.73},
  b2:{padding:2.65}, b3:{padding:2.65,rise:.19}, b7:{rise:.19},
  b8:{padding:1.83}, b9:{padding:1.98}, b11:{padding:2.25}, b13:{rise:.075}, b14:{rise:.096,padding:1.81},
  r0:{padding:1.73}, r1:{padding:1.98}, r2:{padding:1.73}, r6:{padding:1.73}, r8:{padding:1.98},
  r12:{rise:.109,padding:1.94}, r13:{rise:.231,height:2.414},
  q0:{padding:1.98,rise:.19}, q1:{padding:1.73}, q2:{padding:1.98},
  q4:{padding:1.98,rise:.19}, q8:{rise:.19}, q11:{padding:1.73},
  k2:{padding:1.73,rise:.145}, k5:{height:2.24,padding:1.8,rise:.136},
  k6:{rise:.19}, k7:{rise:.08}, k10:{height:2.56,padding:2.77,rise:.39},
}

export class Theatre {
  readonly stage:Stage
  private stories:StoryStage
  private shared:boolean
  sequence?:Sequence
  private actors!:ReturnType<typeof castFor>
  private places!:ReturnType<typeof staging>
  private clip!:Clip
  private company?:ReturnType<typeof supportingCast>
  private promoted?:Piece
  private seed=0
  private angle=0
  private facing=0
  private tilt=.348
  private scale=1
  private pivot=new Vector3()
  private lastClock=0
  private stillAt=Infinity
  private runningTime=0
  private height=1
  private span=1
  private padding=1.45
  private lens:ReturnType<typeof rehearse>
  private large=false
  private get fitted(){return this.large||this.clip.group==='captures'||this.clip.group==='moves'||this.clip.special==='drop'}

  constructor(target:HTMLCanvasElement|Stage,style:SetStyle,private initial:Position[],private photos:Photos,private curtain?:Curtain) {
    this.shared=target instanceof Stage
    this.stage=target instanceof Stage?target:new Stage(target,false,style)
    this.stage.inLibrary=true
    this.stories=new StoryStage(this.stage)
    this.stage.table.labels.visible=false
    this.stage.markers.mesh.visible=false
    this.stage.reduced=true
  }
  get cast(){return this.actors}
  get street(){return streetScene(this.clip.react,this.clip.gag)}
  get spec(){return this.places.spec}
  get framing(){return {angle:this.angle,tilt:this.tilt,scale:this.scale}}
  matchFraming({angle,tilt,scale}:Theatre['framing']){
    this.angle=angle
    this.tilt=tilt
    this.scale=scale
    this.draw(this.lastClock)
  }
  delivery?:TakeTiming
  /** Leave time for two lines in the library. The move on the real
   * board is never blocked for this longer reading. */
  get groupDuration(){return this.clip.react==='draw'?3440:this.clip.answer==='mate'?4480:3940}
  get duration(){
    if(this.delivery)return this.delivery.duration
    if(this.clip.spectator)return rowTiming.duration
    if(this.sequence)return this.sequence.duration
    if(this.company)return this.groupDuration
    if(this.street)return streetDuration
    if(this.clip.duo) return this.runningTime
    if(this.clip.solo) return 1840
    if(this.clip.react) return reactionDuration(this.clip.react)
    // Let a small gesture finish before the viewer has to reach for Replay.
    if(this.clip.group==='moves') return Math.max(1680,Math.round(moveDuration(this.spec)*2.18))
    return Math.round(moveDuration(this.spec)*(this.spec.captured?1:1.68))
  }
  get sound():MoveSpec|Cue|Score {
    if(this.clip.spectator)return rowSound(this.clip.role,this.seed,!!this.delivery)
    if(this.clip.ensemble!==undefined)
      return scoreEnsemble(this.clip.ensemble,this.clip.answer==='mate',this.seed,this.duration)
    const kind=this.clip.react
    if(!kind) return this.spec
    if(kind==='cheer') return 'win'
    if(kind==='alarm') return 'check'
    if(this.clip.gag)return this.clip.id as Cue
    return kind as Cue
  }
  load(clip:Clip,style:SetStyle,seed:number,turn?:Turn,sequence?:Sequence,cast?:string) {
    this.delivery=undefined
    this.sequence=sequence
    this.stories.clear()
    this.clip=clip
    this.lens=undefined
    this.seed=seed
    const stage=this.stage
    stage.setStyle(style)
    stage.table.labels.visible=false
    this.actors=(!turn&&cast?publicCast(clip,this.initial,cast):undefined)??castFor(clip,this.initial,seed,turn,this.curtain)
    this.places=staging(clip,seed,turn,this.actors.lead.color)
    this.places.spec.style=style
    if(this.places.spec.captured){
      this.places.spec.crowded=!!turn&&crowdedCapture(turn)
      this.places.spec.cameraSide=-1
    }
    const {lead,partner}=this.actors
    const {from,to,other,otherTo,spec}=this.places
    if(spec.captured&&partner)spec.photo=this.photos.has(lead.id)||this.photos.has(partner.id)
    this.promoted=clip.promotion?{...lead,role:clip.promotion,promoted:true}:undefined
    const board:(Piece|null)[]=Array(64).fill(null)
    board[from]=lead
    if(partner) board[other]=partner
    if(this.actors.third)board[other+1]=this.actors.third
    // A lonely purse needs two bare kings. A reenactment always uses the
    // actual survivors, including any last minor piece on either side.
    const survivors=turn?.result.position??(clip.ensemble==='insufficient'?
      {...this.initial[0],board}:this.initial[0])
    this.company=clip.ensemble===undefined?undefined:supportingCast(survivors,lead,partner!,seed)
    stage.sync(this.company??{board},this.photos)
    const start=center(from),end=center(to)
    const direction=(spec.distance?end:center(other)).clone().sub(start)
    this.angle=direction.lengthSq()>0?Math.atan2(direction.x,direction.z)-Math.PI/2:-.27
    this.tilt=.348
    if(clip.castle)this.angle=lead.color==='w'?0:Math.PI
    if(clip.spectator){this.angle=.475;this.tilt=.248}
    if(spec.special==='enPassant'){
      // Both pawns overlap at contact from the usual side-on lens. Look
      // over the empty file instead and leave the exit square in the shot.
      this.angle=Math.atan2(-direction.x*.58,-direction.z)
      this.tilt=.52
    }
    this.facing=this.angle
    this.stage.poseView={yaw:this.facing,elevation:this.tilt}
    this.scale=1
    const points=[start,end,...partner?[center(other),center(otherTo)]:[]]
    const lo=points.reduce((a,b)=>a.min(b),start.clone())
    const hi=points.reduce((a,b)=>a.max(b),start.clone())
    this.pivot=lo.clone().lerp(hi,.5)
    this.span=hi.distanceTo(lo)
    const leaps=(lead.role==='n'&&!clip.react)||clip.special==='drop'||!!clip.special?.startsWith('castle')
    const pair=spec.role+(spec.captured??'')
    const high=['pp','bq','rb','rr','qb'].includes(pair)
    const tall=lead.role==='n'&&!clip.react
    this.height=tall?3.52:leaps?3.3:pair==='kn'?3.03:high?2.54:spec.captured?2.22:clip.react==='slap'?1.87:2.04
    this.pivot.y+=tall?1.32:leaps||pair==='kn'?1.16:high?.93:spec.captured?.735:lead.role==='p'?.57:.67
    const frame=moveFrames[clip.id]
    this.padding=frame?.padding??(clip.id==='bxn'||clip.id==='qxn-flirt'?1.98:1.45)
    this.pivot.y+=frame?.rise??0
    this.height=frame?.height??this.height
    if(clip.special==='promotion'||clip.id==='alarm'||clip.id==='shuffle')this.pivot.y+=.19
    if(clip.special==='drop')this.pivot.y+=.15
    if(clip.id==='pass'||clip.id==='castle960'||clip.special==='drop')this.height+=.21
    if(this.street){
      this.pivot.y=this.street.id==='snowball'?.75:.70
      this.height=2.17
      this.padding=1.91
    }
    if(clip.interlude){
      const [y,height,padding]=storyBox[pair]
      this.pivot.y=y
      this.height=height
      this.padding=padding
    }
    if(clip.encore) {
      // The winding key, rocket, fishing line and lifting act leave the board.
      const lift:Record<string,number>={pb:.44,br:.64,bp:.35,rp:.16,qr:.4,rb:.2}
      const extra=lift[pair]??0
      this.pivot.y+=extra/2
      this.height+=extra
      if(['bb','rr','qn'].includes(pair))this.padding=1.9
      if(['bq','qq','qb'].includes(pair))this.padding=2.24
      if(pair==='rq')this.padding=2.58
    }
    if(clip.castle){
      this.height=3.82
      this.padding=2.28
      this.pivot.y=1.415
    }
    if(spec.special==='enPassant'){
      this.pivot.y=.61
      this.height=2.29
    }
    if(clip.solo){
      this.height=lead.role==='p'?1.82:2.13
      this.pivot.y=lead.role==='p'?.61:.735
      this.padding=1.84
    }
    if(clip.spectator){
      // Look down the file. The pawn in the second row comes into view
      // just as the spectator in the first row leans to the left.
      const royal=lead.role==='k'||lead.role==='q'
      this.pivot.y=royal?.628:lead.role==='p'?.488:.56
      this.height=royal?1.85:lead.role==='p'?1.58:1.72
      this.padding=1.16
    }
    if(clip.id==='slap-clap'||clip.id==='mock-crown')this.pivot.y+=.115
    if(clip.duo){
      const line=productionFor(style).conversation(...clip.duo)!
      this.runningTime=3040+Math.max(line.line.length,line.reply?.length??0)*27
      // A king can straighten up to his full height on the last beat.
      const royal=[lead.role,partner?.role].some(role=>role==='q'||role==='k')
      this.pivot.y=royal ? .72 : .615
      this.height=royal ? 2.13 : 1.9
      this.padding=1.75
    }
    if(sequence){
      // The actors keep their marks for the whole conversation. Frame both of
      // them and leave room for the open window, wardrobe and kitchen clock.
      const pawns=!!(sequence.table||sequence.personal)&&lead.role==='p'&&partner?.role==='p'
      this.pivot.y=pawns?.50:.72
      this.height=pawns?1.6:2.15
      this.span=1.14
      this.padding=pawns?1.55:1.76
      if((sequence.personal||isDelivery(sequence.table))&&style==='festival'&&[lead.role,partner?.role].includes('k')){
        // Leave room for the tallest crown when the king springs up.
        this.pivot.y+=.077
        this.height+=.154
      }
      if(sequence.serial){
        this.pivot.y=lead.role==='p'?.47:.77
        this.height=lead.role==='p'?1.5:2.05
        this.span=0
        this.padding=1.68
      }
      if(sequence.trio||sequence.finale||sequence.specialPlay){
        this.pivot.copy(center(27))
        this.pivot.y+=sequence.trio?.68:.72
        this.angle=this.facing=0
        this.stage.poseView={yaw:0,elevation:this.tilt}
        this.height=sequence.trio?2.22:2.25
        this.span=sequence.trio?2.28:1.14
        this.padding=sequence.trio?2.18:1.96
        if(sequence.specialPlay==='postcard-knight'){
          // The parcel enters from offstage. Leave headroom for the arc
          // over the crown, especially on the tall festival king.
          const lift=style==='festival'?.16:style==='court'?.088:.135
          this.pivot.y+=lift
          this.height+=2*lift
        }
      }
    }
    if(this.company){
      const high=clip.ensemble===4||clip.ensemble===1||clip.ensemble==='insufficient'
      this.pivot.set(0,this.company.wings?.70:high?.9:.75,this.company.wings?0:.53)
      this.angle=this.facing=0
      this.tilt=this.company.wings?.54:.35
      stage.poseView={yaw:0,elevation:this.tilt}
      this.height=this.company.wings?2.64:high?2.91:2.44
      this.span=[1.1,2.72,3.32][this.company.wings]
      this.padding=1.36
    }
    this.draw(0)
  }
  resize(){
    this.stage.resize()
    if(this.clip) this.draw(this.lastClock)
  }
  orbit(dx:number,dy:number,zoom=1){
    this.angle+=dx
    this.tilt=Math.min(1.38,Math.max(.12,this.tilt+dy))
    this.scale=Math.max(.65,Math.min(1.75,this.scale*zoom))
    this.draw(this.lastClock)
  }
  enlarge(enabled:boolean){
    this.large=enabled
    this.resize()
  }
  settle(now:number){
    if(now<this.stillAt)return
    this.stillAt=Infinity
    this.stage.sharpen()
  }
  draw(clock:number){
    this.lastClock=clock
    this.stillAt=performance.now()+105
    if(this.sequence){
      const stage=this.stage
      if(this.sequence.trio==='snooze'){
        // Follow the tiptoeing rook and leave the audience's orbit intact.
        const {line,t}=atBeat(this.sequence,clock)
        const f=Math.max(0,Math.min(1,(line+t-1.62)/1.42))
        this.pivot.x=center(27).x-.60*f*f*(3-2*f)
      }
      const h=Math.max(this.height,(this.span+this.padding)*stage.height/stage.width)
      stage.closeup(this.pivot,h/this.scale,this.tilt,this.angle)
      this.stories.draw(this.sequence,this.seed,clock)
      return
    }
    if(this.fitted&&!this.lens){
      const approach=!!this.spec.captured&&!this.spec.special
      this.lens=rehearse(this.stage,this.pivot,this.facing,this.stage.poseView!.elevation,
        time=>this.pose(time,true),this.span>1.25&&!this.clip.react,approach,this.clip.id==='pxp',
        this.clip.special==='drop'||(this.clip.group==='moves'&&this.clip.role==='n'))
    }
    this.pose(clock,false)
  }
  private pose(clock:number,measuring:boolean){
    const {stage,clip}=this
    const {lead,partner}=this.actors
    const {spec,from,to,other,otherTo}=this.places
    if(this.company&&clip.ensemble!==undefined){
      if(!measuring){
        const shot=this.fitted&&this.lens?.(clock,stage.width/stage.height)
        const height=shot?shot.height:Math.max(this.height,(this.span+this.padding)*stage.height/stage.width)
        stage.closeup(shot?shot.focus:this.pivot,height/this.scale,this.tilt,this.angle)
      }
      const pose=groupFrames(this.company,lead,stage.style,clip.ensemble,clip.answer==='mate',clock)
      const frames=stage.arrange(measuring?undefined:0,pose)
      stage.ensemble.update(clip.ensemble,clip.answer==='mate',this.seed,clock,stage.actors.get(lead.id)!.model,
        stage.actors.get(partner!.id)!.model,this.facing,stage.style)
      if(!measuring)stage.renderArranged(frames)
      return
    }
    const t=actionTime(clock,spec.slow)
    const actor=stage.actors.get(lead.id)?.model
    const key=actor?.seed??this.seed
    const pose=clip.spectator?frontRowPose(lead.role,stage.style,t,key^this.seed,actor?.restYaw)
      :clip.duo?sampleConversation(lead.role,partner!.role,this.seed,t,false,1,clip.duo[0])
      :clip.react?perform(clip.react,lead.role,clip.solo||this.street?this.seed:key,t,1,clip.gag,clip.solo):sampleMove(spec,t)
    const hero=path(pose,from,to,this.facing,clip.spectator?0:entrance(t),(clip.react&&partner)||spec.special==='enPassant'?other:undefined)
    const focus=this.pivot.clone()
    if(this.promoted) {
      const piece=t>=promotionAt?this.promoted:lead
      if(stage.actors.get(lead.id)?.model.piece.role!==piece.role) stage.put(piece,to,this.photos)
    }
    // Follow the approach, then stay on the meeting point so the audience
    // can read the response without the camera chasing the victim's exit.
    let span=this.span
    if(!measuring&&!this.fitted&&spec.captured&&spec.special!=='enPassant'){
      const approach=sampleMove(spec,Math.min(t,.47)).advance
      const at=center(from).lerp(center(to),approach)
      const target=center(other)
      const gap=at.distanceTo(target)
      at.lerp(target,Math.min(.5,1.4/Math.max(gap,.01)))
      focus.x=at.x
      focus.z=at.z
      span=Math.min(3,span)
    }else if(!measuring&&!this.fitted&&span>3&&!clip.special?.startsWith('castle')){
      const factor=Math.min(1,3/span)
      focus.x=hero.at.x*(1-factor)+focus.x*factor
      focus.z=hero.at.z*(1-factor)+focus.z*factor
      span=3
    }
    if(!measuring){
      const shot=this.fitted&&this.lens?.(clock,stage.width/stage.height,this.angle,this.tilt)
      const height=shot?shot.height:Math.max(this.height,(span+this.padding)*stage.height/stage.width)
      stage.closeup(shot?shot.focus:focus,height/this.scale,this.tilt,this.angle)
    }
    const frame:FrameSource=model=>{
      if(model.piece.id===lead.id) return hero
      if(!partner) return
      const p=clip.spectator?backRowPose(lead.role,stage.style,t)
        :clip.duo?sampleConversation(partner.role,lead.role,this.seed,t,true,-1,clip.duo[1])
        :clip.answer?perform(clip.answer,partner.role,this.street?this.seed:model.seed,t,-1,clip.gag):
        spec.captured?sampleVictim(spec,t):samplePartner(spec,t)
      return path(p,other,otherTo,this.facing,entrance(t),spec.captured||clip.react?from:undefined)
    }
    const props=clip.react||clip.spectator?undefined:{spec,t,lead:lead.id,victim:partner?.id}
    const frames=stage.arrange(measuring?undefined:0,frame,props)
    if(this.street&&partner)stage.streetBusiness(this.street.id,t,lead,partner,frames,1)
    if(!measuring)stage.renderArranged(frames)
  }
  dispose(){
    this.stories.dispose()
    if(this.shared){
      this.stage.park()
    }else{
      this.stage.dispose()
      this.stage.renderer.forceContextLoss()
    }
  }
}
